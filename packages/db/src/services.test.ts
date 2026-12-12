import { randomBytes, randomUUID } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { APPLICATION_STATUSES, COMMANDS, zonedTimeToUtc, type Actor, type ApplicationStatus } from '@evisa/core';
import { FIXTURE_FX, fixtureAnswers } from '@evisa/core/fixtures';
import * as svc from './index';
import { ServiceError, type RefusalCode } from './errors';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let agent: Actor, agent2: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const il = (y: number, m: number, d: number, h: number, mi = 0) => zonedTimeToUtc(y, m, d, h, mi, 'Asia/Jerusalem');
const q = (text: string, params: unknown[] = []) => t.db.pool.query(text, params);

/** Where the file store keeps a document (its key is in `documents.storage_key`). */
const storedPath = async (documentId: string): Promise<string> => join(t.fileDir, (await t.db.pool.query(`SELECT storage_key FROM documents WHERE id = $1`, [documentId])).rows[0].storage_key);
const PDF = Buffer.concat([Buffer.from('%PDF-1.4 fake government decision\n'), randomBytes(2048)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(512)]);

async function refused(p: Promise<unknown>, code: RefusalCode): Promise<ServiceError> {
  try {
    await p;
  } catch (e) {
    expect(e).toBeInstanceOf(ServiceError);
    expect((e as ServiceError).code).toBe(code);
    return e as ServiceError;
  }
  throw new Error(`expected refusal ${code}, but the call succeeded`);
}

beforeAll(async () => {
  t = await createTestDatabase();
  agent = await t.staffActor('agent', 'Dana');
  agent2 = await t.staffActor('agent', 'Yoav');
  admin = await t.staffActor('admin', 'Admin');
  t.setNow(il(2026, 11, 29, 10)); // Sunday 10:00
  for (const c of ['MA', 'LK', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });

let n = 0;
async function traveler(): Promise<Actor> {
  const { userId } = await svc.ensureUser(t.db, system, { email: `traveler${++n}@example.test` });
  return { kind: 'traveler', id: userId };
}
const PRODUCT: Record<string, string> = { MA: 'tourist-30', LK: 'eta-30', VN: 'evisa-90' };

/** Draft with answers filled, documents uploaded and consents given. */
async function draft(country: string, count: number, opts: { arrivalDate?: string; exitDate?: string; over?: Record<string, any> } = {}) {
  const user = await traveler();
  const order = await svc.createDraftOrder(t.db, user, {
    countryCode: country, productCode: PRODUCT[country]!, email: `payer${n}@example.test`, travelerCount: count,
    arrivalDate: opts.arrivalDate ?? '2027-01-20', exitDate: opts.exitDate ?? '2027-01-30',
  });
  for (const a of order.applications) {
    await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n, opts.over) });
    if (country === 'MA') for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
  }
  await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  return { user, orderId: order.orderId, publicNo: order.publicNo, appIds: order.applications.map((a) => a.applicationId) };
}
async function pay(d: { user: Actor; orderId: string; publicNo: string }) {
  const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
  const event = { type: 'payment.succeeded' as const, id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: d.publicNo, currency: 'ILS' as const, occurredAt: new Date().toISOString(), lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })) };
  const paid = await svc.markPaidFromPaymentEvent(t.db, system, event);
  return { price, event, paid };
}
async function paidOrder(country: string, count: number, opts?: Parameters<typeof draft>[2]) {
  const d = await draft(country, count, opts);
  return { ...d, ...(await pay(d)) };
}
async function tickAll(filingId: string, by: Actor = agent) {
  const f = await svc.getFiling(t.db, by, { filingId });
  for (const s of f.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(t.db, by, { filingId, amountMinor: f.feeDue.original[0]?.amountMinor ?? 0, currency: f.feeDue.original[0]?.currency ?? 'USD', cardLabel: 'Company card ending 0000' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(t.db, by, { filingId, stepKey: s.stepKey, messageId: `<test-${randomUUID()}@mailbox.test>` });
    else await svc.tickFilingStep(t.db, by, { filingId, stepKey: s.stepKey });
  }
}
/** Bring every application of a paid order to `submitted`. */
async function submitted(o: Awaited<ReturnType<typeof paidOrder>>, ref = `REF-${randomUUID().slice(0, 8)}`) {
  for (const id of o.appIds) await svc.markReady(t.db, agent, { applicationId: id });
  let i = 0;
  for (const filingId of o.paid.filingIds) {
    await tickAll(filingId);
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: `${ref}-${i++}` });
    await svc.markSubmitted(t.db, agent, { filingId });
  }
  return ref;
}
const statusOf = async (id: string): Promise<ApplicationStatus> => (await q(`SELECT status FROM applications WHERE id = $1`, [id])).rows[0].status;

describe('happy path: draft → paid → ready → submitted → decision → traveler download', () => {
  it('family order, two travelers, one filing; the traveler downloads identical bytes', async () => {
    const d = await draft('MA', 2);
    expect((await svc.resumeOrder(t.db, d.user, { publicNo: d.publicNo })).missingConsents).toEqual([]);

    // Quote: per filing government fee on the lead, zero line for the second traveler, service fee each.
    const { price, event, paid } = await pay(d);
    expect(price.lines.map((l) => [l.kind, l.amountMinor])).toEqual([['government_fee', 28582], ['service_fee', 14900], ['government_fee', 0], ['service_fee', 14900]]);
    expect(price).toMatchObject({ governmentTotalMinor: 28582, serviceTotalMinor: 29800, totalMinor: 58382 });
    expect(price.fx).toEqual([FIXTURE_FX[1]]);

    // Payment sets paid_at and moves every traveler draft → paid.
    expect(paid.alreadyProcessed).toBe(false);
    expect(paid.filingIds).toHaveLength(1);
    for (const id of d.appIds) expect(await statusOf(id)).toBe('paid');
    // Paid Sunday 10:00, promise 8 working hours → Monday 10:00.
    expect(paid.filingDeadlineAt).toEqual(il(2026, 11, 30, 10));
    const again = await svc.markPaidFromPaymentEvent(t.db, system, event);
    expect(again).toMatchObject({ alreadyProcessed: true, filingIds: paid.filingIds });

    // Queue shows it; assignment.
    const queue = await svc.queryQueue(t.db, agent, { term: d.publicNo });
    expect(queue.rows.map((r) => r.applicationId).sort()).toEqual([...d.appIds].sort());
    expect(queue.rows[0]).toMatchObject({ matchedBy: 'order', failedChecks: 0, travelers: 2, promisePaused: false });
    await svc.assignToMe(t.db, agent, { orderId: d.orderId });

    // Checks ran at payment; mark ready.
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: d.appIds[0]! });
    expect(detail.checks).toMatchObject({ trigger: 'payment', failuresWithoutOverride: 0 });
    expect(detail.answers['passport.number']).toMatch(/^ZZ\d{7}$/);
    for (const id of d.appIds) expect((await svc.markReady(t.db, agent, { applicationId: id })).status).toBe('filing');

    // Checklist, fee, reference, submit.
    const filingId = paid.filingIds[0]!;
    const filing = await svc.getFiling(t.db, agent, { filingId });
    expect(filing.steps.map((s) => s.stepKey)).toEqual(['fillForm', 'captcha', 'declaration', 'payFee', 'finalSubmit']);
    expect(filing.feeDue).toEqual({ original: [{ currency: 'MAD', amountMinor: 77000 }], chargedIlsMinor: 28582, travelers: 2 });
    expect(filing.travelers).toHaveLength(2);
    await tickAll(filingId);
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: '  MA-2026-000123 ' });
    expect((await svc.getFiling(t.db, agent, { filingId })).missing).toEqual([]);
    const sub = await svc.markSubmitted(t.db, agent, { filingId });
    expect(sub).toMatchObject({ governmentReference: 'MA-2026-000123', applicationIds: d.appIds });
    for (const id of d.appIds) expect(await statusOf(id)).toBe('submitted');

    // Decision: file stored as uploaded with its hash; status changes in the same transaction.
    const dec = await svc.recordDecision(t.db, agent, { applicationId: d.appIds[0]!, outcome: 'approved', govReference: 'MA-VISA-777', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    expect(dec.status).toBe('approved');
    expect(await statusOf(d.appIds[0]!)).toBe('approved');
    expect(await statusOf(d.appIds[1]!)).toBe('submitted');

    // Traveler download: identical bytes, hash re-checked.
    const file = await svc.getDecisionFileForTraveler(t.db, d.user, { applicationId: d.appIds[0]! });
    expect(Buffer.from(file.bytes).equals(PDF)).toBe(true);
    expect(file).toMatchObject({ mime: 'application/pdf', sha256: dec.sha256, outcome: 'approved', decisionDate: '2026-11-29' });
    await refused(svc.getDecisionFileForTraveler(t.db, d.user, { applicationId: d.appIds[1]! }), 'not_found');
    await refused(svc.getDecisionFileForTraveler(t.db, await traveler(), { applicationId: d.appIds[0]! }), 'not_found');

    // Outbox carries the four email triggers so far, with ids only.
    const topics = (await q(`SELECT topic, payload FROM outbox WHERE order_id = $1 ORDER BY seq`, [d.orderId])).rows;
    expect(topics.map((r) => r.topic).filter((x) => x !== 'application.status_changed')).toEqual(['order.paid', 'filing.submitted', 'decision.recorded']);
    expect(JSON.stringify(topics)).not.toMatch(/ZZ\d{7}|TESTER|1990-03-15/);
  });

  it('person unit: one filing and one reference per traveler; group unit splits at maxGroup; zero government fee', async () => {
    const vn = await paidOrder('VN', 2);
    expect(vn.paid.filingIds).toHaveLength(2);
    expect(vn.price.lines.filter((l) => l.kind === 'government_fee').map((l) => l.amountMinor)).toEqual([9250, 9250]);
    const lk = await paidOrder('LK', 4);
    expect(lk.paid.filingIds).toHaveLength(2); // maxGroup 3 in the fixture
    expect(lk.price.lines.filter((l) => l.kind === 'government_fee').map((l) => l.amountMinor)).toEqual([0, 0, 0, 0]);
    expect(lk.price).toMatchObject({ governmentTotalMinor: 0, serviceTotalMinor: 9900, totalMinor: 9900 });
    const steps = (await q(`SELECT count(*)::int AS n FROM filing_steps fs JOIN filings f ON f.id = fs.filing_id WHERE f.order_id = $1`, [lk.orderId])).rows[0].n;
    expect(steps).toBe(10);
    await submitted(vn);
    const refs = (await q(`SELECT gov_reference FROM applications WHERE order_id = $1 ORDER BY position`, [vn.orderId])).rows.map((r) => r.gov_reference);
    expect(new Set(refs).size).toBe(2);
  });

  it('child price comes from the encrypted date of birth and the arrival date', async () => {
    const d = await draft('VN', 2);
    await svc.saveAnswer(t.db, d.user, { applicationId: d.appIds[1]!, key: 'dateOfBirth', value: '2018-05-05', expectedVersion: 1 });
    const quote = await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    expect(quote.lines.filter((l) => l.kind === 'government_fee').map((l) => [l.child, l.amountMinor])).toEqual([[false, 9250], [true, 3700]]);
    await refused(svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: [] }), 'fx_rate_missing');
  });
});

