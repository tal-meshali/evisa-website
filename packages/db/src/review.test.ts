/**
 * Regression tests for the backend review (docs/reviews/backend.md), one block per finding, each built from
 * the reviewer's reproduction. Runs as the application role, like every db test.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { OfferedCountry } from '@evisa/countries';
import { mrzCheckDigit, zonedTimeToUtc, type Actor, type ApplicationStatus } from '@evisa/core';
import { FIXTURE_COUNTRIES, FIXTURE_FX, fixtureAnswers } from '@evisa/core/fixtures';
import type { CountryResolver } from './client';
import * as svc from './index';
import { ServiceError, toServiceError, type RefusalCode } from './errors';
import { LocalDiskFileStore } from './localFileStore';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let agent: Actor, agent2: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const il = (y: number, m: number, d: number, h: number, mi = 0) => zonedTimeToUtc(y, m, d, h, mi, 'Asia/Jerusalem');
const NOW = il(2026, 11, 29, 10);
const q = (text: string, params: unknown[] = []) => t.db.pool.query(text, params);

/** Where the file store keeps a document (its key is in `documents.storage_key`). */
const storedPath = async (documentId: string): Promise<string> => join(t.fileDir, (await t.db.pool.query(`SELECT storage_key FROM documents WHERE id = $1`, [documentId])).rows[0].storage_key);
const PDF = Buffer.concat([Buffer.from('%PDF-1.4 fake government decision\n'), randomBytes(1024)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(512)]);

// VN with the trip date fields the real configs have (so trip dates can be asked for after payment).
const dateField = (key: string, label: string) => ({ key, label: { en: label }, scope: 'shared', level: 'trip', type: 'date', required: true });
const VN1 = OfferedCountry.parse({ ...structuredClone(FIXTURE_COUNTRIES.VN), fields: [...structuredClone(FIXTURE_COUNTRIES.VN!.fields), dateField('trip.arrivalDate', 'Arrival date'), dateField('trip.departureDate', 'Departure date')] });
let vnVersions: OfferedCountry[] = [VN1];
let ignoreVersion = false;
const countries: CountryResolver = (code, version) => {
  if (code !== 'VN') return FIXTURE_COUNTRIES[code];
  if (version == null || ignoreVersion) return vnVersions.at(-1);
  return vnVersions.find((v) => v.version === version);
};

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
  t = await createTestDatabase({ countries });
  agent = await t.staffActor('agent', 'Dana');
  agent2 = await t.staffActor('agent', 'Yoav');
  admin = await t.staffActor('admin', 'Admin');
  t.setNow(NOW);
  for (const c of ['MA', 'LK', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });

let n = 100;
async function traveler(): Promise<Actor> {
  const { userId } = await svc.ensureUser(t.db, system, { email: `rv${++n}@example.test` });
  return { kind: 'traveler', id: userId };
}
const PRODUCT: Record<string, string> = { MA: 'tourist-30', LK: 'eta-30', VN: 'evisa-90' };
async function draft(country: string, count: number, opts: { arrivalDate?: string; exitDate?: string; over?: Record<string, any>; consents?: boolean } = {}) {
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
  if (opts.consents !== false) await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  return { user, orderId: order.orderId, publicNo: order.publicNo, appIds: order.applications.map((a) => a.applicationId) };
}
const eventFor = (d: { publicNo: string }, price: svc.PriceSnapshotView, over: Partial<svc.PaymentSucceededInput> = {}): svc.PaymentSucceededInput => ({
  id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: d.publicNo, currency: 'ILS',
  lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })), ...over,
});
async function pay(d: { user: Actor; orderId: string; publicNo: string }) {
  const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
  const paid = await svc.markPaidFromPaymentEvent(t.db, system, eventFor(d, price));
  return { price, paid };
}
async function paidOrder(country: string, count: number, opts?: Parameters<typeof draft>[2]) {
  const d = await draft(country, count, opts);
  return { ...d, ...(await pay(d)) };
}
async function tickAll(filingId: string) {
  const f = await svc.getFiling(t.db, agent, { filingId });
  for (const s of f.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: f.feeDue.original[0]?.amountMinor ?? 0, currency: f.feeDue.original[0]?.currency ?? 'USD', cardLabel: 'Company card ending 0000' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(t.db, agent, { filingId, stepKey: s.stepKey, messageId: `<test-${randomUUID()}@mailbox.test>` });
    else await svc.tickFilingStep(t.db, agent, { filingId, stepKey: s.stepKey });
  }
}
async function submitted(o: Awaited<ReturnType<typeof paidOrder>>) {
  for (const id of o.appIds) await svc.markReady(t.db, agent, { applicationId: id });
  let i = 0;
  for (const filingId of o.paid.filingIds) {
    await tickAll(filingId);
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: `REF-${randomUUID().slice(0, 8)}-${i++}` });
    await svc.markSubmitted(t.db, agent, { filingId });
  }
}
const statusOf = async (id: string): Promise<ApplicationStatus> => (await q(`SELECT status FROM applications WHERE id = $1`, [id])).rows[0].status;
const tripVersion = async (orderId: string): Promise<number> => (await q(`SELECT trip_answers_version AS v FROM orders WHERE id = $1`, [orderId])).rows[0].v;
const appVersion = async (id: string): Promise<number> => (await q(`SELECT answers_version AS v FROM applications WHERE id = $1`, [id])).rows[0].v;
const actions = async (orderId: string): Promise<string[]> => (await q(`SELECT action FROM activity_log WHERE order_id = $1 ORDER BY seq`, [orderId])).rows.map((r) => r.action);
/** Two valid MRZ lines for a passport number that is not the traveler's (another person's scan). */
function otherPersonMrz(): [string, string] {
  const cd = (s: string) => s + mrzCheckDigit(s);
  const l1 = 'P<ISROTHER<<PERSON'.padEnd(44, '<');
  const body = `${cd('ZZ9999999')}ISR${cd('800101')}M${cd('320101')}${'<'.repeat(14)}0`;
  return [l1, body + mrzCheckDigit(body.slice(0, 10) + body.slice(13, 20) + body.slice(21, 43))];
}

