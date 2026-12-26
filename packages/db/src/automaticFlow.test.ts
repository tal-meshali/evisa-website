/**
 * The automatic order flow (plan "How an order runs"; Tal 2026-12-05): paid → filing without staff, a failed
 * check asks the customer directly, the browser run submits, the mailbox watcher moves the request on, and
 * whatever the automation cannot do becomes a "needs attention" task in the staff queue.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { zonedTimeToUtc, type Actor, type ApplicationStatus } from '@evisa/core';
import { FIXTURE_FX, fixtureAnswers, fixtureFamily } from '@evisa/core/fixtures';
import * as svc from './index';
import { ServiceError, type RefusalCode } from './errors';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let agent: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const filer: Actor = { kind: 'system', id: svc.FILER_ID };
const watcher = svc.WATCHER_ACTOR;
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(512)]);
const PDF = Buffer.concat([Buffer.from('%PDF-1.7\n'), randomBytes(256)]);
const il = (y: number, m: number, d: number, h: number) => zonedTimeToUtc(y, m, d, h, 0, 'Asia/Jerusalem');
const START = il(2026, 11, 29, 10);
const PRODUCT: Record<string, string> = { MA: 'tourist-30', LK: 'eta-30', VN: 'evisa-90' };
let n = 0;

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
const q = (text: string, values: unknown[] = []) => t.db.pool.query(text, values);
const statusOf = async (id: string): Promise<ApplicationStatus> => (await q(`SELECT status FROM applications WHERE id = $1`, [id])).rows[0].status;
const topics = async (orderId: string): Promise<string[]> => (await q(`SELECT topic FROM outbox WHERE order_id = $1 ORDER BY created_at, id`, [orderId])).rows.map((r) => r.topic);
const mail = (over: Partial<svc.GovernmentEmailInput> & Pick<svc.GovernmentEmailInput, 'kind' | 'filingId'>): svc.GovernmentEmailInput =>
  ({ messageId: `<${randomUUID()}@portal.example.test>`, receivedAt: t.db.deps.now(), sender: 'no-reply@portal.example.test', ...over });

beforeAll(async () => {
  t = await createTestDatabase();
  agent = await t.staffActor('agent', 'Dana');
  admin = await t.staffActor('admin', 'Admin');
  for (const c of ['MA', 'LK', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });
// The automatic flow is on, as in production (the other suites switch it off to drive each step by hand).
beforeEach(() => { t.db.deps.autoReady = true; t.setNow(START); });
afterEach(() => { t.db.deps.autoReady = false; });

/** A customer applies and pays. Nothing else is done by anyone. */
async function paidOrder(country: string, count = 1, over?: Parameters<typeof fixtureAnswers>[1], payAt?: Date) {
  const { userId } = await svc.ensureUser(t.db, system, { email: `flow${++n}@example.test` });
  const user: Actor = { kind: 'traveler', id: userId };
  const order = await svc.createDraftOrder(t.db, user, { countryCode: country, productCode: PRODUCT[country]!, email: `payer-flow${n}@example.test`, travelerCount: count, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
  for (const a of order.applications) {
    await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n, over) });
    if (country === 'MA') for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
  }
  await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  const price = await svc.freezePriceSnapshot(t.db, user, { orderId: order.orderId, fx: FIXTURE_FX });
  if (payAt) t.setNow(payAt);
  const paid = await svc.markPaidFromPaymentEvent(t.db, system, {
    type: 'payment.succeeded', id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: order.publicNo, currency: 'ILS',
    occurredAt: new Date().toISOString(), lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
  });
  return { user, orderId: order.orderId, orderNo: order.publicNo, appIds: order.applications.map((a) => a.applicationId), filingIds: paid.filingIds, filingId: paid.filingIds[0]! };
}