describe('transition(): every status x command pair through the service layer', () => {
  const decide = (o: Awaited<ReturnType<typeof paidOrder>>, outcome: 'approved' | 'rejected') => svc.recordDecision(t.db, agent, { applicationId: o.appIds[0]!, outcome, govReference: 'R', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
  // An unpaid order never leaves draft: every command is refused there (order_not_paid), so draft is reached by not paying.
  const reach: Record<Exclude<ApplicationStatus, 'draft'>, (o: Awaited<ReturnType<typeof paidOrder>>) => Promise<void>> = {
    paid: async () => {},
    needs_fixes: async (o) => { await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'surname' }], message: 'Please check the spelling.' }); },
    filing: async (o) => { await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! }); },
    submitted: async (o) => { await submitted(o); },
    in_process: async (o) => { await submitted(o); await svc.acknowledgeFiling(t.db, agent, { filingId: o.paid.filingIds[0]! }); },
    approved: async (o) => { await submitted(o); await decide(o, 'approved'); },
    rejected: async (o) => { await submitted(o); await decide(o, 'rejected'); },
  };
  const LEGAL: Record<string, ApplicationStatus> = {
    'requestInfo:paid': 'needs_fixes', 'requestInfo:filing': 'needs_fixes', 'requestInfo:submitted': 'needs_fixes', 'requestInfo:in_process': 'needs_fixes',
    'travelerResolved:needs_fixes': 'paid', 'markReady:paid': 'filing', 'markSubmitted:filing': 'submitted', 'acknowledge:submitted': 'in_process',
    'recordDecision:submitted': 'approved', 'recordDecision:in_process': 'approved',
  };

  for (const status of APPLICATION_STATUSES.filter((x): x is Exclude<ApplicationStatus, 'draft'> => x !== 'draft')) {
    it(`from ${status}: only the legal commands change the status`, async () => {
      for (const command of COMMANDS) {
        const o = await paidOrder('VN', 1);
        const appId = o.appIds[0]!, filingId = o.paid.filingIds[0]!;
        await reach[status](o);
        expect(await statusOf(appId)).toBe(status);
        const expected = LEGAL[`${command}:${status}`];
        // Make every other guard pass, so only the status decides.
        if (expected && command === 'travelerResolved') await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'surname', value: 'TESTER', expectedVersion: 1 });
        if (expected && command === 'markSubmitted') { await tickAll(filingId); await svc.setGovernmentReference(t.db, agent, { filingId, reference: `R-${randomUUID()}` }); }
        const call = () => {
          switch (command) {
            case 'requestInfo': return svc.transition(t.db, agent, { command, applicationId: appId, items: [{ type: 'field', key: 'givenNames' }], message: 'Please check.' });
            case 'travelerResolved': return svc.transition(t.db, o.user, { command, applicationId: appId });
            case 'markReady': return svc.transition(t.db, agent, { command, applicationId: appId });
            case 'markSubmitted': return svc.transition(t.db, agent, { command, filingId });
            case 'recordDecision': return svc.transition(t.db, agent, { command, applicationId: appId, outcome: 'approved', govReference: 'R', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
            case 'acknowledge': return svc.transition(t.db, agent, { command, filingId });
            // Internal commands (the payment event; an edit after "filing"): not reachable through transition().
            case 'markPaid': case 'recheck': return svc.transition(t.db, agent, { command, applicationId: appId } as unknown as svc.TransitionInput);
          }
        };
        if (expected) {
          expect((await call()).status, `${command} from ${status}`).toBe(expected);
          expect(await statusOf(appId)).toBe(expected);
        } else {
          const before = (await readdir(t.fileDir, { recursive: true })).length;
          await expect(call(), `${command} from ${status}`).rejects.toBeInstanceOf(ServiceError);
          expect(await statusOf(appId), `${command} from ${status}`).toBe(status);
          // A refused decision leaves no file behind.
          expect((await readdir(t.fileDir, { recursive: true })).length).toBe(before);
        }
      }
    }, 60_000);
  }
});