describe('B1: the service layer runs as the application role', () => {
  it('removeTraveler after a price freeze works (reviewer: permission denied for table order_lines)', async () => {
    const d = await draft('MA', 2);
    await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    await svc.removeTraveler(t.db, d.user, { applicationId: d.appIds[1]! });
    expect((await q(`SELECT count(*)::int AS n FROM applications WHERE order_id = $1`, [d.orderId])).rows[0].n).toBe(1);
    expect((await q(`SELECT count(*)::int AS n FROM order_lines WHERE application_id = $1`, [d.appIds[1]])).rows[0].n).toBe(0);
    expect((await q(`SELECT current_user AS u`)).rows[0].u).toBe(t.appRole);
  });
});

describe('B2: no edit after payment except through an info request; stale checks never pass', () => {
  it('(a) trip answers: refused after payment; through an info request a ready traveler goes back to draft', async () => {
    const A = await paidOrder('MA', 2);
    await svc.markReady(t.db, agent, { applicationId: A.appIds[0]! });
    // The reviewer's call is refused now.
    await refused(svc.saveTripAnswers(t.db, A.user, { orderId: A.orderId, expectedVersion: await tripVersion(A.orderId), answers: { 'contact.phone': 'not-a-phone' } }), 'not_editable');
    expect(await statusOf(A.appIds[0]!)).toBe('ready_to_submit');

    // The info-request path: the agent asks for the phone on the second traveler.
    await svc.requestInfo(t.db, agent, { applicationId: A.appIds[1]!, items: [{ type: 'field', key: 'contact.phone' }], message: 'Please give a phone we can reach on the trip.' });
    await svc.saveTripAnswers(t.db, A.user, { orderId: A.orderId, expectedVersion: await tripVersion(A.orderId), answers: { 'contact.phone': 'not-a-phone' } });
    // The traveler who was ready is back in draft, through transition(), with a fresh check run for the new trip answers.
    expect(await statusOf(A.appIds[0]!)).toBe('draft');
    expect(await actions(A.orderId)).toContain('status.returnToDraft');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: A.appIds[0]! });
    expect(detail.checks).toMatchObject({ trigger: 'traveler_edit' });
    expect(detail.checks!.failuresWithoutOverride).toBeGreaterThan(0);
    await refused(svc.markReady(t.db, agent, { applicationId: A.appIds[0]! }), 'check_failures');
    // Fixed, resolved, and only then ready again.
    await svc.saveTripAnswers(t.db, A.user, { orderId: A.orderId, expectedVersion: await tripVersion(A.orderId), answers: { 'contact.phone': '+972501234568' } });
    await svc.resolveInfo(t.db, A.user, { applicationId: A.appIds[1]! });
    for (const id of A.appIds) expect((await svc.markReady(t.db, agent, { applicationId: id })).status).toBe('ready_to_submit');
  });

  it('(b) passport scan after payment: refused while draft; through an info request it re-runs the checks', async () => {
    const P = await paidOrder('VN', 1);
    const appId = P.appIds[0]!;
    await refused(svc.recordPassportScan(t.db, P.user, { applicationId: appId, mrz: otherPersonMrz(), expectedVersion: 1 }), 'not_editable');
    await svc.requestInfo(t.db, agent, { applicationId: appId, items: [{ type: 'field', key: 'passport.number' }], message: 'Please scan the passport page again.' });
    const read = await svc.recordPassportScan(t.db, P.user, { applicationId: appId, mrz: otherPersonMrz(), expectedVersion: 1 });
    expect(read.outcome).toBe('read');
    await svc.saveAnswer(t.db, P.user, { applicationId: appId, key: 'passport.number', value: 'ZZ9999999', expectedVersion: 2 });
    await svc.resolveInfo(t.db, P.user, { applicationId: appId });
    // The run made at resolve time compares the scan of another person with the typed details.
    await refused(svc.markReady(t.db, agent, { applicationId: appId }), 'check_failures');
  });

  it('markReady refuses a check run made for older answers (checks_stale)', async () => {
    const P = await paidOrder('VN', 1);
    const appId = P.appIds[0]!;
    // Answers moved on without a run (a bug or a direct write): the latest run no longer describes them.
    await t.owner.query(`UPDATE applications SET answers_version = answers_version + 1 WHERE id = $1`, [appId]);
    await refused(svc.markReady(t.db, agent, { applicationId: appId }), 'checks_stale');
    expect((await svc.runChecks(t.db, agent, { applicationId: appId })).answersVersion).toBe(await appVersion(appId));
    expect((await svc.markReady(t.db, agent, { applicationId: appId })).status).toBe('ready_to_submit');
  });

  it('markSubmitted refuses when any traveler of the filing has answers newer than its check run', async () => {
    const o = await paidOrder('MA', 2);
    const f = o.paid.filingIds[0]!;
    for (const id of o.appIds) await svc.markReady(t.db, agent, { applicationId: id });
    await tickAll(f);
    await svc.setGovernmentReference(t.db, agent, { filingId: f, reference: `MA-${randomUUID().slice(0, 6)}` });
    await t.owner.query(`UPDATE applications SET answers_version = answers_version + 1 WHERE id = $1`, [o.appIds[1]]);
    expect((await refused(svc.markSubmitted(t.db, agent, { filingId: f }), 'checks_stale')).details).toEqual({ applicationId: o.appIds[1] });
  });

  it('documents too: after payment only a requested document can be uploaded', async () => {
    const o = await paidOrder('MA', 1);
    await refused(svc.registerDocument(t.db, o.user, { applicationId: o.appIds[0]!, kind: 'photo', mime: 'image/jpeg', content: JPEG }), 'not_editable');
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'document', key: 'photo' }], message: 'The photo is too dark.' });
    await refused(svc.registerDocument(t.db, o.user, { applicationId: o.appIds[0]!, kind: 'passportPage', mime: 'image/jpeg', content: JPEG }), 'not_editable');
    await svc.registerDocument(t.db, o.user, { applicationId: o.appIds[0]!, kind: 'photo', mime: 'image/jpeg', content: JPEG });
  });
});