/** The two things a person does (CAPTCHA, payment), then the reference: what the browser run records. */
async function personSteps(filingId: string) {
  const f = await svc.getFiling(t.db, agent, { filingId });
  for (const s of f.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: f.feeDue.original[0]?.amountMinor ?? 0, currency: f.feeDue.original[0]?.currency ?? 'USD', cardLabel: 'Company card ending 0000' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(t.db, filer, { filingId, stepKey: s.stepKey, messageId: `<step-${randomUUID()}@portal.example.test>` });
    else await svc.tickFilingStep(t.db, agent, { filingId, stepKey: s.stepKey });
  }
  const reference = `REF-${randomUUID().slice(0, 8)}`;
  await svc.setGovernmentReference(t.db, agent, { filingId, reference });
  return reference;
}
async function filed(country: string, count = 1) {
  const o = await paidOrder(country, count);
  const references: string[] = [];
  for (const filingId of o.filingIds) {
    references.push(await personSteps(filingId));
    await svc.markSubmitted(t.db, filer, { filingId });
  }
  return { ...o, reference: references[0]!, references };
}
const queue = (input: svc.QueueInput = {}) => svc.queryQueue(t.db, agent, { pageSize: 200, ...input });
const rowOf = async (appId: string, input: svc.QueueInput = {}) => (await queue(input)).rows.find((r) => r.applicationId === appId) ?? null;

