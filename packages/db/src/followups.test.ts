/**
 * Follow-ups requested by the apps: sign-in schema rights and expiry purge (site N15), file extensions (site N11),
 * shared rate limits and attempt counters, back office gaps (refusal reason, discard, filing lookup, open-order
 * count, staff admin events) and paid-only staff reads (back office review S3).
 * Runs as the application role, like every db test.
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { zonedTimeToUtc, type Actor } from '@evisa/core';
import { FIXTURE_FX, fixtureAnswers } from '@evisa/core/fixtures';
import { createDb } from './client';
import { ServiceError, type RefusalCode } from './errors';
import * as svc from './index';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let agent: Actor, agent2: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const il = (y: number, m: number, d: number, h: number, mi = 0) => zonedTimeToUtc(y, m, d, h, mi, 'Asia/Jerusalem');
const NOW = il(2026, 11, 29, 10);
const q = (text: string, params: unknown[] = []) => t.db.pool.query(text, params);
const oq = (text: string, params: unknown[] = []) => t.owner.query(text, params);
const PDF = Buffer.concat([Buffer.from('%PDF-1.4 fake government decision\n'), randomBytes(512)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), randomBytes(512)]);
const HEIC = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypheic', 'latin1'), randomBytes(512)]);
const WEBP = Buffer.concat([Buffer.from('RIFF', 'latin1'), Buffer.from([0x10, 0, 0, 0]), Buffer.from('WEBPVP8 ', 'latin1'), randomBytes(512)]);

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
  t.setNow(NOW);
  for (const c of ['MA', 'LK', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });

let n = 500;
async function draft(country = 'MA', count = 1) {
  const { userId } = await svc.ensureUser(t.db, system, { email: `fu${++n}@example.test` });
  const user: Actor = { kind: 'traveler', id: userId };
  const product = { MA: 'tourist-30', LK: 'eta-30', VN: 'evisa-90' }[country]!;
  const order = await svc.createDraftOrder(t.db, user, { countryCode: country, productCode: product, email: `payer${n}@example.test`, travelerCount: count, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
  for (const a of order.applications) {
    await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n) });
    if (country === 'MA') for (const kind of ['passportPage', 'photo']) await svc.registerDocument(t.db, user, { applicationId: a.applicationId, kind, mime: 'image/jpeg', content: JPEG });
  }
  await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  return { user, orderId: order.orderId, publicNo: order.publicNo, appIds: order.applications.map((a) => a.applicationId) };
}
async function paidOrder(country = 'MA', count = 1) {
  const d = await draft(country, count);
  const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
  const paid = await svc.markPaidFromPaymentEvent(t.db, system, {
    id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: d.publicNo, currency: 'ILS',
    lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
  });
  return { ...d, paid };
}
async function submittedOrder(country = 'MA', count = 1) {
  const o = await paidOrder(country, count);
  for (const id of o.appIds) await svc.markReady(t.db, agent, { applicationId: id });
  for (const filingId of o.paid.filingIds) {
    const f = await svc.getFiling(t.db, agent, { filingId });
    for (const s of f.steps) {
    if (s.done || s.mode === 'guide' || s.mode === 'consent' || s.mode === 'reference' || s.mode === 'withPayment') continue;
    if (s.kind === 'payment') await svc.recordGovFeePayment(t.db, agent, { filingId, amountMinor: f.feeDue.original[0]?.amountMinor ?? 0, currency: f.feeDue.original[0]?.currency ?? 'USD', cardLabel: 'Company card ending 0000' });
    else if (s.mode === 'mailbox') await svc.completeMailboxStep(t.db, agent, { filingId, stepKey: s.stepKey, messageId: `<test-${randomUUID()}@mailbox.test>` });
    else await svc.tickFilingStep(t.db, agent, { filingId, stepKey: s.stepKey });
    }
    await svc.setGovernmentReference(t.db, agent, { filingId, reference: `REF-${randomUUID().slice(0, 8)}` });
    await svc.markSubmitted(t.db, agent, { filingId });
  }
  return o;
}
const accessRows = async (orderId: string): Promise<number> => (await q(`SELECT count(*)::int AS n FROM access_log WHERE order_id = $1`, [orderId])).rows[0].n;

// ------------------------------------------------------------------------------------------------ N15

describe('sign-in schemas: rights for later tables and the expiry purge (site N15)', () => {
  it('a table the owner adds later to site_auth or bo_auth is usable by the application role', async () => {
    await oq(`CREATE TABLE site_auth.later_table (id serial PRIMARY KEY, v text)`);
    await oq(`CREATE TABLE bo_auth.later_table (id serial PRIMARY KEY, v text)`);
    for (const s of ['site_auth', 'bo_auth']) {
      await q(`INSERT INTO ${s}.later_table (v) VALUES ('x')`);
      expect((await q(`SELECT count(*)::int AS n FROM ${s}.later_table`)).rows[0].n).toBe(1);
      await q(`UPDATE ${s}.later_table SET v = 'y'`);
      await q(`DELETE FROM ${s}.later_table`);
    }
  });

  it('deletes expired sessions and verification values of both apps and keeps the live ones', async () => {
    const past = new Date(NOW.getTime() - 60_000), future = new Date(NOW.getTime() + 3_600_000);
    const siteUser = `u_${randomUUID()}`;
    await q(`INSERT INTO site_auth."user" (id, name, email) VALUES ($1, 'Fake', $2)`, [siteUser, `${siteUser}@example.test`]);
    for (const [id, exp] of [['s_old', past], ['s_new', future]] as const) await q(`INSERT INTO site_auth."session" (id, "expiresAt", token, "userId") VALUES ($1, $2, $3, $4)`, [id, exp, `tok_${id}`, siteUser]);
    for (const [id, exp] of [['v_old', past], ['v_new', future]] as const) await q(`INSERT INTO site_auth."verification" (id, identifier, value, "expiresAt") VALUES ($1, 'code:x', 'hashed', $2)`, [id, exp]);
    const { rows: [bo] } = await q(`INSERT INTO bo_auth."user" (name, email, "emailVerified") VALUES ('Fake', $1, true) RETURNING id`, [`bo${randomUUID().slice(0, 6)}@staff.test`]);
    for (const [tok, exp] of [['b_old', past], ['b_new', future]] as const) await q(`INSERT INTO bo_auth."session" ("expiresAt", token, "updatedAt", "userId") VALUES ($1, $2, now(), $3)`, [exp, tok, bo.id]);
    await q(`INSERT INTO bo_auth."verification" (identifier, value, "expiresAt") VALUES ('reset-password:a', 'x', $1), ('reset-password:b', 'y', $2)`, [past, future]);
    await q(`INSERT INTO bo_auth."rateLimit" (key, count, "lastRequest") VALUES ('pw:old', 5, $1), ('pw:new', 1, $2)`, [NOW.getTime() - 2 * 86_400_000, NOW.getTime()]);
    await svc.hitRateLimit(t.db, 'purge:old', 1, 60);

    await refused(svc.purgeExpiredAuth(t.db, agent), 'admin_required');
    await refused(svc.purgeExpiredAuth(t.db, { kind: 'traveler', id: randomUUID() }), 'system_required');
    t.setNow(new Date(NOW.getTime() + 120_000)); // the rate-limit window (60 s) has ended
    try {
      const r = await svc.purgeExpiredAuth(t.db, system);
      expect(r).toEqual({ siteSessions: 1, siteVerifications: 1, staffSessions: 1, staffVerifications: 1, staffRateLimits: 1, rateLimits: 1 });
    } finally {
      t.setNow(NOW);
    }
    expect((await q(`SELECT id FROM site_auth."session" ORDER BY id`)).rows.map((r) => r.id)).toEqual(['s_new']);
    expect((await q(`SELECT id FROM site_auth."verification" ORDER BY id`)).rows.map((r) => r.id)).toEqual(['v_new']);
    expect((await q(`SELECT token FROM bo_auth."session"`)).rows.map((r) => r.token)).toEqual(['b_new']);
    expect((await q(`SELECT identifier FROM bo_auth."verification"`)).rows.map((r) => r.identifier)).toEqual(['reset-password:b']);
    expect((await q(`SELECT key FROM bo_auth."rateLimit"`)).rows.map((r) => r.key)).toEqual(['pw:new']);
    const log = (await q(`SELECT meta FROM activity_log WHERE action = 'auth.purged'`)).rows;
    expect(log).toHaveLength(1);
    expect(log[0].meta.siteSessions).toBe(1);
  });

  it('purgeExpired({ includeAuth: true }) runs the same purge in its transaction; without it nothing changes', async () => {
    const id = `s_${randomUUID()}`;
    const { rows: [u] } = await q(`SELECT id FROM site_auth."user" LIMIT 1`);
    await q(`INSERT INTO site_auth."session" (id, "expiresAt", token, "userId") VALUES ($1, $2, $1, $3)`, [id, new Date(NOW.getTime() - 1000), u.id]);
    const plain = await svc.purgeExpired(t.db, system, {});
    expect(plain.auth).toBeUndefined();
    expect((await q(`SELECT count(*)::int AS n FROM site_auth."session" WHERE id = $1`, [id])).rows[0].n).toBe(1);
    const r = await svc.purgeExpired(t.db, admin, { includeAuth: true });
    expect(r.auth?.siteSessions).toBe(1);
    expect((await q(`SELECT count(*)::int AS n FROM site_auth."session" WHERE id = $1`, [id])).rows[0].n).toBe(0);
  });
});

// ------------------------------------------------------------------------------------------------ N11

describe('file extensions (site N11)', () => {
  it('maps every accepted type to its extension', () => {
    expect(['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp', 'text/plain', ''].map(svc.fileExtensionFor))
      .toEqual(['pdf', 'jpg', 'png', 'heic', 'heic', 'webp', 'bin', 'bin']);
  });

  it('stores HEIC and WebP files with their real extension, and they open through a link', async () => {
    const o = await paidOrder();
    for (const [bytes, ext, mime] of [[HEIC, 'heic', 'image/heic'], [WEBP, 'webp', 'image/webp'], [PDF, 'pdf', 'application/pdf']] as const) {
      const { documentId } = await svc.registerDocument(t.db, agent, { orderId: o.orderId, kind: 'other', mime: 'application/octet-stream', content: bytes });
      const { rows: [d] } = await q(`SELECT storage_key, mime FROM documents WHERE id = $1`, [documentId]);
      expect(d.storage_key).toBe(`orders/${o.orderId}/${documentId}.${ext}`);
      expect(d.mime).toBe(mime);
      // Sealed at rest (decision B): header "EVF1" + key id "test1" + IV + tag = 38 bytes more than the upload.
      expect((await stat(join(t.fileDir, d.storage_key))).size).toBe(bytes.length + 38);
      const link = await svc.issueDocumentLink(t.db, agent, { documentId });
      const served = await t.fileStore.readSigned(new URL(link.url).searchParams.get('token')!);
      expect(served.ok && Buffer.from(served.bytes).equals(bytes)).toBe(true);
    }
  });
});

// ------------------------------------------------------------------------------------------------ rate limits

describe('shared rate limits and attempt counters', () => {
  it('hitRateLimit allows `limit` hits per window, counts refused hits, and starts a new window after it ends', async () => {
    const key = `site:code-email:${randomUUID()}@example.test`;
    const r = [];
    for (let i = 0; i < 4; i++) r.push(await svc.hitRateLimit(t.db, key, 3, 60));
    expect(r.map((x) => x.allowed)).toEqual([true, true, true, false]);
    expect(r.map((x) => x.remaining)).toEqual([2, 1, 0, 0]);
    expect(r[3]!.count).toBe(4);
    expect(r[3]!.resetAt.getTime()).toBe(NOW.getTime() + 60_000);
    t.setNow(new Date(NOW.getTime() + 60_000));
    try {
      expect(await svc.hitRateLimit(t.db, key, 3, 60)).toMatchObject({ allowed: true, count: 1 });
    } finally {
      t.setNow(NOW);
    }
  });

  it('hitRateLimit is exact under concurrency (40 parallel hits, limit 10)', async () => {
    const key = `site:ip:${randomUUID()}`;
    const r = await Promise.all(Array.from({ length: 40 }, () => svc.hitRateLimit(t.db, key, 10, 3600)));
    expect(r.filter((x) => x.allowed)).toHaveLength(10);
    expect(Math.max(...r.map((x) => x.count))).toBe(40);
  });

  it('stores only a keyed hash, never the key', async () => {
    const email = `secret-${randomUUID()}@example.test`;
    await svc.hitRateLimit(t.db, `site:code-email:${email}`, 5, 60);
    const { rows } = await oq(`SELECT key_hash FROM rate_limits`);
    expect(rows.every((r) => /^[0-9a-f]{64}$/.test(r.key_hash))).toBe(true);
    expect(JSON.stringify(rows)).not.toContain('@');
  });

  it('refuses bad input with invalid_input and no value in the details', async () => {
    expect((await refused(svc.hitRateLimit(t.db, '', 1, 60), 'invalid_input')).details).toEqual({ field: 'key' });
    await refused(svc.hitRateLimit(t.db, 'k', 0, 60), 'invalid_input');
    await refused(svc.hitRateLimit(t.db, 'k', 1, 1.5), 'invalid_input');
    await refused(svc.reserveAttempt(t.db, 'k', { max: 0, windowSeconds: 60 }), 'invalid_input');
  });

  it('reserveAttempt reserves exactly `max` under concurrency, counts nothing while locked, and clearRateLimit resets', async () => {
    const key = `bo:pw:${randomUUID()}`;
    const r = await Promise.all(Array.from({ length: 30 }, () => svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 })));
    expect(r.filter((x) => x.allowed)).toHaveLength(5);
    const locked = await svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 });
    expect(locked).toMatchObject({ allowed: false, count: 5, remaining: 0 });
    expect(locked.resetAt.getTime()).toBe(NOW.getTime() + 900_000);
    await svc.clearRateLimit(t.db, key);
    expect(await svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 })).toMatchObject({ allowed: true, count: 1, remaining: 4 });
    // After the window the lock is gone even without a clear.
    for (let i = 0; i < 4; i++) await svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 });
    expect((await svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 })).allowed).toBe(false);
    t.setNow(new Date(NOW.getTime() + 900_000));
    try {
      expect(await svc.reserveAttempt(t.db, key, { max: 5, windowSeconds: 900 })).toMatchObject({ allowed: true, count: 1 });
    } finally {
      t.setNow(NOW);
    }
  });
});

// ------------------------------------------------------------------------------------------------ back office

describe('back office gaps (back office ASSUMPTIONS section 4)', () => {
  it('recordDecision stores an optional refusal reason, shown on the detail read and never in the outbox', async () => {
    const o = await submittedOrder();
    const appId = o.appIds[0]!;
    const file = { bytes: PDF, mime: 'application/pdf' };
    await refused(svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'approved', govReference: 'R-1', decisionDate: '2026-11-29', file, reason: 'Not a refusal' }), 'invalid_input');
    await refused(svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'rejected', govReference: 'R-1', decisionDate: '2026-11-29', file, reason: 'x'.repeat(1001) }), 'invalid_input');
    const e = await refused(svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'rejected', govReference: 'R-1', decisionDate: '2026-11-29', file, reason: 'Passport ZZ1234567 expired' }), 'sensitive_data_in_text');
    expect(JSON.stringify(e.details)).not.toContain('ZZ1234567');
    const reason = 'Return ticket not shown on the portal';
    const d = await svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'rejected', govReference: 'R-1', decisionDate: '2026-11-29', file, reason });
    expect(d.status).toBe('rejected');
    const detail = await svc.getApplicationDetail(t.db, agent, { applicationId: appId });
    expect(detail.decision?.reason).toBe(reason);
    const { rows: ob } = await q(`SELECT payload FROM outbox WHERE order_id = $1`, [o.orderId]);
    expect(JSON.stringify(ob)).not.toContain('Return ticket');
    const { rows: act } = await q(`SELECT fields, meta FROM activity_log WHERE action = 'decision.recorded' AND application_id = $1`, [appId]);
    expect(act[0].fields).toEqual(['reason']);
    expect(JSON.stringify(act)).not.toContain('Return ticket');

    // Written once: the application role can neither rewrite nor delete it, only clear it (the purge).
    await expect(q(`UPDATE decision_reasons SET reason = 'other' WHERE decision_id = $1`, [d.decisionId])).rejects.toThrow();
    await expect(q(`DELETE FROM decision_reasons WHERE decision_id = $1`, [d.decisionId])).rejects.toThrow();
    // An approval without a reason stores no row.
    const o2 = await submittedOrder();
    const d2 = await svc.recordDecision(t.db, agent, { applicationId: o2.appIds[0]!, outcome: 'approved', govReference: 'R-2', decisionDate: '2026-11-29', file });
    expect((await svc.getApplicationDetail(t.db, agent, { applicationId: o2.appIds[0]! })).decision?.reason).toBeNull();
    expect((await q(`SELECT count(*)::int AS n FROM decision_reasons WHERE decision_id = $1`, [d2.decisionId])).rows[0].n).toBe(0);

    // The retention purge clears the text and keeps the row.
    await oq(`UPDATE orders SET purge_after = $2 WHERE id = $1`, [o.orderId, new Date(NOW.getTime() - 1000)]);
    const p = await svc.purgeExpired(t.db, system, {});
    expect(p.purgedOrderIds).toContain(o.orderId);
    const { rows: after } = await q(`SELECT reason FROM decision_reasons WHERE decision_id = $1`, [d.decisionId]);
    expect(after).toEqual([{ reason: null }]);
  });

  it('discardDecisionDocument deletes an unused decision file; refuses a used one, someone else\'s, or another kind', async () => {
    const o = await submittedOrder();
    const appId = o.appIds[0]!;
    const up = await svc.registerDocument(t.db, agent, { applicationId: appId, kind: 'decision', source: 'government', mime: 'application/pdf', content: PDF });
    const { rows: [before] } = await q(`SELECT storage_key FROM documents WHERE id = $1`, [up.documentId]);
    await refused(svc.discardDecisionDocument(t.db, agent2, { documentId: up.documentId }), 'forbidden');
    const other = await svc.registerDocument(t.db, agent, { applicationId: appId, kind: 'other', mime: 'application/pdf', content: PDF });
    await refused(svc.discardDecisionDocument(t.db, agent, { documentId: other.documentId }), 'not_found');
    await refused(svc.discardDecisionDocument(t.db, agent, { documentId: randomUUID() }), 'not_found');

    expect(await svc.discardDecisionDocument(t.db, agent, { documentId: up.documentId })).toEqual({ documentId: up.documentId, discarded: true });
    const { rows: [after] } = await q(`SELECT storage_key, deleted_at FROM documents WHERE id = $1`, [up.documentId]);
    expect(after.storage_key).toBeNull();
    expect(after.deleted_at).not.toBeNull();
    await expect(stat(join(t.fileDir, before.storage_key))).rejects.toThrow();
    await refused(svc.discardDecisionDocument(t.db, agent, { documentId: up.documentId }), 'file_deleted');
    expect((await q(`SELECT count(*)::int AS n FROM activity_log WHERE action = 'document.discarded' AND order_id = $1`, [o.orderId])).rows[0].n).toBe(1);
    // A discarded file cannot become the decision.
    await refused(svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'approved', govReference: 'R-3', decisionDate: '2026-11-29', documentId: up.documentId }), 'file_deleted');

    // The file of a recorded decision is in use, even for an admin.
    const used = await svc.registerDocument(t.db, agent, { applicationId: appId, kind: 'decision', source: 'government', mime: 'application/pdf', content: PDF });
    await svc.recordDecision(t.db, agent, { applicationId: appId, outcome: 'approved', govReference: 'R-3', decisionDate: '2026-11-29', documentId: used.documentId });
    await refused(svc.discardDecisionDocument(t.db, admin, { documentId: used.documentId }), 'document_in_use');
    // An admin may discard another agent's unused upload.
    const o2 = await submittedOrder();
    const up2 = await svc.registerDocument(t.db, agent2, { applicationId: o2.appIds[0]!, kind: 'decision', source: 'government', mime: 'application/pdf', content: PDF });
    expect((await svc.discardDecisionDocument(t.db, admin, { documentId: up2.documentId })).discarded).toBe(true);
  });

  it('getFilingOrder finds the order of a filing and writes no access row', async () => {
    const o = await paidOrder('VN', 2);
    const before = await accessRows(o.orderId);
    const r = await svc.getFilingOrder(t.db, agent, { filingId: o.paid.filingIds[1]! });
    expect(r).toMatchObject({ filingId: o.paid.filingIds[1], orderId: o.orderId, orderNo: o.publicNo, countryCode: 'VN', unit: 'person', position: 1, submittedAt: null });
    expect(await accessRows(o.orderId)).toBe(before);
    await refused(svc.getFilingOrder(t.db, agent, { filingId: randomUUID() }), 'not_found');
    await refused(svc.getFilingOrder(t.db, agent, { filingId: 'nope' }), 'invalid_input');
    await refused(svc.getFilingOrder(t.db, { kind: 'traveler', id: randomUUID() }, { filingId: o.paid.filingIds[0]! }), 'staff_required');
  });

  it('countOpenOrders gives the same count setCountryState returns, before the switch', async () => {
    await paidOrder('LK');
    await draft('LK'); // unpaid: not counted
    const before = await svc.countOpenOrders(t.db, agent, { countryCode: 'lk' });
    expect(before.countryCode).toBe('LK');
    expect(before.openOrders).toBeGreaterThanOrEqual(1);
    const r = await svc.setCountryState(t.db, admin, { countryCode: 'LK', state: 'live' });
    expect(r.openOrders).toBe(before.openOrders);
    await refused(svc.countOpenOrders(t.db, agent, { countryCode: 'LKA' }), 'invalid_input');
  });

  it('recordStaffAdminEvent writes staff.<event> with ids and roles only', async () => {
    const target = await t.staffActor('agent', 'Target');
    const inv = await svc.recordStaffAdminEvent(t.db, { kind: 'system', id: 'backoffice-cli' }, { event: 'invited', staffId: target.id });
    expect(inv.action).toBe('staff.invited');
    await svc.recordStaffAdminEvent(t.db, admin, { event: 'role_changed', staffId: target.id, fromRole: 'agent', toRole: 'admin' });
    await svc.recordStaffAdminEvent(t.db, admin, { event: 'disabled', staffId: target.id });
    await svc.recordStaffAdminEvent(t.db, admin, { event: 'mfa_reset', staffId: target.id });
    const { rows } = await q(`SELECT action, actor_kind, fields, meta FROM activity_log WHERE meta->>'staffId' = $1 ORDER BY seq`, [target.id]);
    expect(rows.map((r) => r.action)).toEqual(['staff.invited', 'staff.role_changed', 'staff.disabled', 'staff.mfa_reset']);
    expect(rows[1]).toMatchObject({ actor_kind: 'staff', fields: ['role'], meta: { staffId: target.id, fromRole: 'agent', toRole: 'admin' } });
    expect(JSON.stringify(rows)).not.toContain('@');

    await refused(svc.recordStaffAdminEvent(t.db, agent, { event: 'invited', staffId: target.id }), 'admin_required');
    await refused(svc.recordStaffAdminEvent(t.db, { kind: 'traveler', id: randomUUID() }, { event: 'invited', staffId: target.id }), 'system_required');
    await refused(svc.recordStaffAdminEvent(t.db, admin, { event: 'role_changed', staffId: target.id, fromRole: 'agent' }), 'invalid_input');
    await refused(svc.recordStaffAdminEvent(t.db, admin, { event: 'promoted' as never, staffId: target.id }), 'invalid_input');
    await refused(svc.recordStaffAdminEvent(t.db, admin, { event: 'enabled', staffId: randomUUID() }), 'not_found');
  });
});

// ------------------------------------------------------------------------------------------------ S3

describe('paid-only staff reads (back office review S3)', () => {
  it('paidOnly: true answers not_found for an unpaid order and writes no access row; current callers are unchanged', async () => {
    const d = await draft('MA');
    const appId = d.appIds[0]!;
    const docs = await svc.listOrderDocuments(t.db, agent, { orderId: d.orderId });
    const before = await accessRows(d.orderId);
    await refused(svc.getApplicationDetail(t.db, agent, { applicationId: appId, paidOnly: true }), 'not_found');
    await refused(svc.getOrderOverview(t.db, agent, { orderNo: d.publicNo, paidOnly: true }), 'not_found');
    await refused(svc.issueDocumentLink(t.db, agent, { documentId: docs[0]!.documentId, paidOnly: true }), 'not_found');
    await refused(svc.listOrderDocuments(t.db, agent, { orderId: d.orderId, paidOnly: true }), 'not_found');
    await refused(svc.listDocuments(t.db, agent, { applicationId: appId, paidOnly: true }), 'not_found');
    await refused(svc.listActivity(t.db, agent, { orderId: d.orderId, paidOnly: true }), 'not_found');
    await refused(svc.getOrderMoney(t.db, agent, { orderId: d.orderId, paidOnly: true }), 'not_found');
    await refused(svc.registerDocument(t.db, agent, { orderId: d.orderId, kind: 'decision', mime: 'application/pdf', content: PDF, paidOnly: true }), 'not_found');
    expect(await accessRows(d.orderId)).toBe(before);
    // Without the option the behaviour is as before.
    expect((await svc.getApplicationDetail(t.db, agent, { applicationId: appId })).applicationId).toBe(appId);
    expect(await accessRows(d.orderId)).toBe(before + 1);
    // The traveler is not affected by the option.
    expect((await svc.listDocuments(t.db, d.user, { applicationId: appId, paidOnly: true })).length).toBeGreaterThan(0);
    // A paid order reads normally with the option.
    const p = await paidOrder('MA');
    expect((await svc.getApplicationDetail(t.db, agent, { applicationId: p.appIds[0]!, paidOnly: true })).order.paidAt).not.toBeNull();
    expect((await svc.getFiling(t.db, agent, { filingId: p.paid.filingIds[0]!, paidOnly: true })).filingId).toBe(p.paid.filingIds[0]);
  });

  it('createDb({ staffReadsPaidOnly: true }) makes it the default; paidOnly: false opts out per call', async () => {
    const strict = createDb({ ...t.db.deps, connectionString: t.connectionString, max: 2, staffReadsPaidOnly: true });
    try {
      const d = await draft('MA');
      const before = await accessRows(d.orderId);
      await refused(svc.getApplicationDetail(strict, agent, { applicationId: d.appIds[0]! }), 'not_found');
      await refused(svc.getOrderOverview(strict, agent, { orderId: d.orderId }), 'not_found');
      expect(await accessRows(d.orderId)).toBe(before);
      expect((await svc.getOrderOverview(strict, agent, { orderId: d.orderId, paidOnly: false })).orderId).toBe(d.orderId);
      const p = await paidOrder('MA');
      expect((await svc.getOrderOverview(strict, agent, { orderId: p.orderId })).paidAt).not.toBeNull();
    } finally {
      await strict.close();
    }
  });
});