describe('B3: a paid order keeps the config version it was paid under', () => {
  it('a new config version changes neither the checks nor the deadlines of a paid order; drafts move to it', async () => {
    const paid = await paidOrder('VN', 1);
    const unpaid = await draft('VN', 1);
    const v2 = structuredClone(VN1) as any;
    v2.version = 2;
    v2.fields.push({ key: 'employer', label: { en: 'Employer' }, scope: 'country', level: 'traveler', type: 'text', required: true });
    v2.timing.latestDaysBeforeArrival = 60;
    vnVersions = [VN1, OfferedCountry.parse(v2)];
    try {
      expect((await svc.runChecks(t.db, agent, { applicationId: paid.appIds[0]! })).failuresWithoutOverride).toBe(0);
      expect((await svc.markReady(t.db, agent, { applicationId: paid.appIds[0]! })).status).toBe('ready_to_submit');
      expect((await svc.getMyOrder(t.db, paid.user, { orderId: paid.orderId })).configVersion).toBe(1);
      // An unpaid draft is re-pinned to the newest version when it is resumed.
      expect((await svc.resumeOrder(t.db, unpaid.user, { orderId: unpaid.orderId })).configVersion).toBe(2);
      expect((await svc.getOrderCompleteness(t.db, unpaid.user, { orderId: unpaid.orderId })).travelers[0]!.missingKeys).toContain('employer');
      // A resolver that cannot load old versions refuses instead of silently using the new file.
      ignoreVersion = true;
      await refused(svc.runChecks(t.db, agent, { applicationId: paid.appIds[0]! }), 'config_version_unavailable');
    } finally {
      vnVersions = [VN1];
      ignoreVersion = false;
    }
  });

  it('versionedCountries resolves the registry by code and version', () => {
    const current = svc.versionedCountries('LK');
    expect(current?.code).toBe('LK');
    expect(svc.versionedCountries('LK', current!.version)?.version).toBe(current!.version);
    expect(svc.versionedCountries('LK', 9999)).toBeUndefined();
  });
});