describe('paid → filing with no staff', () => {
  it('payment moves every traveler draft → paid → filing, and the queue shows the CAPTCHA as the only task', async () => {
    const o = await paidOrder('MA', 2);
    for (const id of o.appIds) expect(await statusOf(id)).toBe('filing');
    const log = (await q(`SELECT action, actor_id FROM activity_log WHERE application_id = $1 AND action LIKE 'status.%' ORDER BY seq`, [o.appIds[0]])).rows;
    expect(log).toEqual([{ action: 'status.markPaid', actor_id: 'test' }, { action: 'status.markReady', actor_id: 'auto-ready' }]);
    const row = await rowOf(o.appIds[0]!, { needs: 'person' });
    expect(row).toMatchObject({ status: 'filing', task: 'captcha', attention: [] });
    // The filer finds it at once.
    expect(await svc.listFilingsToFile(t.db, filer, { countryCode: 'MA' })).toContain(o.filingId);
  });

  it('a family larger than the portal takes is filed in parts: own applicant, fee, reference and submission each', async () => {
    fixtureFamily.portal.maxGroup = 10; // as Morocco's config since v7
    try {
      const o = await paidOrder('MA', 12);
      expect(o.filingIds).toHaveLength(2);
      const parts = await Promise.all(o.filingIds.map((filingId) => svc.getFiling(t.db, filer, { filingId })));
      expect(parts.map((f) => f.travelers.map((x) => x.applicationId))).toEqual([o.appIds.slice(0, 10), o.appIds.slice(10)]);
      expect(parts.map((f) => [f.feeDue.travelers, f.feeDue.original[0]!.amountMinor])).toEqual([[10, 77000], [2, 77000]]); // the fixture's fee is per filing
      const ready = await svc.listFilingsToFile(t.db, filer, { countryCode: 'MA' });
      expect(ready).toEqual(expect.arrayContaining(o.filingIds));

      // The second part first: it needs nothing from the first.
      const second = await personSteps(o.filingIds[1]!);
      await svc.markSubmitted(t.db, filer, { filingId: o.filingIds[1]! });
      expect(await statusOf(o.appIds[10]!)).toBe('submitted');
      expect(await statusOf(o.appIds[0]!)).toBe('filing');
      await refused(svc.setGovernmentReference(t.db, agent, { filingId: o.filingIds[0]!, reference: second }), 'reference_duplicate');
      const first = await personSteps(o.filingIds[0]!);
      await svc.markSubmitted(t.db, filer, { filingId: o.filingIds[0]! });
      expect((await svc.getOrderOverview(t.db, agent, { orderNo: o.orderNo })).filings.map((f) => f.governmentReference)).toEqual([first, second]);
    } finally {
      delete fixtureFamily.portal.maxGroup;
    }
  });

  it('an order holds up to 50 travelers', async () => {
    const { userId } = await svc.ensureUser(t.db, system, { email: `flow${++n}@example.test` });
    const user: Actor = { kind: 'traveler', id: userId };
    const input = { countryCode: 'MA', productCode: PRODUCT.MA!, email: 'big@example.test' };
    await refused(svc.createDraftOrder(t.db, user, { ...input, travelerCount: 51 }), 'too_many_travelers');
    const o = await svc.createDraftOrder(t.db, user, { ...input, travelerCount: 49 });
    await svc.addTraveler(t.db, user, { orderId: o.orderId });
    await refused(svc.addTraveler(t.db, user, { orderId: o.orderId }), 'too_many_travelers');
  });

  it('a failed check the customer can fix opens a fix request by itself: needs_fixes, the action-needed email, no staff', async () => {
    const o = await paidOrder('VN', 1, { 'passport.expiryDate': '2027-02-10' }); // exit 2027-01-30 + 30 days needed
    const appId = o.appIds[0]!;
    expect(await statusOf(appId)).toBe('needs_fixes');
    const [req] = await svc.listMyInfoRequests(t.db, o.user, { orderId: o.orderId });
    expect(req!.items.map((i) => i.key)).toEqual(['passport.expiryDate']);
    expect(await topics(o.orderId)).toContain('info.requested');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: appId });
    expect(detail.openInfoRequest).toMatchObject({ createdBy: 'auto-ready', message: null });
    // It is not a staff task: the customer has it.
    expect(await rowOf(appId, { needs: 'person' })).toBeNull();
    expect(await rowOf(appId)).toMatchObject({ status: 'needs_fixes', task: null, promisePaused: true });

    // The customer fixes it: paid, checks pass, filing. Still nobody from staff.
    await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'passport.expiryDate', value: '2031-05-01', expectedVersion: 1 });
    expect(await svc.resolveInfo(t.db, o.user, { applicationId: appId })).toEqual({ status: 'filing', failuresWithoutOverride: 0 });
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ status: 'filing', task: 'captcha', promisePaused: false });
    expect((await q(`SELECT count(*)::int AS n FROM activity_log WHERE order_id = $1 AND actor_kind = 'staff'`, [o.orderId])).rows[0].n).toBe(0);
  });

  it('a fix that still fails asks again; a fixed one that fails differently is asked for that', async () => {
    const o = await paidOrder('VN', 1, { 'passport.expiryDate': '2027-02-10' });
    const appId = o.appIds[0]!;
    await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'passport.expiryDate', value: '2027-02-11', expectedVersion: 1 });
    expect((await svc.resolveInfo(t.db, o.user, { applicationId: appId })).status).toBe('needs_fixes');
    expect(await svc.listMyInfoRequests(t.db, o.user, { orderId: o.orderId })).toHaveLength(1);
  });

  it('with the automatic move switched off a paid request waits for staff, as before', async () => {
    t.db.deps.autoReady = false;
    const o = await paidOrder('MA', 1);
    expect(await statusOf(o.appIds[0]!)).toBe('paid');
    expect((await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! })).status).toBe('filing');
  });
});