describe('guards on the way', () => {
  it('markReady: refused before payment, with a failed check, and for non-staff; an admin override unblocks it', async () => {
    const d = await draft('VN', 1, { over: { 'passport.expiryDate': '2027-02-10' } }); // exit 2027-01-30 + 30 days needed
    await refused(svc.markReady(t.db, agent, { applicationId: d.appIds[0]! }), 'illegal_transition');
    await pay(d);
    const appId = d.appIds[0]!;
    await refused(svc.markReady(t.db, agent, { applicationId: appId }), 'check_failures');
    await refused(svc.markReady(t.db, d.user, { applicationId: appId }), 'staff_required');
    await refused(svc.markReady(t.db, system, { applicationId: appId }), 'staff_required');
    await refused(svc.markReady(t.db, { ...agent, mfaVerifiedAt: undefined }, { applicationId: appId }), 'mfa_required');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: appId });
    const fail = detail.checks!.results.find((r) => r.result === 'fail')!;
    expect(fail).toMatchObject({ fieldKey: 'passport.expiryDate', rule: 'passportValidity' });
    await refused(svc.overrideCheck(t.db, agent, { checkResultId: fail.id, reason: 'Checked with the embassy' }), 'admin_required');
    await refused(svc.overrideCheck(t.db, admin, { checkResultId: fail.id, reason: `passport ${detail.answers['passport.number']} is fine` }), 'sensitive_data_in_text');
    await refused(svc.overrideCheck(t.db, admin, { checkResultId: fail.id, reason: ' ' }), 'invalid_input');
    expect((await svc.overrideCheck(t.db, admin, { checkResultId: fail.id, reason: 'Embassy confirmed in writing' })).failuresWithoutOverride).toBe(0);
    expect((await svc.markReady(t.db, agent, { applicationId: appId })).status).toBe('filing');
  });

  it('a traveler edit after payment (through an info request) re-runs the checks', async () => {
    const o = await paidOrder('VN', 1);
    // After payment the plain edit path is closed (review B2) ...
    await refused(svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'surname', value: 'X', expectedVersion: 1 }), 'not_editable');
    // ... and only what an agent asked for can change.
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'surname' }], message: 'Please check the surname.' });
    await refused(svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'givenNames', value: 'X', expectedVersion: 1 }), 'not_editable');
    const r = await svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'surname', value: 'כהן', expectedVersion: 1 });
    expect(r.issues).toEqual([{ fieldKey: 'surname', rule: 'type', code: 'not_latin' }]);
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[0]! });
    expect(detail.checks).toMatchObject({ trigger: 'traveler_edit', failuresWithoutOverride: 1 });
    await svc.resolveInfo(t.db, o.user, { applicationId: o.appIds[0]! });
    await refused(svc.markReady(t.db, agent, { applicationId: o.appIds[0]! }), 'check_failures');
  });

  it('filing steps: in order only, by-hand steps need a person in a staff session, payment has its own call', async () => {
    const o = await paidOrder('MA', 1);
    const filingId = o.paid.filingIds[0]!;
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'fillForm' }), 'not_ready');
    await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! });
    // Fill steps are guided by the sheet and never ticked; the list waits on person and mailbox steps, in order.
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'fillForm' }), 'step_not_tracked');
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'declaration' }), 'step_out_of_order');
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'nope' }), 'step_not_found');
    // Never a by-hand step by the system; nor by a traveler, nor by staff without the second factor.
    await refused(svc.tickFilingStep(t.db, system, { filingId, stepKey: 'captcha' }), 'staff_required');
    await refused(svc.tickFilingStep(t.db, o.user, { filingId, stepKey: 'captcha' }), 'staff_required');
    await refused(svc.tickFilingStep(t.db, { ...agent, mfaVerifiedAt: undefined }, { filingId, stepKey: 'captcha' }), 'mfa_required');
    await refused(svc.tickFilingStep(t.db, { kind: 'staff', id: randomUUID(), role: 'agent', mfaVerifiedAt: t.db.deps.now() }, { filingId, stepKey: 'captcha' }), 'staff_required');
    const { steps } = await svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'captcha' });
    expect(steps.find((s) => s.stepKey === 'captcha')).toMatchObject({ done: true, doneByKind: 'staff', doneByStaffId: agent.id, doneByName: 'Dana' });
    expect(steps.find((s) => s.current)!.stepKey).toBe('declaration');
    // Undo only the most recent tick.
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'fillForm', undo: true }), 'step_not_tracked');
    await svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'captcha', undo: true });
    await svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'captcha' });
    await svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'declaration' });
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'payFee' }), 'use_record_gov_fee_payment');
    await refused(svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: 77000, currency: 'MAD', cardLabel: '4580 1234 5678 9012' }), 'invalid_input');
    const pay = await svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: 77000, currency: 'MAD', cardLabel: 'Company card ending 4821', portalRef: 'PAY-1' });
    expect(pay.steps.find((s) => s.stepKey === 'payFee')!.done).toBe(true);

    // markSubmitted: each missing thing has its own refusal.
    expect((await refused(svc.markSubmitted(t.db, agent, { filingId }), 'step_not_ticked')).details).toMatchObject({ stepKey: 'finalSubmit', label: 'Final submit' });
    await svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'finalSubmit' });
    await refused(svc.markSubmitted(t.db, agent, { filingId }), 'reference_missing');
    await refused(svc.setGovernmentReference(t.db, agent, { filingId, reference: '   ' }), 'reference_missing');
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: 'MA-DUP-1' });
    await refused(svc.markSubmitted(t.db, system, { filingId }), 'staff_required');
    await svc.markSubmitted(t.db, agent, { filingId });
    await refused(svc.markSubmitted(t.db, agent, { filingId }), 'filing_submitted');
    await refused(svc.setGovernmentReference(t.db, agent, { filingId, reference: 'OTHER' }), 'filing_submitted');
    await refused(svc.tickFilingStep(t.db, agent, { filingId, stepKey: 'finalSubmit', undo: true }), 'filing_submitted');

    // The same reference on another filing of the same country is reported with the order number.
    const o2 = await paidOrder('MA', 1);
    const e = await refused(svc.setGovernmentReference(t.db, agent, { filingId: o2.paid.filingIds[0]!, reference: 'MA-DUP-1' }), 'reference_duplicate');
    expect(e.details).toEqual({ orderNo: o.publicNo });

    // Activity log has one entry per tick and undo, with step keys and no values.
    const log = await svc.listActivity(t.db, agent, { orderId: o.orderId, filter: 'activity' });
    expect(log.filter((l) => l.action === 'filing.step_ticked')).toHaveLength(4);
    expect(log.filter((l) => l.action === 'filing.step_undone')).toHaveLength(1);
  });

  it('markSubmitted is refused when the government fee was never recorded, or a traveler left ready', async () => {
    const o = await paidOrder('MA', 2);
    const filingId = o.paid.filingIds[0]!;
    for (const id of o.appIds) await svc.markReady(t.db, agent, { applicationId: id });
    for (const k of ['captcha', 'declaration']) await svc.tickFilingStep(t.db, agent, { filingId, stepKey: k });
    // Force the payment step done without a payment record (as a bug or a direct write would).
    await q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'staff', done_by_staff_id = $2 WHERE filing_id = $1 AND kind IN ('payment', 'finalSubmit')`, [filingId, agent.id]);
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: 'MA-NOFEE' });
    await refused(svc.markSubmitted(t.db, agent, { filingId }), 'gov_fee_not_recorded');
    await svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: 77000, currency: 'MAD', cardLabel: 'gov-card-1' });
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[1]!, items: [{ type: 'document', key: 'photo' }], message: 'The photo is too dark.' });
    expect((await refused(svc.markSubmitted(t.db, agent, { filingId }), 'not_ready')).details).toEqual({ applicationId: o.appIds[1] });
    expect(await statusOf(o.appIds[0]!)).toBe('filing');
  });

  it('recordDecision: needs reference, date and file; a failure leaves no decision, no status change and no file', async () => {
    const o = await paidOrder('VN', 1, { arrivalDate: '2026-12-20', exitDate: '2026-12-25' });
    await submitted(o);
    const appId = o.appIds[0]!;
    const base = { applicationId: appId, outcome: 'approved' as const, govReference: 'VN-1', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } };
    const files = async () => (await readdir(t.fileDir, { recursive: true })).length;
    const before = await files();
    await refused(svc.recordDecision(t.db, agent, { ...base, govReference: ' ' }), 'decision_incomplete');
    await refused(svc.recordDecision(t.db, agent, { ...base, file: undefined }), 'decision_incomplete');
    await refused(svc.recordDecision(t.db, agent, { ...base, file: { bytes: new Uint8Array(), mime: 'application/pdf' } }), 'decision_incomplete');
    await refused(svc.recordDecision(t.db, agent, { ...base, decisionDate: '2031-01-01' }), 'invalid_input');
    await refused(svc.recordDecision(t.db, agent, { ...base, outcome: 'maybe' as never }), 'invalid_input');
    await refused(svc.recordDecision(t.db, o.user, base), 'staff_required');
    await refused(svc.recordDecision(t.db, system, base), 'staff_required');
    expect(await files()).toBe(before);
    expect((await q(`SELECT count(*)::int AS n FROM decisions WHERE application_id = $1`, [appId])).rows[0].n).toBe(0);
    expect(await statusOf(appId)).toBe('submitted');

    // With a file registered beforehand (the two-step dialog).
    const doc = await svc.registerDocument(t.db, agent, { applicationId: appId, kind: 'decision', source: 'government', mime: 'application/pdf', content: PDF });
    const dec = await svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'rejected', reference: 'VN-REFUSED', decisionDate: '2026-11-29', documentId: doc.documentId });
    expect(dec).toMatchObject({ status: 'rejected', documentId: doc.documentId, sha256: doc.sha256 });
    await refused(svc.recordDecision(t.db, agent, base), 'illegal_transition');
    // Refusal: data kept 90 days after it (later than 30 days after this short trip).
    const purge = (await q(`SELECT purge_after FROM orders WHERE id = $1`, [o.orderId])).rows[0].purge_after as Date;
    expect(Math.round((purge.getTime() - il(2026, 11, 29, 10).getTime()) / 86_400_000)).toBe(90);
  });

  it('the decision file is refused, not served, when its bytes changed on disk', async () => {
    const o = await paidOrder('VN', 1);
    await submitted(o);
    const dec = await svc.recordDecision(t.db, agent, { applicationId: o.appIds[0]!, outcome: 'approved', govReference: 'VN-2', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    const path = await storedPath(dec.documentId);
    // The file on disk is sealed (decision B): flip one byte of it, then put the original sealed file back.
    const sealed = await readFile(path);
    const tampered = Buffer.from(sealed); tampered[100] = tampered[100]! ^ 0xff;
    await writeFile(path, tampered);
    await refused(svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: o.appIds[0]! }), 'file_integrity_failed');
    await writeFile(path, PDF); // plain bytes, as before encryption: refused too
    await refused(svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: o.appIds[0]! }), 'file_integrity_failed');
    await writeFile(path, sealed);
    expect(Buffer.from((await svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: o.appIds[0]! })).bytes).equals(PDF)).toBe(true);
  });
});

describe('answers', () => {
  it('optimistic version per application, ownership, unknown fields, and nothing readable at rest', async () => {
    const d = await draft('VN', 1);
    const appId = d.appIds[0]!;
    const e = await refused(svc.saveAnswer(t.db, d.user, { applicationId: appId, key: 'surname', value: 'OTHER', expectedVersion: 0 }), 'version_conflict');
    expect(e.details).toEqual({ currentVersion: 1 });
    expect((await svc.saveAnswer(t.db, d.user, { applicationId: appId, key: 'surname', value: 'OTHER', expectedVersion: 1 })).version).toBe(2);
    await refused(svc.saveAnswer(t.db, d.user, { applicationId: appId, key: 'notAField', value: 'x', expectedVersion: 2 }), 'unknown_field');
    await refused(svc.saveAnswer(t.db, d.user, { applicationId: appId, key: 'contact.phone', value: 'x', expectedVersion: 2 }), 'unknown_field'); // trip-level
    await refused(svc.saveAnswer(t.db, await traveler(), { applicationId: appId, key: 'surname', value: 'X', expectedVersion: 2 }), 'not_found');
    await refused(svc.saveAnswer(t.db, agent, { applicationId: appId, key: 'surname', value: 'X', expectedVersion: 2 }), 'traveler_required');
    await refused(svc.resumeOrder(t.db, await traveler(), { orderId: d.orderId }), 'not_found');

    const view = await svc.resumeOrder(t.db, d.user, { orderId: d.orderId });
    const passport = view.applications[0]!.answers['passport.number'] as string;
    const row = (await q(`SELECT answers_enc, surname, passport_hmac FROM applications WHERE id = $1`, [appId])).rows[0];
    expect(row.surname).toBe('OTHER');
    expect(row.passport_hmac).toMatch(/^[0-9a-f]{64}$/);
    expect(Buffer.from(row.answers_enc).toString('latin1')).not.toContain(passport);
    // The whole database row dump holds no passport number or date of birth.
    const dump = JSON.stringify((await q(`SELECT row_to_json(a) AS j FROM applications a WHERE id = $1`, [appId])).rows) +
      JSON.stringify((await q(`SELECT fields, meta, action FROM activity_log WHERE order_id = $1`, [d.orderId])).rows);
    expect(dump).not.toContain(passport);
    expect(dump).not.toContain('1990-03-15');
    // The activity log names the fields that changed.
    const saved = (await q(`SELECT fields FROM activity_log WHERE application_id = $1 AND action = 'answers.saved' ORDER BY at LIMIT 1`, [appId])).rows[0].fields;
    expect(saved).toEqual(expect.arrayContaining(['surname', 'passport.number', 'dateOfBirth']));
  });

  it('no edits once ready to submit; travelers can be added and removed only before payment', async () => {
    const d = await draft('VN', 2);
    const added = await svc.addTraveler(t.db, d.user, { orderId: d.orderId });
    expect(added.position).toBe(2);
    await svc.removeTraveler(t.db, d.user, { applicationId: added.applicationId });
    const paid = await pay(d);
    await refused(svc.addTraveler(t.db, d.user, { orderId: d.orderId }), 'order_paid');
    await refused(svc.removeTraveler(t.db, d.user, { applicationId: d.appIds[1]! }), 'order_paid');
    await refused(svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX }), 'order_paid');
    await svc.markReady(t.db, agent, { applicationId: d.appIds[0]! });
    await refused(svc.saveAnswer(t.db, d.user, { applicationId: d.appIds[0]!, key: 'surname', value: 'X', expectedVersion: 1 }), 'not_editable');
    expect(paid.paid.filingIds).toHaveLength(2);
  });

  it('orders cannot be started for a country that is not live, unknown, or for an unserved nationality', async () => {
    const u = await traveler();
    const base = { productCode: 'evisa-90', email: 'x@example.test', travelerCount: 1 };
    await refused(svc.createDraftOrder(t.db, u, { ...base, countryCode: 'TZ' }), 'country_not_live');
    await refused(svc.createDraftOrder(t.db, u, { ...base, countryCode: 'XX' }), 'country_not_offered');
    await refused(svc.createDraftOrder(t.db, u, { ...base, countryCode: 'VN', productCode: 'nope' }), 'unknown_product');
    await refused(svc.createDraftOrder(t.db, u, { ...base, countryCode: 'VN', nationality: 'FRA' }), 'nationality_not_served');
    await refused(svc.createDraftOrder(t.db, agent, { ...base, countryCode: 'VN' }), 'traveler_required');
  });
});

describe('payment event', () => {
  it('is idempotent on providerRef and on the event id, and refuses amounts that differ from the frozen price', async () => {
    const d = await draft('VN', 2);
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { id: 'e0', providerRef: 'r0', orderPublicNo: d.publicNo, currency: 'ILS', lines: [] }), 'no_price_snapshot');
    const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    const lines = price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor }));
    const ev = { id: 'evt-A', providerRef: 'ref-A', provider: 'stub', orderPublicNo: d.publicNo, currency: 'ILS' as const, occurredAt: '2026-11-29T08:00:00Z', lines };
    await refused(svc.markPaidFromPaymentEvent(t.db, agent, ev), 'system_required');
    // Each refused charge is a different charge at the gateway (its own event id and reference).
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { ...ev, id: 'evt-bad-1', providerRef: 'ref-bad-1', lines: lines.map((l, i) => (i === 0 ? { ...l, amountMinor: l.amountMinor - 1 } : l)) }), 'payment_mismatch');
    // One combined line instead of two fee types is a mismatch; so is the same line twice (review N3).
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { ...ev, id: 'evt-bad-2', providerRef: 'ref-bad-2', lines: [{ kind: 'service_fee', travelerRef: lines[0]!.travelerRef, amountMinor: price.totalMinor }] }), 'payment_mismatch');
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { ...ev, id: 'evt-bad-3', providerRef: 'ref-bad-3', lines: [...lines, { ...lines[0]!, amountMinor: 0 }] }), 'payment_mismatch');
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { ...ev, id: 'evt-bad-4', providerRef: 'ref-bad-4', orderPublicNo: 'DV-00000' }), 'not_found');
    expect((await q(`SELECT paid_at FROM orders WHERE id = $1`, [d.orderId])).rows[0].paid_at).toBeNull();
    // The refused charges were kept for an admin to refund (review S2); none counts as the order's payment.
    expect((await q(`SELECT count(*)::int AS n FROM payments WHERE order_id = $1 AND status = 'unmatched'`, [d.orderId])).rows[0].n).toBe(4);

    const first = await svc.markPaidFromPaymentEvent(t.db, system, ev);
    expect(first.alreadyProcessed).toBe(false);
    const counts = async () => (await q(`SELECT (SELECT count(*) FROM payments WHERE order_id = $1 AND status = 'succeeded')::int AS payments, (SELECT count(*) FROM filings WHERE order_id = $1)::int AS filings,
      (SELECT count(*) FROM outbox WHERE order_id = $1 AND topic = 'order.paid')::int AS events, (SELECT count(*) FROM check_runs r JOIN applications a ON a.id = r.application_id WHERE a.order_id = $1)::int AS runs`, [d.orderId])).rows[0];
    const after = await counts();
    expect(after).toEqual({ payments: 1, filings: 2, events: 1, runs: 2 });
    // Same event again; same charge with a new event id; same event id with another charge reference.
    for (const repeat of [ev, { ...ev, id: 'evt-B' }, { ...ev, providerRef: 'ref-B' }])
      expect(await svc.markPaidFromPaymentEvent(t.db, system, repeat)).toMatchObject({ alreadyProcessed: true, filingIds: first.filingIds });
    expect(await counts()).toEqual(after);
    // A different charge for an already paid order is refused, not applied twice.
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { ...ev, id: 'evt-C', providerRef: 'ref-C' }), 'already_paid');
    const p = (await q(`SELECT event_id, provider_ref, occurred_at, amount_minor FROM payments WHERE order_id = $1 AND status = 'succeeded'`, [d.orderId])).rows[0];
    expect(p).toMatchObject({ event_id: 'evt-A', provider_ref: 'ref-A', amount_minor: String(price.totalMinor) });
  });

  it('refunds are recorded per traveler and fee line, by an admin, never above the line', async () => {
    const o = await paidOrder('VN', 2);
    const money = await svc.getOrderMoney(t.db, admin, { orderNo: o.publicNo });
    expect(money.lines).toHaveLength(4);
    const kidService = money.lines.find((l) => l.travelerRef === o.appIds[1] && l.kind === 'service_fee')!;
    await refused(svc.recordRefund(t.db, agent, { orderLineId: kidService.orderLineId, amountMinor: 100, reasonCode: 'our_error' }), 'admin_required');
    const r = await svc.recordRefund(t.db, admin, { orderId: o.orderId, travelerRef: o.appIds[1]!, line: 'service_fee', amountMinor: 10000, reasonCode: 'our_error', providerRef: 'RF-1', refundedOn: '2026-11-29' });
    expect(r.refundableMinor).toBe(2900);
    expect((await refused(svc.recordRefund(t.db, admin, { orderLineId: kidService.orderLineId, amountMinor: 2901, reasonCode: 'goodwill' }), 'refund_exceeds_line')).details).toEqual({ refundableMinor: 2900 });
    await refused(svc.recordRefund(t.db, admin, { orderLineId: kidService.orderLineId, amountMinor: 100, reasonCode: 'because' as never }), 'invalid_input');
    const after = await svc.getOrderMoney(t.db, admin, { orderId: o.orderId });
    expect(after.totals.refundedMinor).toBe(10000);
    expect(after.lines.find((l) => l.orderLineId === kidService.orderLineId)).toMatchObject({ refundedMinor: 10000, refundableMinor: 2900 });
    expect(after.lines.filter((l) => l.travelerRef === o.appIds[0]).every((l) => l.refundedMinor === 0)).toBe(true);
  });
});

describe('queue, search and assignment', () => {
  it('"assign to me" is atomic: of two agents racing, exactly one wins', async () => {
    const o = await paidOrder('LK', 1);
    const results = await Promise.allSettled([svc.assignToMe(t.db, agent, { orderId: o.orderId }), svc.assignToMe(t.db, agent2, { orderId: o.orderId })]);
    const won = results.filter((r) => r.status === 'fulfilled'), lost = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
    expect(won).toHaveLength(1);
    expect(lost).toHaveLength(1);
    expect(lost[0]!.reason).toMatchObject({ code: 'already_assigned' });
    const holder = (await q(`SELECT assigned_to FROM orders WHERE id = $1`, [o.orderId])).rows[0].assigned_to;
    expect(lost[0]!.reason.details.assignedTo).toBe(holder);
    expect(['Dana', 'Yoav']).toContain(lost[0]!.reason.details.assignedToName);
    // An agent cannot take it over or give it away; an admin can reassign.
    await refused(svc.assignOrder(t.db, agent, { orderId: o.orderId, toStaffId: agent2.id }), 'admin_required');
    expect((await svc.assignOrder(t.db, admin, { orderId: o.orderId, toStaffId: agent2.id })).assignedTo).toBe(agent2.id);
    const unpaid = await draft('LK', 1);
    await refused(svc.assignToMe(t.db, agent, { orderId: unpaid.orderId }), 'order_not_paid');
  });

  it('lists only paid orders, filters, counts per status, and searches by name, order, reference and exact passport', async () => {
    const unpaid = await draft('LK', 1);
    const od = await draft('LK', 2, { over: { surname: 'ZEBRAFINCH' } });
    await svc.saveAnswer(t.db, od.user, { applicationId: od.appIds[1]!, key: 'givenNames', value: 'QUOKKA LEE', expectedVersion: 1 });
    const o = { ...od, ...(await pay(od)) };
    await svc.assignToMe(t.db, agent2, { orderId: o.orderId });
    const passport = (await svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[0]! })).answers['passport.number'] as string;

    const all = await svc.queryQueue(t.db, agent, { pageSize: 200 });
    expect(all.rows.some((r) => r.orderId === unpaid.orderId)).toBe(false);
    expect(all.rows.filter((r) => r.orderId === o.orderId)).toHaveLength(2);
    expect(Object.values(all.counts).reduce((a, b) => a + b, 0)).toBe(all.total);
    const drafts = await svc.queryQueue(t.db, agent, { status: 'draft', country: 'LK', pageSize: 200 });
    expect(drafts.rows.every((r) => r.status === 'draft' && r.countryCode === 'LK')).toBe(true);
    expect(drafts.total).toBe(drafts.counts.draft);
    expect((await svc.queryQueue(t.db, agent2, { agent: 'me' })).rows.every((r) => r.assignedTo === agent2.id)).toBe(true);
    expect((await svc.queryQueue(t.db, agent, { agent: 'unassigned', pageSize: 200 })).rows.every((r) => r.assignedTo === null)).toBe(true);

    const byName = await svc.queryQueue(t.db, agent, { term: 'lee quokka' });
    expect(byName.rows.map((r) => [r.applicationId, r.matchedBy])).toEqual([[o.appIds[1], 'name']]);
    expect((await svc.queryQueue(t.db, agent, { term: 'zebrafinch' })).rows).toHaveLength(2);
    expect((await svc.queryQueue(t.db, agent, { term: o.publicNo.slice(3) })).rows.every((r) => r.matchedBy === 'order' && r.orderId === o.orderId)).toBe(true);

    const accessBefore = (await q(`SELECT count(*)::int AS n FROM access_log WHERE purpose = 'passport_search'`)).rows[0].n;
    const byPassport = await svc.queryQueue(t.db, agent, { term: ` ${passport.toLowerCase()} ` });
    expect(byPassport.rows.map((r) => [r.applicationId, r.matchedBy])).toEqual([[o.appIds[0], 'passport']]);
    expect(byPassport.passportSearched).toBe(true);
    expect(JSON.stringify(byPassport)).not.toContain(passport);
    // Partial passport numbers never match.
    expect((await svc.queryQueue(t.db, agent, { term: passport.slice(0, 8) })).rows).toEqual([]);
    // Each passport lookup is logged with who and when, never the number.
    expect((await q(`SELECT count(*)::int AS n FROM access_log WHERE purpose = 'passport_search'`)).rows[0].n).toBe(accessBefore + 2);
    // The lookup that found someone names whose record came up (review N11); the miss is logged without ids.
    const log = (await q(`SELECT * FROM access_log WHERE purpose = 'passport_search' AND application_id = $1`, [o.appIds[0]])).rows;
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ actor_kind: 'staff', actor_id: agent.id, order_id: o.orderId, application_id: o.appIds[0] });
    expect(JSON.stringify(log)).not.toContain(passport);

    await submitted(o, 'LKREF777');
    // A passport-shaped term is matched against references exactly, by keyed hash (review B4): no prefix match.
    expect((await svc.queryQueue(t.db, agent, { term: 'lkref777' })).rows).toEqual([]);
    const byRef = await svc.queryQueue(t.db, agent, { term: 'lkref777-0' });
    expect(byRef.rows.map((r) => r.matchedBy)).toEqual(['reference', 'reference']);
    expect(byRef.rows[0]).toMatchObject({ status: 'submitted', governmentReference: 'LKREF777-0' });
    expect(byRef.rows[0]!.filedAt).toBeInstanceOf(Date);
    await refused(svc.queryQueue(t.db, o.user, {}), 'staff_required');
  });

  it('overdue and due-today tiles follow the stored filing deadline', async () => {
    const o = await paidOrder('LK', 1); // paid Sunday 10:00, promise 4 working hours → 14:00
    expect((await svc.queryQueue(t.db, agent, { term: o.publicNo, due: 'today' })).rows).toHaveLength(1);
    expect((await svc.queryQueue(t.db, agent, { term: o.publicNo, due: 'overdue' })).rows).toHaveLength(0);
    t.setNow(il(2026, 11, 29, 15));
    const late = await svc.queryQueue(t.db, agent, { term: o.publicNo, due: 'overdue' });
    expect(late.rows).toHaveLength(1);
    expect(late.tiles.overdue).toBe(1);
    t.setNow(il(2026, 11, 29, 10));
  });
});

describe('info requests', () => {
  it('refuses a message that contains a passport number or date of birth, of any traveler in the order', async () => {
    const o = await paidOrder('MA', 2);
    const second = (await svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[1]! })).answers['passport.number'] as string;
    const base = { applicationId: o.appIds[0]!, items: [{ type: 'field' as const, key: 'surname' }] };
    for (const message of [
      `Is ${second} the right number?`,
      `is ${second.slice(0, 2)} ${second.slice(2, 5)}-${second.slice(5)} right`,
      'You wrote 15/03/1990 as your birthday.',
      'Born 15 March 1990?',
      'Another passport AB7654321 was on the scan.',
    ]) {
      const e = await refused(svc.requestInfo(t.db, agent, { ...base, message }), 'sensitive_data_in_text');
      expect(e.details.field).toBe('message');
      expect(JSON.stringify(e.details)).not.toContain(second);
      await refused(svc.previewInfoRequest(t.db, agent, { ...base, message }), 'sensitive_data_in_text');
    }
    expect(await statusOf(o.appIds[0]!)).toBe('paid');
    expect((await q(`SELECT count(*)::int AS n FROM info_requests WHERE application_id = $1`, [o.appIds[0]])).rows[0].n).toBe(0);
    await refused(svc.requestInfo(t.db, agent, { ...base, items: [{ type: 'field', key: 'nope' }], message: 'x' }), 'unknown_field');
    await refused(svc.requestInfo(t.db, agent, { ...base, items: [], message: 'x' }), 'invalid_input');
    await refused(svc.requestInfo(t.db, o.user, { ...base, message: 'x' }), 'staff_required');
    expect((await svc.previewInfoRequest(t.db, agent, { ...base, message: 'Please check the spelling.' })).labels).toEqual(['Surname']);
  });

  it('needs_fixes pauses the promise clock, the traveler must replace every item, and resolving resumes it', async () => {
    const o = await paidOrder('MA', 1); // paid Sunday 10:00, promise 8 h → Monday 10:00
    const appId = o.appIds[0]!;
    const deadlines = async () => (await q(`SELECT promise_deadline_at AS p, hard_deadline_at AS h, filing_deadline_at AS f, promise_paused_at AS paused, promise_remaining_ms AS left FROM orders WHERE id = $1`, [o.orderId])).rows[0];
    const before = await deadlines();
    expect(before.f).toEqual(il(2026, 11, 30, 10));
    expect(before.h).toEqual(il(2027, 1, 13, 17)); // arrival 2027-01-20 minus 7 days, 17:00

    t.setNow(il(2026, 11, 29, 12));
    const req = await svc.requestInfo(t.db, agent, { applicationId: appId, items: [{ type: 'field', key: 'givenNames' }, { type: 'document', key: 'photo' }], message: 'The photo is blurred and the given names differ from the passport.' });
    expect(req).toMatchObject({ status: 'needs_fixes', labels: ['Given names', 'Photo'] });
    const paused = await deadlines();
    expect(Number(paused.left)).toBe(6 * 3_600_000);
    expect(paused.f).toEqual(before.h); // only the country's hard deadline counts while paused
    expect(paused.h).toEqual(before.h);
    expect((await svc.queryQueue(t.db, agent, { term: o.publicNo })).rows[0]).toMatchObject({ promisePaused: true, status: 'needs_fixes' });

    // The email event carries labels only; the agent's message is not in the outbox.
    const ev = (await q(`SELECT payload FROM outbox WHERE order_id = $1 AND topic = 'info.requested'`, [o.orderId])).rows[0].payload;
    expect(ev).toMatchObject({ labels: ['Given names', 'Photo'], applicationId: appId });
    expect(JSON.stringify(ev)).not.toContain('blurred');
    // The traveler sees the message after sign-in.
    const view = await svc.resumeOrder(t.db, o.user, { orderId: o.orderId });
    expect(view.applications[0]!.infoRequest).toMatchObject({ message: expect.stringContaining('blurred'), items: [{ key: 'givenNames', replaced: false }, { key: 'photo', replaced: false }] });

    await refused(svc.requestInfo(t.db, agent, { applicationId: appId, items: [{ type: 'field', key: 'surname' }], message: 'again' }), 'illegal_transition');
    await refused(svc.markReady(t.db, agent, { applicationId: appId }), 'illegal_transition');
    await refused(svc.resolveInfo(t.db, agent, { applicationId: appId }), 'traveler_required');
    expect((await refused(svc.resolveInfo(t.db, o.user, { applicationId: appId }), 'info_items_not_replaced')).details.items).toHaveLength(2);
    await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'givenNames', value: 'FAKE FIXED', expectedVersion: 1 });
    expect((await refused(svc.resolveInfo(t.db, o.user, { applicationId: appId }), 'info_items_not_replaced')).details.items).toEqual([{ type: 'document', key: 'photo' }]);
    await svc.registerDocument(t.db, o.user, { applicationId: appId, kind: 'photo', mime: 'image/jpeg', content: JPEG });

    t.setNow(il(2026, 12, 2, 16)); // Wednesday 16:00; six working hours left → Thursday 14:00
    const res = await svc.resolveInfo(t.db, o.user, { applicationId: appId });
    expect(res).toEqual({ status: 'paid', failuresWithoutOverride: 0 });
    const resumed = await deadlines();
    expect(resumed.paused).toBeNull();
    expect(resumed.p).toEqual(il(2026, 12, 3, 14));
    expect(resumed.f).toEqual(il(2026, 12, 3, 14));
    expect(resumed.h).toEqual(before.h);
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: appId });
    expect(detail.checks!.trigger).toBe('info_resolved');
    expect(detail.openInfoRequest).toBeNull();
    expect(detail.documents.filter((x) => x.kind === 'photo')).toHaveLength(1); // the old photo is superseded
    t.setNow(il(2026, 11, 29, 10));
  });
});

describe('documents and access log', () => {
  it('links last 60 seconds, every issue to staff is logged with a purpose, travelers only reach their own files', async () => {
    const o = await paidOrder('MA', 1);
    const docs = await svc.listDocuments(t.db, agent, { applicationId: o.appIds[0]! });
    expect(docs.map((d) => d.kind).sort()).toEqual(['passportPage', 'photo']);
    const doc = docs[0]!;
    const link = await svc.issueDocumentLink(t.db, agent, { documentId: doc.documentId, purpose: 'portal_upload' });
    expect(link.expiresAt.getTime() - il(2026, 11, 29, 10).getTime()).toBe(60_000);
    const token = new URL(link.url).searchParams.get('token')!;
    expect(link.url).not.toMatch(/ZZ\d{7}|TESTER/);
    const got = await t.fileStore.readSigned(token);
    expect(got.ok && Buffer.from(got.bytes).equals(JPEG)).toBe(true);
    t.setNow(new Date(il(2026, 11, 29, 10).getTime() + 60_000));
    expect(await t.fileStore.readSigned(token)).toEqual({ ok: false, reason: 'expired' });
    t.setNow(il(2026, 11, 29, 10));
    expect(await t.fileStore.readSigned(token.slice(0, -3) + 'AAA')).toMatchObject({ ok: false });

    const rows = (await q(`SELECT actor_kind, actor_id, purpose, document_id FROM access_log WHERE order_id = $1 ORDER BY at, id`, [o.orderId])).rows;
    expect(rows).toContainEqual({ actor_kind: 'staff', actor_id: agent.id, purpose: 'portal_upload', document_id: doc.documentId });
    await svc.issueDocumentLink(t.db, agent, { documentId: doc.documentId });
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[0]! });
    expect(detail.viewerOpened).toEqual([doc.documentId]);
    expect((await q(`SELECT count(*)::int AS n FROM access_log WHERE order_id = $1 AND purpose = 'detail_view' AND actor_id = $2`, [o.orderId, agent.id])).rows[0].n).toBe(1);

    await svc.issueDocumentLink(t.db, o.user, { documentId: doc.documentId });
    await refused(svc.issueDocumentLink(t.db, await traveler(), { documentId: doc.documentId }), 'not_found');
    await refused(svc.issueDocumentLink(t.db, { ...agent, mfaVerifiedAt: undefined }, { documentId: doc.documentId }), 'mfa_required');
    await refused(svc.getApplicationDetail(t.db, o.user, { applicationId: o.appIds[0]! }), 'staff_required');

    // After payment a traveler uploads only what an agent asked for (review B2).
    await refused(svc.registerDocument(t.db, o.user, { applicationId: o.appIds[0]!, kind: 'photo', mime: 'image/jpeg', content: JPEG }), 'not_editable');
    // Upload rules come from the config, and the bytes must be what the mime type claims (review N5).
    const u = await draft('MA', 1);
    const up = (x: Partial<svc.RegisterDocumentInput>) => svc.registerDocument(t.db, u.user, { applicationId: u.appIds[0]!, kind: 'photo', mime: 'image/jpeg', content: JPEG, ...x });
    await refused(up({ mime: 'application/pdf' }), 'document_type_not_accepted');
    await refused(up({ content: PDF }), 'document_type_not_accepted');
    await refused(up({ content: Buffer.from('<html>not a photo</html>') }), 'document_type_not_accepted');
    await refused(up({ kind: 'selfie' }), 'unknown_document_kind');
    await refused(up({ content: Buffer.concat([JPEG, Buffer.alloc(2_000_001, 1)]) }), 'document_too_large');
    await refused(up({ kind: 'decision', source: 'government', mime: 'application/pdf', content: PDF }), 'forbidden');

    // The merged activity list holds actions, field names and purposes only.
    const activity = await svc.listActivity(t.db, agent, { orderId: o.orderId });
    expect(activity.some((a) => a.source === 'access' && a.action === 'access.portal_upload')).toBe(true);
    expect(activity.some((a) => a.source === 'activity' && a.action === 'order.paid')).toBe(true);
    expect(JSON.stringify(activity)).not.toMatch(/ZZ\d{7}|1990-03-15|\+972501234567/);
  });
});

describe('admin: countries, staff, form reports', () => {
  it('Live is refused unless canGoLive passes; only an admin may switch', async () => {
    const e = await refused(svc.setCountryState(t.db, admin, { countryCode: 'TZ', state: 'live' }), 'cannot_go_live');
    expect(e.details.reason).toMatch(/not verified/);
    await refused(svc.setCountryState(t.db, agent, { countryCode: 'VN', state: 'draft' }), 'admin_required');
    await refused(svc.setCountryState(t.db, admin, { countryCode: 'XX', state: 'live' }), 'country_not_offered');
    // A session that claims admin for a staff row that is an agent is refused: the row decides.
    await refused(svc.setCountryState(t.db, { ...agent, role: 'admin' }, { countryCode: 'VN', state: 'draft' }), 'admin_required');
    expect((await svc.setCountryState(t.db, admin, { countryCode: 'TZ', state: 'draft' })).state).toBe('draft');
    expect(await svc.getCountryStates(t.db)).toMatchObject({ MA: 'live', LK: 'live', VN: 'live', TZ: 'draft' });

    const paused = await svc.setCountryState(t.db, admin, { countryCode: 'LK', state: 'draft' });
    expect(paused.openOrders).toBeGreaterThan(0);
    expect(await svc.isCountryLive(t.db, 'LK')).toBe(false);
    await refused(svc.createDraftOrder(t.db, await traveler(), { countryCode: 'LK', productCode: 'eta-30', email: 'x@example.test', travelerCount: 1 }), 'country_not_live');
    await svc.setCountryState(t.db, admin, { countryCode: 'LK', state: 'live' });
  });

  it('staff list, deactivation, and form-change reports', async () => {
    const created = await svc.createStaff(t.db, admin, { email: 'New.Agent@Staff.Test', displayName: 'New Agent', role: 'agent' });
    await refused(svc.createStaff(t.db, agent, { email: 'x@staff.test', displayName: 'X', role: 'agent' }), 'admin_required');
    await refused(svc.createStaff(t.db, admin, { email: 'new.agent@staff.test', displayName: 'Dup', role: 'agent' }), 'conflict');
    const fresh: Actor = { kind: 'staff', id: created.staffId, role: 'agent', mfaVerifiedAt: t.db.deps.now() };
    expect((await svc.listStaff(t.db, fresh)).map((s) => s.displayName)).toEqual(expect.arrayContaining(['Dana', 'Yoav', 'Admin', 'New Agent']));
    await svc.updateStaff(t.db, admin, { staffId: created.staffId, active: false });
    await refused(svc.listStaff(t.db, fresh), 'staff_inactive');

    const o = await paidOrder('VN', 1);
    const report = { filingId: o.paid.filingIds[0]!, changeKind: 'new_field' as const, canFinishByHand: true };
    await refused(svc.reportFormChanged(t.db, agent, { ...report, description: 'short' }), 'invalid_input');
    await refused(svc.reportFormChanged(t.db, agent, { ...report, description: 'The form now rejects passport ZZ7654321 for some reason.' }), 'sensitive_data_in_text');
    const { formReportId } = await svc.reportFormChanged(t.db, agent, { ...report, portalPage: 'Applicant', description: 'A new question asks for the mother’s maiden name.' });
    expect(await svc.listFormReports(t.db, agent, { countryCode: 'VN' })).toMatchObject([{ formReportId, countryCode: 'VN', changeKind: 'new_field', reportedByName: 'Dana', resolvedAt: null }]);
    await refused(svc.resolveFormReport(t.db, agent, { formReportId }), 'admin_required');
    await svc.resolveFormReport(t.db, admin, { formReportId, note: 'Config updated in version 2.' });
    await refused(svc.resolveFormReport(t.db, admin, { formReportId }), 'conflict');
    expect(await svc.listFormReports(t.db, agent, { countryCode: 'VN' })).toEqual([]);
    expect(await statusOf(o.appIds[0]!)).toBe('paid');
  });

  it('getOrderOverview lists travelers and filings without touching the access log', async () => {
    const o = await paidOrder('VN', 2);
    const ov = await svc.getOrderOverview(t.db, agent, { orderNo: o.publicNo });
    expect(ov).toMatchObject({ filingUnit: 'person', orderNo: o.publicNo, promisePaused: false });
    expect(ov.travelers.map((x) => x.status)).toEqual(['paid', 'paid']);
    expect(ov.filings.map((f) => f.applicationIds)).toEqual([[o.appIds[0]], [o.appIds[1]]]);
    expect((await q(`SELECT count(*)::int AS n FROM access_log WHERE order_id = $1`, [o.orderId])).rows[0].n).toBe(0);
  });
});

describe('retention purge', () => {
  it('deletes files, answers and the key after the retention date and keeps the non-personal skeleton', async () => {
    const o = await paidOrder('MA', 1);
    const ref = await submitted(o);
    const dec = await svc.recordDecision(t.db, agent, { applicationId: o.appIds[0]!, outcome: 'approved', govReference: 'MA-V-1', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    const waiting = await paidOrder('VN', 1); // still with the government when its date passes
    await submitted(waiting);
    const stale = await draft('VN', 1); // unpaid draft
    const dir = join(t.fileDir, 'orders', o.orderId);
    expect(await readdir(dir)).toHaveLength(3); // passport page, photo, decision

    await refused(svc.purgeExpired(t.db, agent), 'admin_required');
    // Nothing is due yet.
    expect((await svc.purgeExpired(t.db, system)).purgedOrderIds).not.toContain(o.orderId);
    // Trip ends 2027-01-30; 30 days later.
    const none = await svc.purgeExpired(t.db, system, { now: new Date('2027-03-01T00:00:00Z') });
    expect(none.purgedOrderIds).not.toContain(o.orderId);
    expect(none.purgedOrderIds).toContain(stale.orderId); // unpaid drafts go after 30 days
    const run = await svc.purgeExpired(t.db, system, { now: new Date('2027-03-02T00:00:01Z') });
    expect(run.purgedOrderIds).toContain(o.orderId);
    expect(run.purgedOrderIds).not.toContain(waiting.orderId);
    expect(run.filesDeleted).toBeGreaterThanOrEqual(3);
    expect(await readdir(dir).catch(() => [])).toEqual([]);

    const order = (await q(`SELECT * FROM orders WHERE id = $1`, [o.orderId])).rows[0];
    expect(order).toMatchObject({ wrapped_dek: null, trip_answers_enc: null, public_no: o.publicNo, country_code: 'MA', email: expect.stringMatching(/@example\.test$/) });
    expect(order.purged_at).toBeInstanceOf(Date);
    expect(order.paid_at).toBeInstanceOf(Date);
    const app = (await q(`SELECT * FROM applications WHERE id = $1`, [o.appIds[0]])).rows[0];
    expect(app).toMatchObject({ answers_enc: null, surname: null, given_names: null, passport_hmac: null, status: 'approved', gov_reference: `${ref}-0` });
    const docs = (await q(`SELECT storage_key, deleted_at, sha256 FROM documents WHERE order_id = $1`, [o.orderId])).rows;
    expect(docs).toHaveLength(3);
    expect(docs.every((d) => d.storage_key === null && d.deleted_at !== null && /^[0-9a-f]{64}$/.test(d.sha256))).toBe(true);
    // Money, consent, decision and log rows survive.
    const kept = (await q(`SELECT (SELECT count(*) FROM order_lines WHERE order_id = $1)::int AS lines, (SELECT count(*) FROM payments WHERE order_id = $1)::int AS payments,
      (SELECT count(*) FROM consents WHERE order_id = $1)::int AS consents, (SELECT count(*) FROM decisions WHERE id = $2)::int AS decisions,
      (SELECT count(*) FROM activity_log WHERE order_id = $1)::int AS activity, (SELECT count(*) FROM activity_log WHERE order_id = $1 AND action = 'order.purged')::int AS purged`, [o.orderId, dec.decisionId])).rows[0];
    expect(kept).toMatchObject({ lines: 2, payments: 1, consents: 2, decisions: 1, purged: 1 });
    expect(kept.activity).toBeGreaterThan(10);

    // Nothing personal can be read any more, by anyone.
    await refused(svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[0]! }), 'order_purged');
    await refused(svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: o.appIds[0]! }), 'file_deleted');
    await refused(svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'surname', value: 'X', expectedVersion: 1 }), 'order_purged');
    const view = await svc.resumeOrder(t.db, o.user, { orderId: o.orderId });
    expect(view).toMatchObject({ purged: true, tripAnswers: {} });
    expect(view.applications[0]).toMatchObject({ answers: {}, status: 'approved' });
    expect((await svc.queryQueue(t.db, agent, { term: o.publicNo })).rows[0]).toMatchObject({ surname: null, status: 'approved' });
    // A second run does nothing.
    expect((await svc.purgeExpired(t.db, system, { now: new Date('2027-03-02T00:00:02Z') })).purgedOrderIds).toEqual([]);
  });
});

describe('outbox', () => {
  it('claims pending events once each and records completion', async () => {
    const o = await paidOrder('LK', 1);
    await refused(svc.claimOutbox(t.db, agent), 'system_required');
    const mine = (await svc.claimOutbox(t.db, system, { limit: 500, topics: ['order.paid'] })).filter((e) => e.orderId === o.orderId);
    expect(mine).toMatchObject([{ topic: 'order.paid', attempts: 1, payload: { orderId: o.orderId, publicNo: o.publicNo } }]);
    await svc.completeOutbox(t.db, system, { id: mine[0]!.id, error: 'smtp down' });
    const retry = (await svc.claimOutbox(t.db, system, { limit: 500, topics: ['order.paid'] })).find((e) => e.id === mine[0]!.id)!;
    expect(retry.attempts).toBe(2);
    await svc.completeOutbox(t.db, system, { id: retry.id });
    await svc.logEmail(t.db, system, { orderId: o.orderId, kind: 'payment_received', toEmail: 'payer@example.test', outboxId: retry.id, status: 'sent' });
    expect((await svc.claimOutbox(t.db, system, { limit: 500, topics: ['order.paid'] })).some((e) => e.id === retry.id)).toBe(false);
  });
});

describe('traveler site calls', () => {
  it('completeness, stale total at pay time, and the pay gate', async () => {
    const user = await traveler();
    const order = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: 'tourist-30', email: 'p@example.test', travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
    const appId = order.applications[0]!.applicationId;
    expect(await svc.getCountryState(t.db, user, { code: 'ma' })).toBe('live');
    expect(await svc.getCountryState(t.db, undefined, { code: 'TZ' })).toBe('draft');
    let c = await svc.getOrderCompleteness(t.db, user, { orderId: order.orderId });
    expect(c.complete).toBe(false);
    expect(c.trip).toMatchObject({ complete: false, missingKeys: ['contact.phone'], applyWindow: 'open' });
    expect(c.travelers[0]).toMatchObject({ complete: false, missingDocuments: ['passportPage', 'photo'] });
    expect(c.travelers[0]!.missingKeys).toEqual(expect.arrayContaining(['surname', 'passport.number']));
    expect(c.consents.missing).toHaveLength(2);
    await refused(svc.getOrderCompleteness(t.db, await traveler(), { orderId: order.orderId }), 'not_found');
    await refused(svc.startPayment(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX, expectedTotalMinor: 43482 }), 'order_incomplete');

    await svc.saveAnswers(t.db, user, { applicationId: appId, expectedVersion: 0, answers: fixtureAnswers(900) });
    await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: 0, answers: { 'contact.phone': '+972501234567' } });
    for (const kind of ['passportPage', 'photo']) expect((await svc.registerDocument(t.db, user, { applicationId: appId, kind, mime: 'image/jpeg', content: JPEG })).state).toBe('accepted');
    expect((await svc.listOrderDocuments(t.db, user, { orderId: order.orderId })).map((d) => d.kind).sort()).toEqual(['passportPage', 'photo']);
    await refused(svc.startPayment(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX, expectedTotalMinor: 43482 }), 'consents_missing');
    await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
    await refused(svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 9 }] }), 'unknown_declaration');
    c = await svc.getOrderCompleteness(t.db, user, { orderId: order.orderId });
    expect(c).toMatchObject({ complete: true, documents: { complete: true }, consents: { complete: true } });

    // The traveler saw 434.82 on the review page; the rate moved before they pressed Pay.
    const quote = await svc.quoteOrder(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX });
    expect(quote.totals.totalMinor).toBe(43482);
    const moved = [{ ...FIXTURE_FX[1]!, rate: '0.38' }];
    const e = await refused(svc.startPayment(t.db, user, { orderId: order.orderId, fx: moved, expectedTotalMinor: 43482 }), 'price_changed');
    expect(e.details).toEqual({ totalMinor: 44160, governmentFeeMinor: 29260, serviceFeeMinor: 14900 });
    expect((await svc.resumeOrder(t.db, user, { orderId: order.orderId })).price).toBeNull(); // nothing frozen
    const started = await svc.startPayment(t.db, user, { orderId: order.orderId, fx: moved, expectedTotalMinor: 44160 });
    expect(started).toMatchObject({ orderPublicNo: order.publicNo, payerEmail: 'p@example.test', price: { totalMinor: 44160 } });
    await refused(svc.startPayment(t.db, await traveler(), { orderId: order.orderId, fx: moved, expectedTotalMinor: 44160 }), 'not_found');
    // An event for the old total no longer matches the frozen price.
    await refused(svc.markPaidFromPaymentEvent(t.db, system, { id: 'stale-1', providerRef: 'stale-1', orderPublicNo: order.publicNo, currency: 'ILS', lines: quote.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })) }), 'payment_mismatch');
    // Editing after the freeze drops the frozen price, so a charge cannot be made from a stale one.
    await svc.addTraveler(t.db, user, { orderId: order.orderId });
    expect((await svc.resumeOrder(t.db, user, { orderId: order.orderId })).price).toBeNull();

    expect(await svc.recordCollectionNoticeShown(t.db, user, { orderId: order.orderId, contentHash: 'a'.repeat(64) })).toEqual({ recorded: true });
    expect(await svc.recordCollectionNoticeShown(t.db, user, { orderId: order.orderId, contentHash: 'a'.repeat(64) })).toEqual({ recorded: false });
    await refused(svc.recordCollectionNoticeShown(t.db, user, { orderId: order.orderId, contentHash: 'nope' }), 'invalid_input');
  });

  it('My trips: order detail, things to fix, resolving by request id, decision link; other users see nothing', async () => {
    const o = await paidOrder('VN', 1);
    const stranger = await traveler();
    const appId = o.appIds[0]!;
    const mine = await svc.listMyOrders(t.db, o.user);
    expect(mine).toMatchObject([{ orderId: o.orderId, publicNo: o.publicNo, applications: [{ status: 'paid', hasDecision: false }] }]);
    expect(await svc.listMyOrders(t.db, stranger)).toEqual([]);
    await refused(svc.getMyOrder(t.db, stranger, { publicNo: o.publicNo }), 'not_found');
    await refused(svc.getMyOrder(t.db, agent, { publicNo: o.publicNo }), 'traveler_required');

    const req = await svc.requestInfo(t.db, agent, { applicationId: appId, items: [{ type: 'field', key: 'givenNames' }], message: 'Given names differ from the passport page.' });
    expect(await svc.listMyInfoRequests(t.db, stranger)).toEqual([]);
    const todo = await svc.listMyInfoRequests(t.db, o.user);
    expect(todo).toMatchObject([{ infoRequestId: req.infoRequestId, publicNo: o.publicNo, canResolve: false, message: expect.stringContaining('differ'), items: [{ key: 'givenNames', label: 'Given names', replaced: false }] }]);
    await refused(svc.resolveInfo(t.db, stranger, { infoRequestId: req.infoRequestId }), 'not_found');
    await refused(svc.resolveInfo(t.db, o.user, { infoRequestId: req.infoRequestId }), 'info_items_not_replaced');
    await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'givenNames', value: 'FAKE RIGHT', expectedVersion: 1 });
    expect((await svc.listMyInfoRequests(t.db, o.user, { orderId: o.orderId }))[0]!.canResolve).toBe(true);
    expect((await svc.resolveInfo(t.db, o.user, { infoRequestId: req.infoRequestId })).status).toBe('paid');
    expect(await svc.listMyInfoRequests(t.db, o.user)).toEqual([]);

    // Before filing the traveler sees no reference; after, the reference and the filed date.
    await svc.markReady(t.db, agent, { applicationId: appId });
    const filingId = o.paid.filingIds[0]!;
    await tickAll(filingId);
    const passport = (await svc.getApplicationDetail(t.db, agent, { applicationId: appId })).answers['passport.number'] as string;
    // A pasted passport number is not a government reference.
    await refused(svc.setGovernmentReference(t.db, agent, { filingId, reference: ` ${passport.toLowerCase()} ` }), 'reference_is_passport_number');
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: 'VN-E-555' });
    expect((await svc.getMyOrder(t.db, o.user, { orderId: o.orderId })).filings[0]).toMatchObject({ governmentReference: null, filedAt: null });
    await svc.markSubmitted(t.db, agent, { filingId });
    await refused(svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'approved', govReference: passport, decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } }), 'reference_is_passport_number');
    const dec = await svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'approved', govReference: 'VN-V-1', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });

    const detail = await svc.getMyOrder(t.db, o.user, { publicNo: o.publicNo });
    expect(detail.filings).toMatchObject([{ governmentReference: 'VN-E-555', applicationIds: [appId] }]);
    expect(detail.filings[0]!.filedAt).toBeInstanceOf(Date);
    expect(detail.decisions).toEqual([{ decisionId: dec.decisionId, applicationId: appId, outcome: 'approved', decisionDate: '2026-11-29', fileAvailable: true }]);
    expect(detail.paidLines.map((l) => l.kind)).toEqual(['government_fee', 'service_fee']);
    expect(detail.travelers[0]).toMatchObject({ givenNames: 'FAKE RIGHT', status: 'approved' });
    expect(Object.keys(detail)).not.toEqual(expect.arrayContaining(['checks', 'assignedTo']));

    // Decision link: 60 seconds, owner only, identical bytes, hash checked first.
    const link = await svc.issueDecisionLink(t.db, o.user, { decisionId: dec.decisionId });
    const got = await t.fileStore.readSigned(new URL(link.url).searchParams.get('token')!);
    expect(got.ok && Buffer.from(got.bytes).equals(PDF)).toBe(true);
    expect(link.expiresAt.getTime() - il(2026, 11, 29, 10).getTime()).toBe(60_000);
    await refused(svc.issueDecisionLink(t.db, stranger, { decisionId: dec.decisionId }), 'not_found');
    await refused(svc.issueDecisionLink(t.db, agent, { decisionId: dec.decisionId }), 'traveler_required');
    expect(Buffer.from((await svc.getDecisionFileForTraveler(t.db, o.user, { decisionId: dec.decisionId })).bytes).equals(PDF)).toBe(true);
    await writeFile(await storedPath(dec.documentId), Buffer.from('changed'));
    await refused(svc.issueDecisionLink(t.db, o.user, { decisionId: dec.decisionId }), 'file_integrity_failed');
    expect((await q(`SELECT count(*)::int AS n FROM access_log WHERE order_id = $1 AND purpose = 'decision_download' AND actor_kind = 'traveler'`, [o.orderId])).rows[0].n).toBe(2);
  });

  it('passport scan: MRZ lines are stored encrypted and compared with the typed fields', async () => {
    const d = await draft('VN', 1);
    const appId = d.appIds[0]!;
    const view = await svc.resumeOrder(t.db, d.user, { orderId: d.orderId });
    const number = view.applications[0]!.answers['passport.number'] as string;
    const { mrzCheckDigit } = await import('@evisa/core');
    const cd = (s: string) => s + mrzCheckDigit(s);
    const l1 = 'P<ISRTESTER<<FAKE<X'.padEnd(44, '<');
    const body = `${cd(number)}ISR${cd('900315')}F${cd('320101')}${'<'.repeat(14)}0`;
    const l2 = body + mrzCheckDigit(body.slice(0, 10) + body.slice(13, 20) + body.slice(21, 43));
    expect(await svc.recordPassportScan(t.db, d.user, { applicationId: appId, mrz: 'garbage', expectedVersion: 1 })).toMatchObject({ outcome: 'unreadable' });
    expect(await svc.recordPassportScan(t.db, d.user, { applicationId: appId, mrz: [l1, l2.slice(0, 43) + ((Number(l2[43]) + 1) % 10)], expectedVersion: 1 })).toEqual({ outcome: 'unreadable', reason: 'check_digit_failed' });
    const read = await svc.recordPassportScan(t.db, d.user, { applicationId: appId, mrz: [l1, l2], expectedVersion: 1 });
    expect(read).toMatchObject({ outcome: 'read', version: 2, fields: { passportNumber: number, dateOfBirth: '1990-03-15', expiryDate: '2032-01-01', surname: 'TESTER' } });
    await refused(svc.recordPassportScan(t.db, await traveler(), { applicationId: appId, mrz: [l1, l2], expectedVersion: 2 }), 'not_found');
    const run = await svc.runChecks(t.db, d.user, { applicationId: appId });
    const mrz = Object.fromEntries(run.results.filter((r) => r.rule === 'mrzMatch').map((r) => [r.fieldKey, r.result]));
    expect(mrz).toMatchObject({ 'passport.number': 'pass', dateOfBirth: 'pass', surname: 'pass', givenNames: 'fail' });
    expect(JSON.stringify(run)).not.toContain(number);
    expect(JSON.stringify((await q(`SELECT * FROM check_results cr JOIN check_runs r ON r.id = cr.run_id WHERE r.application_id = $1`, [appId])).rows)).not.toContain(number);
  });
});