describe('B4: no database error carries SQL, bound values or personal data', () => {
  const clean = (e: unknown, secrets: string[]) => {
    expect(e).toBeInstanceOf(ServiceError);
    const text = `${(e as Error).message} ${JSON.stringify(e)} ${(e as Error).stack} ${String((e as { cause?: unknown }).cause ?? '')}`;
    for (const s of secrets) expect(text).not.toContain(s);
    expect(text).not.toMatch(/select|insert|update|params/i);
  };

  it('the reviewer\'s two calls: search term and surname with a NUL byte', async () => {
    const o = await paidOrder('VN', 1, { over: { 'passport.number': 'ZZ7654321', surname: 'QWERTYSURNAME' } });
    const r1 = await svc.queryQueue(t.db, agent, { term: 'ZZ7654321\u0000' }).catch((e) => e);
    if (r1 instanceof Error) clean(r1, ['ZZ7654321']);
    else expect(r1.passportSearched).toBe(true); // looked up by keyed hash only
    const r2 = await svc.queryQueue(t.db, agent, { term: 'QWERTYSURNAME\u0000' }).catch((e) => e);
    clean(r2, ['QWERTYSURNAME']);
    expect((r2 as ServiceError).code).toBe('invalid_input');
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'surname' }], message: 'Please check the surname.' });
    const r3 = await svc.saveAnswers(t.db, o.user, { applicationId: o.appIds[0]!, expectedVersion: 1, answers: { surname: 'QWERTYSURNAME\u0000' } }).catch((e) => e);
    clean(r3, ['QWERTYSURNAME']);
  });

  it('malformed ids reach the database nowhere as text: invalid_input, never a driver error', async () => {
    const u = await traveler();
    clean(await refused(svc.listMyInfoRequests(t.db, u, { orderId: "x' OR 1=1 --" }), 'invalid_input'), ['OR 1=1']);
  });

  it('toServiceError keeps the SQLSTATE and constraint only, and no cause', () => {
    const driver = Object.assign(new Error('Failed query: update "applications" set surname = $1\nparams: QWERTYSURNAME,ZZ7654321'), {
      query: 'update "applications" set surname = $1', params: ['QWERTYSURNAME', 'ZZ7654321'],
      cause: Object.assign(new Error('duplicate key value violates unique constraint "payments_provider_ref_key"'), { code: '23505', severity: 'ERROR', constraint: 'payments_provider_ref_key', table: 'payments', detail: 'Key (provider_ref)=(ZZ7654321) already exists.' }),
    });
    const e = toServiceError(driver) as ServiceError;
    clean(e, ['QWERTYSURNAME', 'ZZ7654321']);
    expect(e).toMatchObject({ code: 'conflict', details: { pgCode: '23505', constraint: 'payments_provider_ref_key', table: 'payments' } });
    expect(toServiceError(Object.assign(new Error('x'), { code: '22021', severity: 'ERROR' }))).toMatchObject({ code: 'invalid_input' });
    expect(toServiceError(Object.assign(new Error('x'), { code: '40001', severity: 'ERROR' }))).toMatchObject({ code: 'conflict', details: { retry: true } });
    const plain = new TypeError('not from the database');
    expect(toServiceError(plain)).toBe(plain);
  });
});

describe('S1: an edit that can change the price drops the frozen price', () => {
  it('date of birth changed after the freeze: the old price can no longer be paid', async () => {
    const d = await draft('VN', 1, { over: { dateOfBirth: '2020-01-01' } }); // child
    const p = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    await svc.saveAnswer(t.db, d.user, { applicationId: d.appIds[0]!, key: 'dateOfBirth', value: '1990-01-01', expectedVersion: 1 });
    expect((await svc.resumeOrder(t.db, d.user, { orderId: d.orderId })).price).toBeNull();
    expect((await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX })).totals.totalMinor).toBeGreaterThan(p.totalMinor);
    const e = await refused(svc.markPaidFromPaymentEvent(t.db, system, eventFor(d, p)), 'no_price_snapshot');
    expect(e.details.recorded).toBe(true); // the charge is kept for a refund (S2)
    expect((await q(`SELECT paid_at FROM orders WHERE id = $1`, [d.orderId])).rows[0].paid_at).toBeNull();
    // An edit that does not touch the price keeps it.
    const p2 = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    await svc.saveAnswer(t.db, d.user, { applicationId: d.appIds[0]!, key: 'givenNames', value: 'FAKE OTHER', expectedVersion: 2 });
    expect((await svc.resumeOrder(t.db, d.user, { orderId: d.orderId })).price?.priceSnapshotId).toBe(p2.priceSnapshotId);
  });

  it('after payment a price-relevant change alerts an admin', async () => {
    const o = await paidOrder('VN', 1);
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'dateOfBirth' }], message: 'Please check the date of birth.' });
    await svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'dateOfBirth', value: '2020-02-02', expectedVersion: 1 });
    const alerts = (await q(`SELECT payload FROM outbox WHERE order_id = $1 AND topic = 'admin.alert'`, [o.orderId])).rows.map((r) => r.payload);
    expect(alerts).toEqual([expect.objectContaining({ kind: 'price_basis_changed', applicationId: o.appIds[0] })]);
    expect(JSON.stringify(alerts)).not.toContain('2020-02-02');
  });
});