describe('the staff queue holds only what needs a person', () => {
  it('CAPTCHA waiting, then payment waiting, then gone once the run submitted', async () => {
    const o = await paidOrder('MA', 1);
    const appId = o.appIds[0]!;
    const before = (await queue({ needs: 'person' })).tasks;
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ task: 'captcha' });
    const f = await svc.getFiling(t.db, agent, { filingId: o.filingId });
    await svc.tickFilingStep(t.db, agent, { filingId: o.filingId, stepKey: f.steps.find((s) => s.kind === 'captcha')!.stepKey });
    for (const s of (await svc.getFiling(t.db, agent, { filingId: o.filingId })).steps.filter((x) => x.mode === 'mailbox' && !x.done))
      await svc.completeMailboxStep(t.db, filer, { filingId: o.filingId, stepKey: s.stepKey, messageId: `<step-${randomUUID()}@portal.example.test>` });
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ task: 'payment' });
    const mid = (await queue({ needs: 'person' })).tasks;
    expect(mid.captcha).toBe(before.captcha - 1);
    expect(mid.payment).toBe(before.payment + 1);

    // The worker pays; the run reads the confirmation and submits as the system.
    await personSteps(o.filingId);
    await refused(svc.markSubmitted(t.db, system, { filingId: o.filingId }), 'staff_required'); // not any system actor: the filer
    await svc.markSubmitted(t.db, filer, { filingId: o.filingId });
    expect(await statusOf(appId)).toBe('submitted');
    expect(await rowOf(appId, { needs: 'person' })).toBeNull();
    expect(await rowOf(appId)).toMatchObject({ status: 'submitted', task: null });
    expect(await topics(o.orderId)).toContain('filing.submitted');
  });

  it('the run cannot submit what a person did not do', async () => {
    const o = await paidOrder('MA', 1);
    expect((await refused(svc.markSubmitted(t.db, filer, { filingId: o.filingId }), 'step_not_ticked')).details.stepKey).toBe('captcha');
    await refused(svc.tickFilingStep(t.db, filer, { filingId: o.filingId, stepKey: 'captcha' }), 'staff_required');
    expect(await statusOf(o.appIds[0]!)).toBe('filing');
  });

  it('a stopped run is a needs-attention task until a worker resolves it or the filing is submitted', async () => {
    const o = await paidOrder('MA', 1);
    expect(await svc.raiseAttention(t.db, filer, { kind: 'run_stopped', filingId: o.filingId, basis: `run:${o.filingId}`, detail: 'Stopped at "Further information": a field is missing.' })).toEqual({ raised: true });
    expect(await svc.raiseAttention(t.db, filer, { kind: 'run_stopped', filingId: o.filingId })).toEqual({ raised: false }); // one open per filing
    expect(await rowOf(o.appIds[0]!, { needs: 'person' })).toMatchObject({ task: 'attention', attention: ['run_stopped'] });
    const [flag] = await svc.listAttention(t.db, agent, { orderId: o.orderId });
    expect(flag).toMatchObject({ kind: 'run_stopped', orderNo: o.orderNo, filingId: o.filingId, resolvedAt: null });
    await refused(svc.resolveAttention(t.db, agent, { attentionId: flag!.id, note: ' ' }), 'invalid_input');
    await refused(svc.resolveAttention(t.db, o.user, { attentionId: flag!.id, note: 'done' }), 'staff_required');

    // Finished by hand: submitting closes the flag by itself.
    await personSteps(o.filingId);
    await svc.markSubmitted(t.db, agent, { filingId: o.filingId });
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toEqual([]);
    await refused(svc.resolveAttention(t.db, agent, { attentionId: flag!.id, note: 'Finished by hand.' }), 'conflict');
  });

  it('a failure the customer cannot fix through the form stays paid and becomes a task', async () => {
    // The payment lands after the country's last safe filing day: the apply-window check fails, and no form
    // field fixes that.
    const o = await paidOrder('MA', 1, undefined, il(2027, 1, 19, 10));
    const appId = o.appIds[0]!;
    expect(await statusOf(appId)).toBe('paid');
    expect(await svc.listMyInfoRequests(t.db, o.user, { orderId: o.orderId })).toEqual([]);
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ status: 'paid', task: 'attention', attention: ['checks_failed'] });
    const [flag] = await svc.listAttention(t.db, agent, { orderId: o.orderId });
    expect(flag!.detail).toContain('applyWindow');
    // An admin overrides the check and staff move it on; the task closes with it.
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: appId });
    for (const r of detail.checks!.results.filter((x) => x.result === 'fail')) await svc.overrideCheck(t.db, admin, { checkResultId: r.id, reason: 'The embassy confirmed it can still be filed.' });
    expect((await svc.markReady(t.db, agent, { applicationId: appId })).status).toBe('filing');
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toEqual([]);
  });
});