describe('S2: a charge that cannot become the order\'s payment is recorded for a refund', () => {
  it('three different charges for one order in parallel: one payment, two flagged rows, two admin alerts', async () => {
    const d = await draft('VN', 1);
    const p = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    const events = [eventFor(d, p), eventFor(d, p), eventFor(d, p)];
    const res = await Promise.allSettled(events.map((e) => svc.markPaidFromPaymentEvent(t.db, system, e)));
    expect(res.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const lost = res.filter((r) => r.status === 'rejected').map((r) => (r as PromiseRejectedResult).reason as ServiceError);
    expect(lost.map((e) => [e.code, e.details.recorded])).toEqual([['already_paid', true], ['already_paid', true]]);
    const rows = (await q(`SELECT status, unmatched_reason, amount_minor FROM payments WHERE order_id = $1 ORDER BY status`, [d.orderId])).rows;
    expect(rows.map((r) => [r.status, r.unmatched_reason])).toEqual([['succeeded', null], ['unmatched', 'already_paid'], ['unmatched', 'already_paid']]);
    expect((await q(`SELECT count(*)::int AS n FROM outbox WHERE order_id = $1 AND topic = 'payment.unmatched'`, [d.orderId])).rows[0].n).toBe(2);
    // The money page shows them, outside the totals.
    const money = await svc.getOrderMoney(t.db, admin, { orderId: d.orderId });
    expect(money.payments.filter((x) => x.status === 'unmatched')).toHaveLength(2);
    expect(money.totals.totalMinor).toBe(p.totalMinor);
    // Replays: the paid one is "already processed", a flagged one is refused with its code again; nothing is added.
    const outcomes = await Promise.all(events.map((e) => svc.markPaidFromPaymentEvent(t.db, system, e).then((r) => (r.alreadyProcessed ? 'processed' : 'new'), (x: ServiceError) => `${x.code}:${x.details.recorded}`)));
    expect(outcomes.sort()).toEqual(['already_paid:true', 'already_paid:true', 'processed']);
    expect((await q(`SELECT count(*)::int AS n FROM payments WHERE order_id = $1`, [d.orderId])).rows[0].n).toBe(3);
  });

  it('the same gateway reference for two orders in parallel: the loser is a typed payment_mismatch (S11)', async () => {
    const a = await draft('VN', 1), b = await draft('VN', 1);
    const pa = await svc.freezePriceSnapshot(t.db, a.user, { orderId: a.orderId, fx: FIXTURE_FX });
    const pb = await svc.freezePriceSnapshot(t.db, b.user, { orderId: b.orderId, fx: FIXTURE_FX });
    const ref = `stub_${randomUUID()}`;
    const res = await Promise.allSettled([svc.markPaidFromPaymentEvent(t.db, system, eventFor(a, pa, { providerRef: ref })), svc.markPaidFromPaymentEvent(t.db, system, eventFor(b, pb, { providerRef: ref }))]);
    expect(res.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const err = (res.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason;
    expect(err).toBeInstanceOf(ServiceError);
    expect(err.code).toBe('payment_mismatch');
  });
});

describe('S3: freezePriceSnapshot runs the pay gate', () => {
  it('an empty order, an order without consents, and a staff actor are refused', async () => {
    const u = await traveler();
    const o = await svc.createDraftOrder(t.db, u, { countryCode: 'MA', productCode: 'tourist-30', email: 'x@example.test', travelerCount: 1, arrivalDate: '2027-01-20' });
    await refused(svc.freezePriceSnapshot(t.db, u, { orderId: o.orderId, fx: FIXTURE_FX }), 'order_incomplete');
    const noConsent = await draft('VN', 1, { consents: false });
    await refused(svc.freezePriceSnapshot(t.db, noConsent.user, { orderId: noConsent.orderId, fx: FIXTURE_FX }), 'consents_missing');
    await refused(svc.freezePriceSnapshot(t.db, agent, { orderId: noConsent.orderId, fx: FIXTURE_FX }), 'forbidden');
    expect((await q(`SELECT count(*)::int AS n FROM price_snapshots WHERE order_id IN ($1, $2)`, [o.orderId, noConsent.orderId])).rows[0].n).toBe(0);
  });
});

describe('S4: ticks are cleared when an application leaves ready_to_submit', () => {
  it('the reviewer\'s round trip through needs_info: markSubmitted is refused until the steps are ticked again', async () => {
    const o = await paidOrder('VN', 1);
    const f = o.paid.filingIds[0]!;
    await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! });
    await tickAll(f);
    await svc.setGovernmentReference(t.db, agent, { filingId: f, reference: `R-${randomUUID().slice(0, 6)}` });
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'surname' }], message: 'please fix surname' });
    await svc.saveAnswer(t.db, o.user, { applicationId: o.appIds[0]!, key: 'surname', value: 'CHANGED', expectedVersion: 1 });
    await svc.resolveInfo(t.db, o.user, { applicationId: o.appIds[0]! });
    await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! });
    await refused(svc.markSubmitted(t.db, agent, { filingId: f }), 'step_not_ticked');
    const steps = (await svc.getFiling(t.db, agent, { filingId: f })).steps;
    // The government fee was really paid, so the payment step keeps its tick; everything done by hand is undone.
    expect(steps.filter((s) => s.kind === 'payment').every((s) => s.done)).toBe(true);
    expect(steps.filter((s) => s.kind !== 'payment').every((s) => !s.done)).toBe(true);
    expect(await actions(o.orderId)).toContain('filing.steps_reset');
    await tickAll(f);
    expect((await svc.markSubmitted(t.db, agent, { filingId: f })).applicationIds).toEqual(o.appIds);
  });
});

describe('S5: the decision file is a PDF or an image, dated between payment and today', () => {
  it('the reviewer\'s HTML receipt, dates in the future or before payment, and a non-decision document are refused', async () => {
    const o = await paidOrder('VN', 1);
    await submitted(o);
    const appId = o.appIds[0]!;
    await refused(svc.registerDocument(t.db, agent, { orderId: o.orderId, kind: 'govFeeReceipt', mime: 'text/html', content: Buffer.from('<script>alert(1)</script>') }), 'document_type_not_accepted');
    const receipt = await svc.registerDocument(t.db, agent, { orderId: o.orderId, kind: 'govFeeReceipt', mime: 'application/pdf', content: PDF });
    const base = { applicationId: appId, outcome: 'approved' as const, govReference: 'G', decisionDate: '2026-11-29' };
    await refused(svc.recordDecision(t.db, agent, { ...base, documentId: receipt.documentId }), 'decision_incomplete');
    await refused(svc.recordDecision(t.db, agent, { ...base, decisionDate: '1999-01-01', file: { bytes: PDF, mime: 'application/pdf' } }), 'invalid_input');
    await refused(svc.recordDecision(t.db, agent, { ...base, decisionDate: '2026-11-30', file: { bytes: PDF, mime: 'application/pdf' } }), 'invalid_input');
    await refused(svc.recordDecision(t.db, agent, { ...base, file: { bytes: Buffer.from('<html>approved</html>'), mime: 'application/pdf' } }), 'document_type_not_accepted');
    expect(await statusOf(appId)).toBe('submitted');
    // The stored type is what the bytes are, whatever the caller claimed.
    await svc.recordDecision(t.db, agent, { ...base, file: { bytes: PDF, mime: 'image/jpeg' } });
    expect((await svc.getDecisionFileForTraveler(t.db, o.user, { applicationId: appId })).mime).toBe('application/pdf');
  });
});