describe('the notification bell: read per staff member', () => {
  it('lists every open flag newest first, and reading one hides it for that person only and resolves nothing', async () => {
    const o = await paidOrder('MA', 1);
    // Whatever the tests above left open is read first, so the counts below are this test's own.
    for (const who of [agent, admin]) {
      const old = await svc.listUnreadAttention(t.db, who, { limit: 200 });
      if (old.items.length) await svc.markAttentionRead(t.db, who, { attentionIds: old.items.map((f) => f.id) });
      expect(await svc.listUnreadAttention(t.db, who)).toEqual({ items: [], total: 0 });
    }
    await svc.raiseAttention(t.db, watcher, { kind: 'mailbox_unreadable', basis: `mailbox-unreadable:${randomUUID()}` });
    await svc.raiseAttention(t.db, filer, { kind: 'run_stopped', filingId: o.filingId, detail: 'Stopped at "Further information".' });
    await svc.raiseAttention(t.db, watcher, { kind: 'email_unmatched', basis: `mailbox:<${randomUUID()}@x>` });

    const mine = await svc.listUnreadAttention(t.db, agent);
    expect(mine.items.map((f) => [f.kind, f.orderNo])).toEqual([['email_unmatched', null], ['run_stopped', o.orderNo], ['mailbox_unreadable', null]]);
    expect(mine.total).toBe(3);
    const newest = await svc.listUnreadAttention(t.db, agent, { limit: 1 });
    expect([newest.items.map((f) => f.kind), newest.total]).toEqual([['email_unmatched'], 3]);

    // Read by the agent: gone for the agent, still there for the admin, and marking it again changes nothing.
    const run = mine.items[1]!;
    expect(await svc.markAttentionRead(t.db, agent, { attentionIds: [run.id, run.id] })).toEqual({ marked: 1 });
    expect(await svc.markAttentionRead(t.db, agent, { attentionIds: [run.id] })).toEqual({ marked: 0 });
    expect((await svc.listUnreadAttention(t.db, agent)).items.map((f) => f.kind)).toEqual(['email_unmatched', 'mailbox_unreadable']);
    expect((await svc.listUnreadAttention(t.db, admin)).total).toBe(3);
    // Not resolved: the request keeps its open flag and its queue task.
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toMatchObject([{ id: run.id, resolvedAt: null }]);
    expect(await rowOf(o.appIds[0]!, { needs: 'person' })).toMatchObject({ task: 'attention', attention: ['run_stopped'] });

    // Resolved by anyone: gone for everyone.
    await svc.resolveAttention(t.db, agent, { attentionId: run.id, note: 'Finished by hand.' });
    expect((await svc.listUnreadAttention(t.db, admin)).items.map((f) => f.kind)).toEqual(['email_unmatched', 'mailbox_unreadable']);
  });

  it('is for staff only, takes a bounded list, and refuses unknown ids without marking the others', async () => {
    const o = await paidOrder('MA', 1);
    await svc.raiseAttention(t.db, filer, { kind: 'run_stopped', filingId: o.filingId });
    const [flag] = (await svc.listUnreadAttention(t.db, agent)).items;
    for (const who of [o.user, filer, watcher]) {
      await refused(svc.listUnreadAttention(t.db, who), 'staff_required');
      await refused(svc.markAttentionRead(t.db, who, { attentionIds: [flag!.id] }), 'staff_required');
    }
    await refused(svc.markAttentionRead(t.db, agent, { attentionIds: [] }), 'invalid_input');
    await refused(svc.markAttentionRead(t.db, agent, { attentionIds: ['x'] }), 'invalid_input');
    await refused(svc.markAttentionRead(t.db, agent, { attentionIds: Array.from({ length: 201 }, () => randomUUID()) }), 'invalid_input');
    await refused(svc.markAttentionRead(t.db, agent, { attentionIds: [flag!.id, randomUUID()] }), 'not_found');
    expect((await svc.listUnreadAttention(t.db, agent)).items[0]!.id).toBe(flag!.id);
  });
});

describe('status watching: government emails', () => {
  it('"under review" moves submitted → in_process once, tells the customer, and is idempotent per message', async () => {
    const o = await filed('MA', 2);
    const watchedNow = await svc.listWatchedFilings(t.db, watcher);
    expect(watchedNow.find((f) => f.filingId === o.filingId)).toMatchObject({ reference: o.reference, orderNo: o.orderNo, countryCode: 'MA' });
    await refused(svc.listWatchedFilings(t.db, system), 'staff_required');
    await refused(svc.applyGovernmentEmail(t.db, o.user, mail({ kind: 'in_process', filingId: o.filingId })), 'staff_required');

    const receipt = mail({ kind: 'received', filingId: o.filingId });
    expect(await svc.applyGovernmentEmail(t.db, watcher, receipt)).toEqual({ outcome: 'noted', already: false });
    for (const id of o.appIds) expect(await statusOf(id)).toBe('submitted');

    const m = mail({ kind: 'in_process', filingId: o.filingId });
    expect(await svc.applyGovernmentEmail(t.db, watcher, m)).toEqual({ outcome: 'in_process', already: false });
    for (const id of o.appIds) expect(await statusOf(id)).toBe('in_process');
    expect(await svc.applyGovernmentEmail(t.db, watcher, m)).toEqual({ outcome: 'in_process', already: true });
    // A second "under review" email changes nothing.
    expect(await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'in_process', filingId: o.filingId }))).toEqual({ outcome: 'noted', already: false });
    expect(await svc.handledMessages(t.db, watcher, { messageIds: [m.messageId, receipt.messageId, '<never@seen>'] })).toHaveLength(2);
    // The basis of the change is the message, in the log; no subject or body is stored anywhere.
    const [entry] = (await q(`SELECT actor_id, meta FROM activity_log WHERE filing_id = $1 AND action = 'filing.in_process'`, [o.filingId])).rows;
    expect(entry).toMatchObject({ actor_id: svc.WATCHER_ID, meta: { basis: `mailbox:${m.messageId}` } });
    expect((await svc.listGovernmentEmails(t.db, agent, { filingId: o.filingId })).map((e) => e.kind).sort()).toEqual(['in_process', 'in_process', 'received']);
    // In process is not a staff task.
    expect(await rowOf(o.appIds[0]!, { needs: 'person' })).toBeNull();
  });

  it('staff can mark in process as the fallback', async () => {
    const o = await filed('VN', 1);
    await refused(svc.acknowledgeFiling(t.db, system, { filingId: o.filingId }), 'invalid_input'); // the system needs a basis
    expect((await svc.acknowledgeFiling(t.db, agent, { filingId: o.filingId })).applicationIds).toEqual(o.appIds);
    await refused(svc.acknowledgeFiling(t.db, agent, { filingId: o.filingId }), 'illegal_transition');
  });

  it('an approval with the visa attached records the decision, stores the file unchanged and queues the download email', async () => {
    const o = await filed('VN', 1);
    const m = mail({ kind: 'approved', filingId: o.filingId, file: { bytes: PDF, mime: 'application/pdf' } });
    expect(await svc.applyGovernmentEmail(t.db, watcher, m)).toEqual({ outcome: 'approved', already: false });
    expect(await statusOf(o.appIds[0]!)).toBe('approved');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: o.appIds[0]! });
    expect(detail.decision).toMatchObject({ outcome: 'approved', governmentReference: o.reference, recordedBy: 'mailbox-watcher', decisionDate: '2026-11-29' });
    expect((await q(`SELECT recorded_by, recorded_basis FROM decisions WHERE application_id = $1`, [o.appIds[0]])).rows[0]).toEqual({ recorded_by: null, recorded_basis: `mailbox:${m.messageId}` });
    const file = await svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: o.appIds[0]! });
    expect(Buffer.from(file.bytes).equals(PDF)).toBe(true);
    expect(await topics(o.orderId)).toContain('decision.recorded');
    expect(await svc.applyGovernmentEmail(t.db, watcher, m)).toEqual({ outcome: 'approved', already: true });
    expect((await svc.listWatchedFilings(t.db, watcher)).some((f) => f.filingId === o.filingId)).toBe(false);
  });

  it('an approval the job cannot record itself (no file, a family, a file that is not a visa) is a task, never a guess', async () => {
    const noFile = await filed('VN', 1);
    expect(await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'approved', filingId: noFile.filingId }))).toEqual({ outcome: 'needs_attention', already: false });
    expect(await statusOf(noFile.appIds[0]!)).toBe('submitted');
    expect(await rowOf(noFile.appIds[0]!, { needs: 'person' })).toMatchObject({ task: 'attention', attention: ['decision_email'] });

    const family = await filed('MA', 2);
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'approved', filingId: family.filingId, file: { bytes: PDF, mime: 'application/pdf' } }))).outcome).toBe('needs_attention');
    for (const id of family.appIds) expect(await statusOf(id)).toBe('submitted');
    // With the traveler named (the portal's own numbering), each family member's approval is recorded for that traveler.
    const second = mail({ kind: 'approved', filingId: family.filingId, file: { bytes: PDF, mime: 'application/pdf' }, applicationId: family.appIds[1]! });
    expect(await svc.applyGovernmentEmail(t.db, watcher, second)).toEqual({ outcome: 'approved', already: false });
    expect(await statusOf(family.appIds[1]!)).toBe('approved');
    expect(await statusOf(family.appIds[0]!)).not.toBe('approved');
    // A traveler who is not waiting any more: a person gets the email.
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'approved', filingId: family.filingId, file: { bytes: PDF, mime: 'application/pdf' }, applicationId: family.appIds[1]! }))).outcome).toBe('needs_attention');

    const notVisa = await filed('VN', 1);
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'approved', filingId: notVisa.filingId, file: { bytes: Buffer.from('<html>hello</html>'), mime: 'text/html' } }))).outcome).toBe('needs_attention');
    expect(await statusOf(notVisa.appIds[0]!)).toBe('submitted');

    // Staff record it: the task closes by itself.
    await svc.recordDecision(t.db, agent, { applicationId: noFile.appIds[0]!, outcome: 'approved', govReference: noFile.reference, decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    expect(await svc.listAttention(t.db, agent, { orderId: noFile.orderId })).toEqual([]);
  });

  it('a refusal, an unknown kind and an email that names no request each become a task', async () => {
    const o = await filed('VN', 1);
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'rejected', filingId: o.filingId }))).outcome).toBe('needs_attention');
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'unrecognised', filingId: o.filingId }))).outcome).toBe('needs_attention');
    expect((await svc.listAttention(t.db, agent, { orderId: o.orderId })).map((f) => f.kind)).toEqual(['decision_email', 'email_unrecognised']);
    expect(await statusOf(o.appIds[0]!)).toBe('submitted');

    const before = (await svc.listAttention(t.db, agent, { orderless: true })).length;
    const stray = mail({ kind: 'in_process', filingId: null, countryCode: 'VN' });
    expect(await svc.applyGovernmentEmail(t.db, watcher, stray)).toEqual({ outcome: 'needs_attention', already: false });
    expect(await svc.applyGovernmentEmail(t.db, watcher, stray)).toEqual({ outcome: 'needs_attention', already: true });
    const orderless = await svc.listAttention(t.db, agent, { orderless: true });
    expect(orderless).toHaveLength(before + 1);
    expect(orderless.at(-1)).toMatchObject({ kind: 'email_unmatched', orderId: null, countryCode: 'VN' });
    await svc.resolveAttention(t.db, agent, { attentionId: orderless.at(-1)!.id, note: 'Newsletter from the portal, nothing to do.' });
    expect(await svc.listAttention(t.db, agent, { orderless: true })).toHaveLength(before);
    // An email about a filing that was never submitted matches nothing either.
    const open = await paidOrder('MA', 1);
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'in_process', filingId: open.filingId }))).outcome).toBe('needs_attention');
    expect(await statusOf(open.appIds[0]!)).toBe('filing');
  });

  it('a correction the government asks for: task, fix request, customer fixes, resubmitted, with the reference kept', async () => {
    const o = await filed('VN', 1);
    const appId = o.appIds[0]!;
    await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'in_process', filingId: o.filingId }));
    expect((await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'correction', filingId: o.filingId }))).outcome).toBe('needs_attention');
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ status: 'in_process', task: 'attention', attention: ['government_correction'] });

    // The worker reads what is asked and sends the fix request; that answers the task.
    expect((await svc.requestInfo(t.db, agent, { applicationId: appId, items: [{ type: 'field', key: 'givenNames' }], message: 'The government asks for your given names as in the passport.' })).status).toBe('needs_fixes');
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toEqual([]);
    expect(await rowOf(appId)).toMatchObject({ status: 'needs_fixes', promisePaused: false, governmentReference: o.reference });

    // The customer fixes it: back in filing with a task to send the correction on the portal.
    await svc.saveAnswer(t.db, o.user, { applicationId: appId, key: 'givenNames', value: 'FAKE CORRECTED', expectedVersion: 1 });
    expect((await svc.resolveInfo(t.db, o.user, { applicationId: appId })).status).toBe('filing');
    expect(await rowOf(appId, { needs: 'person' })).toMatchObject({ status: 'filing', task: 'attention', attention: ['resubmit_correction'] });
    // The run is not started again on a filing that was already submitted.
    expect(await svc.listFilingsToFile(t.db, filer, { countryCode: 'VN' })).not.toContain(o.filingId);

    const again = await svc.markSubmitted(t.db, agent, { filingId: o.filingId });
    expect(again).toMatchObject({ applicationIds: [appId], governmentReference: o.reference });
    expect(await statusOf(appId)).toBe('submitted');
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toEqual([]);
    expect((await topics(o.orderId)).filter((x) => x === 'filing.submitted')).toHaveLength(1); // the customer is not told "filed" twice
    await refused(svc.markSubmitted(t.db, agent, { filingId: o.filingId }), 'filing_submitted');
  });
});