describe('S6: owners link only to their own uploads; every link re-checks the hash', () => {
  it('a staff receipt and a derived copy are not reachable by the owner; tampered files are refused on every path', async () => {
    const A = await paidOrder('MA', 1);
    const receipt = await svc.registerDocument(t.db, agent, { orderId: A.orderId, kind: 'govFeeReceipt', mime: 'application/pdf', content: PDF });
    const own = (await svc.listOrderDocuments(t.db, A.user, { orderId: A.orderId }));
    expect(own.map((d) => d.documentId)).not.toContain(receipt.documentId);
    await refused(svc.issueDocumentLink(t.db, A.user, { documentId: receipt.documentId }), 'not_found');
    const derived = await svc.registerDocument(t.db, system, { orderId: A.orderId, applicationId: A.appIds[0]!, kind: 'photoConverted', source: 'derived', mime: 'image/jpeg', content: JPEG, derivedFrom: own[0]!.documentId });
    await refused(svc.issueDocumentLink(t.db, A.user, { documentId: derived.documentId }), 'not_found');

    // A traveler upload whose bytes changed on disk: no link, for the owner or for staff.
    const upload = own.find((d) => d.kind === 'photo')!;
    await writeFile(await storedPath(upload.documentId), Buffer.from('changed'));
    await refused(svc.issueDocumentLink(t.db, A.user, { documentId: upload.documentId }), 'file_integrity_failed');
    await refused(svc.issueDocumentLink(t.db, agent, { documentId: upload.documentId }), 'file_integrity_failed');

    // The decision file: the owner uses issueDecisionLink; a tampered file is refused there and for staff.
    const B = await paidOrder('VN', 1);
    await submitted(B);
    const dec = await svc.recordDecision(t.db, agent, { applicationId: B.appIds[0]!, outcome: 'approved', govReference: 'V', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    await refused(svc.issueDocumentLink(t.db, B.user, { documentId: dec.documentId }), 'not_found');
    await writeFile(await storedPath(dec.documentId), Buffer.from('%PDF-1.4 forged'));
    await refused(svc.issueDocumentLink(t.db, agent, { documentId: dec.documentId }), 'file_integrity_failed');
    await refused(svc.issueDecisionLink(t.db, B.user, { decisionId: dec.decisionId }), 'file_integrity_failed');
  });
});

describe('S7: every staff free-text field refuses passport data, in any script or date form', () => {
  it('refund reference and note, government reference, fee payment text, document kind, form reports, outbox errors', async () => {
    const o = await paidOrder('VN', 1, { over: { 'passport.number': 'ZZ5550001' } }); // date of birth 1990-03-15
    const line = { orderId: o.orderId, travelerRef: o.appIds[0]!, line: 'service_fee' as const, amountMinor: 100, reasonCode: 'our_error' as const };
    await refused(svc.recordRefund(t.db, admin, { ...line, providerRef: 'ZZ1234570 born 1990-03-15' }), 'sensitive_data_in_text');
    await refused(svc.recordRefund(t.db, admin, { ...line, providerRef: 'RF ZZ５５５０００１' }), 'sensitive_data_in_text');
    await refused(svc.recordRefund(t.db, admin, { ...line, note: 'born 15 במרץ 1990' }), 'sensitive_data_in_text');
    await refused(svc.recordRefund(t.db, admin, { ...line, note: 'traveler 15-Mar-90' }), 'sensitive_data_in_text');
    await refused(svc.recordRefund(t.db, admin, { ...line, note: 'passport ending 550001' }), 'sensitive_data_in_text');
    await svc.recordRefund(t.db, admin, { ...line, note: 'Refund agreed by phone', providerRef: 'RF-778899' });

    const f = o.paid.filingIds[0]!;
    await refused(svc.setGovernmentReference(t.db, agent, { filingId: f, reference: 'REF ZZ5550001/1990-03-15' }), 'reference_is_passport_number');
    await refused(svc.recordGovFeePayment(t.db, agent, { filingId: f, amountMinor: 100, currency: 'USD', cardLabel: 'Company card', portalRef: 'PAY ZZ5550001' }), 'sensitive_data_in_text');
    await refused(svc.recordGovFeePayment(t.db, agent, { filingId: f, amountMinor: 100, currency: 'USD', cardLabel: 'Company card', note: 'for the one born 15.03.1990' }), 'sensitive_data_in_text');
    await refused(svc.registerDocument(t.db, agent, { orderId: o.orderId, kind: 'document.ZZ5550001 1990-03-15', mime: 'application/pdf', content: PDF }), 'unknown_document_kind');

    await refused(svc.reportFormChanged(t.db, agent, { filingId: f, changeKind: 'other', canFinishByHand: true, description: 'The portal rejected ZZ５５５０００１ today.' }), 'sensitive_data_in_text');
    const { formReportId } = await svc.reportFormChanged(t.db, agent, { filingId: f, changeKind: 'other', canFinishByHand: true, description: 'The portal added a new question.' });
    await refused(svc.resolveFormReport(t.db, admin, { formReportId, note: 'Fixed for AB-1234567' }), 'sensitive_data_in_text');

    // Text written by code (a mail library's error) is blanked where it looks like passport data.
    const [ev] = (await svc.claimOutbox(t.db, system, { limit: 500, topics: ['order.paid'] })).filter((e) => e.orderId === o.orderId);
    await svc.completeOutbox(t.db, system, { id: ev!.id, error: 'mailbox for ZZ5550001 born 15/03/1990 is full' });
    const err = (await q(`SELECT last_error FROM outbox WHERE id = $1`, [ev!.id])).rows[0].last_error as string;
    expect(err).not.toContain('ZZ5550001');
    expect(err).not.toContain('1990');
  });
});

describe('S8: the deletion date follows trip changes and decisions; staff notes go in the purge', () => {
  it('a trip moved after payment moves purge_after; a late decision is kept 30 days', async () => {
    const o = await paidOrder('VN', 1, { arrivalDate: '2026-12-20', exitDate: '2026-12-25' });
    const purge = async (id: string) => (await q(`SELECT purge_after FROM orders WHERE id = $1`, [id])).rows[0].purge_after as Date;
    expect((await purge(o.orderId)).toISOString().slice(0, 10)).toBe('2027-01-25');
    await svc.requestInfo(t.db, agent, { applicationId: o.appIds[0]!, items: [{ type: 'field', key: 'trip.departureDate' }], message: 'Please confirm the date you leave.' });
    await svc.saveTripAnswers(t.db, o.user, { orderId: o.orderId, expectedVersion: await tripVersion(o.orderId), answers: { 'trip.departureDate': '2027-06-20' } });
    expect((await purge(o.orderId)).toISOString().slice(0, 10)).toBe('2027-07-21');

    // Decision recorded long after the trip ended (and after the deletion date): kept 30 days from the decision.
    const late = await paidOrder('VN', 1, { arrivalDate: '2026-12-20', exitDate: '2026-12-21' });
    await submitted(late);
    const decidedAt = il(2027, 2, 10, 10);
    t.setNow(decidedAt);
    try {
      await svc.recordDecision(t.db, agent, { applicationId: late.appIds[0]!, outcome: 'approved', govReference: 'LATE', decisionDate: '2027-02-10', file: { bytes: PDF, mime: 'application/pdf' } });
      expect((await purge(late.orderId)).getTime()).toBeGreaterThanOrEqual(decidedAt.getTime() + 30 * 86_400_000);
      expect((await svc.purgeExpired(t.db, system, { now: il(2027, 2, 11, 3) })).purgedOrderIds).not.toContain(late.orderId);
      await svc.getDecisionFileForTraveler(t.db, late.user, { applicationId: late.appIds[0]! });
    } finally {
      t.setNow(NOW);
    }
  });

  it('refund notes, fee notes, form-report text and override reasons are cleared by the purge', async () => {
    const o = await paidOrder('VN', 1, { arrivalDate: '2026-12-20', exitDate: '2026-12-21', over: { surname: 'QWERTYSURNAME', givenNames: 'ZXCVGIVEN' } });
    await svc.recordRefund(t.db, admin, { orderId: o.orderId, travelerRef: o.appIds[0]!, line: 'service_fee', amountMinor: 100, reasonCode: 'goodwill', note: 'refund for QWERTYSURNAME ZXCVGIVEN' });
    const f = o.paid.filingIds[0]!;
    await svc.reportFormChanged(t.db, agent, { filingId: f, changeKind: 'other', canFinishByHand: true, portalPage: 'Applicant', description: 'QWERTYSURNAME could not be typed in the surname box.' });
    await svc.markReady(t.db, agent, { applicationId: o.appIds[0]! });
    const fee = await svc.getFiling(t.db, agent, { filingId: f });
    for (const s of fee.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(t.db, agent, { filingId: f, amountMinor: 100, currency: 'USD', cardLabel: 'Company card', note: 'paid for QWERTYSURNAME' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(t.db, agent, { filingId: f, stepKey: s.stepKey, messageId: `<test-${randomUUID()}@mailbox.test>` });
    else await svc.tickFilingStep(t.db, agent, { filingId: f, stepKey: s.stepKey });
    }
    await svc.setGovernmentReference(t.db, agent, { filingId: f, reference: `P-${randomUUID().slice(0, 6)}` });
    await svc.markSubmitted(t.db, agent, { filingId: f });
    await svc.recordDecision(t.db, agent, { applicationId: o.appIds[0]!, outcome: 'approved', govReference: 'P', decisionDate: '2026-11-29', file: { bytes: PDF, mime: 'application/pdf' } });
    expect((await svc.purgeExpired(t.db, system, { now: new Date('2030-01-01T00:00:00Z'), limit: 1000 })).purgedOrderIds).toContain(o.orderId);
    const dump = JSON.stringify((await q(`SELECT (SELECT json_agg(r) FROM refunds r WHERE r.order_id = $1) AS refunds,
      (SELECT json_agg(g) FROM gov_fee_payments g WHERE g.filing_id = $2) AS fees, (SELECT json_agg(fr) FROM form_reports fr WHERE fr.filing_id = $2) AS reports`, [o.orderId, f])).rows);
    expect(dump).not.toMatch(/QWERTY|ZXCV/);
    expect(dump).toContain('goodwill'); // the money facts stay
  });
});

describe('S10: the second factor is a real, recent time', () => {
  it('invalid, too old, or in the future is refused; the maximum age is configurable', async () => {
    const at = (ms: number) => ({ ...agent, mfaVerifiedAt: new Date(NOW.getTime() + ms) });
    await refused(svc.listStaff(t.db, { ...agent, mfaVerifiedAt: new Date('x') }), 'mfa_required');
    await refused(svc.listStaff(t.db, { ...agent, mfaVerifiedAt: '2026-11-29T10:00:00Z' as never }), 'mfa_required');
    await refused(svc.listStaff(t.db, at(-13 * 3_600_000)), 'mfa_required');
    await refused(svc.listStaff(t.db, at(+10 * 60_000)), 'mfa_required');
    await svc.listStaff(t.db, at(-11 * 3_600_000));
    expect(svc.DEFAULT_MFA_MAX_AGE_MS).toBe(12 * 3_600_000);
    const saved = t.db.deps.mfaMaxAgeMs;
    t.db.deps.mfaMaxAgeMs = 3_600_000;
    try {
      await refused(svc.listStaff(t.db, at(-2 * 3_600_000)), 'mfa_required');
    } finally {
      t.db.deps.mfaMaxAgeMs = saved;
    }
  });
});

describe('S11: malformed ids and paging values are invalid_input', () => {
  it('the reviewer\'s four calls', async () => {
    const o = await paidOrder('LK', 1);
    await refused(svc.assignToMe(t.db, agent, { orderId: 'x' }), 'invalid_input');
    await refused(svc.listActivity(t.db, agent, { orderId: o.orderId, applicationId: 'x' }), 'invalid_input');
    await refused(svc.issueDocumentLink(t.db, agent, { documentId: 'x' }), 'invalid_input');
    await refused(svc.queryQueue(t.db, agent, { pageSize: NaN }), 'invalid_input');
    await refused(svc.queryQueue(t.db, agent, { page: 1.5 }), 'invalid_input');
    await refused(svc.getMyOrder(t.db, o.user, { orderId: 'not-a-uuid' }), 'invalid_input');
  });
});

describe('nits', () => {
  it('N4: a traveler cannot label a check run as the agent\'s', async () => {
    const d = await draft('VN', 1);
    expect((await svc.runChecks(t.db, d.user, { applicationId: d.appIds[0]!, trigger: 'staff' })).trigger).toBe('traveler_edit');
  });

  it('N5: a document cannot point at another order\'s document or filing', async () => {
    const a = await paidOrder('MA', 1), b = await paidOrder('MA', 1);
    const foreign = (await svc.listOrderDocuments(t.db, agent, { orderId: b.orderId }))[0]!;
    await refused(svc.registerDocument(t.db, agent, { orderId: a.orderId, kind: 'other', mime: 'application/pdf', content: PDF, derivedFrom: foreign.documentId }), 'not_found');
    await refused(svc.registerDocument(t.db, agent, { orderId: a.orderId, kind: 'other', mime: 'application/pdf', content: PDF, filingId: b.paid.filingIds[0]! }), 'not_found');
  });

  it('N6: two filings racing for one government reference: exactly one gets it', async () => {
    const a = await paidOrder('VN', 1), b = await paidOrder('VN', 1);
    const ref = `SAME-${randomUUID().slice(0, 6)}`;
    const res = await Promise.allSettled([a, b].map((o) => svc.setGovernmentReference(t.db, o === a ? agent : agent2, { filingId: o.paid.filingIds[0]!, reference: ref })));
    expect(res.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(((res.find((r) => r.status === 'rejected') as PromiseRejectedResult).reason as ServiceError).code).toBe('reference_duplicate');
  });

  it('N8: an order paid after its last safe filing moment alerts an admin', async () => {
    const d = await draft('VN', 1);
    const p = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    t.setNow(il(2027, 1, 15, 10)); // arrival 2027-01-20: the last safe filing moment has passed
    try {
      await svc.markPaidFromPaymentEvent(t.db, system, eventFor(d, p));
    } finally {
      t.setNow(NOW);
    }
    expect((await q(`SELECT payload->>'kind' AS k FROM outbox WHERE order_id = $1 AND topic = 'admin.alert'`, [d.orderId])).rows.map((r) => r.k)).toEqual(['paid_after_last_safe_filing']);
  });

  it('N10: one file, one key', async () => {
    const store = new LocalDiskFileStore({ dir: t.fileDir, signingKey: randomBytes(32), baseUrl: 'http://x.test', encryption: { currentKeyId: 'n10', keys: { n10: randomBytes(32) } } });
    for (const key of ['orders//x', 'orders/./x', 'orders/x/', './x', 'orders/.hidden'])
      await expect(store.put(key, new Uint8Array([1])), key).rejects.toThrow(/invalid_storage_key/);
  });
});