describe('no news after the government\'s stated time', () => {
  it('raises one task per filing after the stated time, and news or a decision closes it', async () => {
    const o = await filed('VN', 1); // the fixture states no processing time for this product: a week is assumed
    const watchedFiling = (await svc.listWatchedFilings(t.db, watcher)).find((f) => f.filingId === o.filingId)!;
    expect(watchedFiling.governmentProcessing).toBeNull();
    expect(svc.processingMs(null)).toBe(7 * 24 * 3600_000);
    expect(svc.processingMs({ amount: 72, unit: 'hours', sourceUrl: 'https://x.test', checkedAt: '2026-12-01' })).toBe(72 * 3600_000);
    expect(svc.processingMs({ amount: 3, unit: 'workingDays', sourceUrl: 'https://x.test', checkedAt: '2026-12-01' })).toBe(5 * 24 * 3600_000);

    const H = 3600_000, WEEK = 168;
    t.setNow(new Date(START.getTime() + (WEEK + 1) * H));
    expect((await svc.raiseNoNewsAlarms(t.db, watcher)).filingIds).not.toContain(o.filingId);
    t.setNow(new Date(START.getTime() + (WEEK + 3) * H));
    expect((await svc.raiseNoNewsAlarms(t.db, watcher)).filingIds).toContain(o.filingId);
    expect((await svc.raiseNoNewsAlarms(t.db, watcher)).filingIds).not.toContain(o.filingId); // already open
    expect(await rowOf(o.appIds[0]!, { needs: 'person' })).toMatchObject({ task: 'attention', attention: ['no_news'] });

    // News arrives: the alarm closes, and the clock starts again from that email.
    await svc.applyGovernmentEmail(t.db, watcher, mail({ kind: 'in_process', filingId: o.filingId }));
    expect(await svc.listAttention(t.db, agent, { orderId: o.orderId })).toEqual([]);
    t.setNow(new Date(START.getTime() + (WEEK + 100) * H));
    expect((await svc.raiseNoNewsAlarms(t.db, watcher)).filingIds).not.toContain(o.filingId);
    t.setNow(new Date(START.getTime() + (2 * WEEK + 6) * H));
    expect((await svc.raiseNoNewsAlarms(t.db, watcher)).filingIds).toContain(o.filingId);
  });
});
