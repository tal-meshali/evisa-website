/**
 * Pricing platform (docs/squads/pricing): versioned rules, admin-only save with step-up, the active rule in
 * quotes, the urgent choice, and frozen prices that never change.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { promiseDeadline, quoteOrder as coreQuote, zonedTimeToUtc, type Actor, type PriceModifier } from '@evisa/core';
import { FIXTURE_FX, fixtureAnswers, fixturePerson } from '@evisa/core/fixtures';
import * as svc from './index';
import { ServiceError, type RefusalCode } from './errors';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
let agent: Actor, admin: Actor;
const system: Actor = { kind: 'system', id: 'test' };
const NOW = zonedTimeToUtc(2026, 11, 29, 10, 0, 'Asia/Jerusalem');
const q = (text: string, params: unknown[] = []) => t.db.pool.query(text, params);
const oq = (text: string, params: unknown[] = []) => t.owner.query(text, params);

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
  admin = await t.staffActor('admin', 'Rina');
  t.setNow(NOW);
  for (const c of ['MA', 'LK', 'VN']) await svc.setCountryState(t.db, admin, { countryCode: c, state: 'live' });
});
afterAll(async () => { await t.drop(); });

let n = 0;
/** A VN draft (per-traveler fees, government child price under 12): adult lead plus the given dates of birth. */
async function draft(dobs: string[] = []) {
  const { userId } = await svc.ensureUser(t.db, system, { email: `pricing${++n}@example.test` });
  const user: Actor = { kind: 'traveler', id: userId };
  const order = await svc.createDraftOrder(t.db, user, {
    countryCode: 'VN', productCode: 'evisa-90', email: `payer${n}@example.test`, travelerCount: 1 + dobs.length, arrivalDate: '2027-01-20', exitDate: '2027-01-30',
  });
  for (const [i, a] of order.applications.entries()) {
    const over: Record<string, string> = i === 0 ? {} : { dateOfBirth: dobs[i - 1]! };
    await svc.saveAnswers(t.db, user, { applicationId: a.applicationId, expectedVersion: 0, answers: fixtureAnswers(++n, over) });
  }
  await svc.saveTripAnswers(t.db, user, { orderId: order.orderId, expectedVersion: order.tripAnswersVersion, answers: { 'contact.phone': '+972501234567' } });
  await svc.recordConsents(t.db, user, { orderId: order.orderId, consents: [{ key: 'detailsTrue', version: 1 }, { key: 'privateService', version: 2 }] });
  return { user, orderId: order.orderId, publicNo: order.publicNo, appIds: order.applications.map((a) => a.applicationId) };
}
async function pay(d: Awaited<ReturnType<typeof draft>>) {
  const price = await svc.freezePriceSnapshot(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
  await svc.markPaidFromPaymentEvent(t.db, system, {
    type: 'payment.succeeded', id: `evt_${randomUUID()}`, provider: 'stub', providerRef: `stub_${randomUUID()}`, orderPublicNo: d.publicNo, currency: 'ILS',
    occurredAt: NOW.toISOString(), lines: price.lines.map((l) => ({ kind: l.kind, travelerRef: l.travelerRef, amountMinor: l.amountMinor })),
  } as Parameters<typeof svc.markPaidFromPaymentEvent>[2]);
  return price;
}

const URGENT_CHILD: PriceModifier[] = [
  { kind: 'urgent', adjust: { mode: 'flat', amountMinor: 5000 } },
  { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -50 } },
  { kind: 'group_size', minTravelers: 3, adjust: { mode: 'flat', amountMinor: -1000 } },
];

describe('rules: fallback, admin-only save with step-up, versions', () => {
  it('without a saved rule the config fee is the rule, still a placeholder', async () => {
    const [vn] = await svc.getServicePricing(t.db, system, { countryCodes: ['VN', 'XX'] });
    expect(vn).toMatchObject({ countryCode: 'VN', urgentOffered: false, rule: { baseMinor: 12900, per: 'traveler', modifiers: [], source: 'config', placeholder: true, version: null } });
    const detail = await svc.getPricingDetail(t.db, agent, { countryCode: 'VN' });
    expect(detail).toMatchObject({ currentVersion: 0, history: [] });
  });

  it('agents can read but not save; the traveler cannot read the history', async () => {
    await refused(svc.saveServiceRule(t.db, agent, { countryCode: 'VN', expectedVersion: 0, baseMinor: 1, per: 'traveler', modifiers: [] }), 'admin_required');
    await refused(svc.getPricingDetail(t.db, { kind: 'traveler', id: randomUUID() }, { countryCode: 'VN' }), 'staff_required');
    await refused(svc.listPricing(t.db, system, { countryCodes: ['VN'] }), 'staff_required');
  });

  it('saving needs a fresh second factor (step-up), as the Live/Draft switch', async () => {
    const stale = { ...admin, mfaVerifiedAt: new Date(NOW.getTime() - svc.PRICING_STEP_UP_MAX_AGE_MS - 1000) } as Actor;
    const e = await refused(svc.saveServiceRule(t.db, stale, { countryCode: 'VN', expectedVersion: 0, baseMinor: 15000, per: 'traveler', modifiers: [] }), 'mfa_required');
    expect(e.details).toMatchObject({ reason: 'step_up' });
    expect((await q(`SELECT count(*)::int AS n FROM service_price_rules`)).rows[0].n).toBe(0);
  });

  it('refuses an invalid rule with the validator issues', async () => {
    const e = await refused(svc.saveServiceRule(t.db, admin, { countryCode: 'VN', expectedVersion: 0, baseMinor: 1000, per: 'traveler',
      modifiers: [{ kind: 'minor', underAge: 12, adjust: { mode: 'flat', amountMinor: -2000 } }] }), 'invalid_input');
    expect((e.details.issues as Array<{ code: string }>).map((i) => i.code)).toEqual(['negative_total']);
    await refused(svc.saveServiceRule(t.db, admin, { countryCode: 'VN', expectedVersion: 0, baseMinor: 10.5, per: 'traveler', modifiers: [] }), 'invalid_input');
    await refused(svc.saveServiceRule(t.db, admin, { countryCode: 'ZZ', expectedVersion: 0, baseMinor: 100, per: 'traveler', modifiers: [] }), 'country_not_offered');
  });

  it('each save is a new version with who and when; old versions are kept; activity_log records it', async () => {
    const v1 = await svc.saveServiceRule(t.db, admin, { countryCode: 'VN', expectedVersion: 0, baseMinor: 20000, per: 'traveler', modifiers: URGENT_CHILD, note: 'Launch price' });
    expect(v1).toMatchObject({ version: 1, rule: { source: 'admin', placeholder: false, baseMinor: 20000 } });
    // Saving against a stale version refuses.
    const c = await refused(svc.saveServiceRule(t.db, admin, { countryCode: 'VN', expectedVersion: 0, baseMinor: 1, per: 'traveler', modifiers: [] }), 'version_conflict');
    expect(c.details).toEqual({ currentVersion: 1 });
    const detail = await svc.getPricingDetail(t.db, agent, { countryCode: 'VN' });
    expect(detail.currentVersion).toBe(1);
    expect(detail.urgentOffered).toBe(true);
    expect(detail.history).toHaveLength(1);
    expect(detail.history[0]).toMatchObject({ version: 1, note: 'Launch price', createdBy: { staffId: admin.id, displayName: 'Rina' } });
    expect(detail.history[0]!.createdAt.getTime()).toBe(NOW.getTime());
    const log = (await q(`SELECT actor_id, action, fields, meta FROM activity_log WHERE action = 'pricing.rule_saved'`)).rows;
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ actor_id: admin.id, fields: ['baseMinor', 'modifiers'], meta: { countryCode: 'VN', version: 1, previousVersion: 0, baseMinor: 20000, modifiers: ['urgent', 'minor', 'group_size'] } });
    const list = await svc.listPricing(t.db, agent, { countryCodes: ['VN', 'MA'] });
    expect(list.map((l) => [l.countryCode, l.rule.source, l.rule.version])).toEqual([['VN', 'admin', 1], ['MA', 'config', null]]);
  });

  it('the rule table is insert-only and its versions consecutive', async () => {
    await expect(q(`UPDATE service_price_rules SET base_minor = 1`)).rejects.toThrow(/permission denied|refused/);
    await expect(q(`DELETE FROM service_price_rules`)).rejects.toThrow(/permission denied|refused/);
    await expect(oq(`UPDATE service_price_rules SET base_minor = 1`)).rejects.toThrow();
    await expect(oq(`INSERT INTO service_price_rules (country_code, version, base_minor, per, created_by) VALUES ('VN', 5, 1, 'traveler', $1)`, [admin.id])).rejects.toThrow(/consecutive/);
  });
});

describe('quotes use the active rule; the urgent choice', () => {
  it('urgent + child: urgent files on the government urgent track (its product, its fee, its age bands) plus our urgent modifier', async () => {
    const d = await draft(['2019-05-05']); // 7 on arrival
    const surcharge = URGENT_CHILD[0];
    expect(await svc.getOrderPricingChoices(t.db, d.user, { orderId: d.orderId })).toEqual({ urgent: false, urgentOffered: true, standardProductCode: 'evisa-90', urgentProductCode: 'evisa-90-urgent', surcharge });
    expect(await svc.setOrderUrgent(t.db, d.user, { orderId: d.orderId, urgent: true })).toEqual({ urgent: true, productCode: 'evisa-90-urgent' });
    expect(await svc.getOrderPricingChoices(t.db, d.user, { orderId: d.orderId })).toMatchObject({ urgent: true, urgentOffered: true });
    // The order now files the urgent-track product (the back office and the assist sheet read this).
    expect((await svc.resumeOrder(t.db, d.user, { orderId: d.orderId })).productCode).toBe('evisa-90-urgent');
    const quote = await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    expect(quote.productCode).toBe('evisa-90-urgent');
    expect(quote.government.track).toBe('urgent');
    const [lead, kid] = d.appIds;
    const svcLine = (ref: string) => quote.lines.find((l) => l.travelerRef === ref && l.kind === 'service_fee')!;
    expect(svcLine(lead!).amountMinor).toBe(20000 + 5000);
    expect(svcLine(kid!).amountMinor).toBe(20000 - 10000 + 5000);
    expect(svcLine(kid!).components!.map((c) => [c.code, c.amountMinor])).toEqual([['base', 20000], ['minor', -10000], ['urgent', 5000]]);
    // Same numbers as the pure calculator on the urgent product: the urgent government fee and its child band.
    const pure = coreQuote(fixturePerson, { productCode: 'evisa-90-urgent', arrivalDate: '2027-01-20', fx: FIXTURE_FX, travelers: [
      { ref: lead!, nationality: 'ISR', dateOfBirth: '1990-03-15' }, { ref: kid!, nationality: 'ISR', dateOfBirth: '2019-05-05' }] });
    expect(quote.lines.filter((l) => l.kind === 'government_fee')).toEqual(pure.lines.filter((l) => l.kind === 'government_fee'));
    expect(quote.lines.find((l) => l.travelerRef === kid && l.kind === 'government_fee')).toMatchObject({ child: true, ageBand: { underAge: 12 }, original: { amountMinor: 3000, currency: 'USD' } });
    expect(quote.totals.governmentFeeMinor).toBe(22200 + 11100);
    expect(quote.serviceRule).toMatchObject({ source: 'admin', version: 1, urgentApplied: true });
    expect(quote.servicePlaceholder).toBe(false);
    const log = (await q(`SELECT fields, meta FROM activity_log WHERE action = 'order.urgent_set' AND order_id = $1`, [d.orderId])).rows;
    expect(log).toEqual([{ fields: ['urgent'], meta: { urgent: true, productCode: 'evisa-90-urgent' } }]);
    // Back to standard: the standard product and its fee (old single child price) again.
    expect(await svc.setOrderUrgent(t.db, d.user, { orderId: d.orderId, urgent: false })).toEqual({ urgent: false, productCode: 'evisa-90' });
    const std = await svc.quoteOrder(t.db, d.user, { orderId: d.orderId, fx: FIXTURE_FX });
    expect(std.totals.governmentFeeMinor).toBe(9250 + 3700);
    expect(std.serviceRule.urgentApplied).toBe(false);
  });

  it('changing the trip keeps the urgent choice; naming the urgent product on create is choosing urgent', async () => {
    const d = await draft();
    await svc.setOrderUrgent(t.db, d.user, { orderId: d.orderId, urgent: true });
    const after = await svc.updateTrip(t.db, d.user, { orderId: d.orderId, productCode: 'evisa-90', arrivalDate: '2027-01-21' });
    expect(after.productCode).toBe('evisa-90-urgent');
    const { userId } = await svc.ensureUser(t.db, system, { email: `direct${++n}@example.test` });
    const user: Actor = { kind: 'traveler', id: userId };
    const o = await svc.createDraftOrder(t.db, user, { countryCode: 'VN', productCode: 'evisa-90-urgent', email: `p${n}@example.test`, travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
    expect(await svc.getOrderPricingChoices(t.db, user, { orderId: o.orderId })).toMatchObject({ urgent: true });
  });

  it('urgent cannot be chosen where the rule offers none, nor by someone else, nor after payment', async () => {
    const { userId } = await svc.ensureUser(t.db, system, { email: `ma${++n}@example.test` });
    const user: Actor = { kind: 'traveler', id: userId };
    const ma = await svc.createDraftOrder(t.db, user, { countryCode: 'MA', productCode: 'tourist-30', email: `p${n}@example.test`, travelerCount: 1, arrivalDate: '2027-01-20', exitDate: '2027-01-30' });
    const e = await refused(svc.setOrderUrgent(t.db, user, { orderId: ma.orderId, urgent: true }), 'invalid_input');
    expect(e.details).toEqual({ field: 'urgent', reason: 'not_offered' });
    const d = await draft();
    await refused(svc.setOrderUrgent(t.db, user, { orderId: d.orderId, urgent: true }), 'not_found');
    await pay(d);
    await refused(svc.setOrderUrgent(t.db, d.user, { orderId: d.orderId, urgent: true }), 'order_paid');
    await expect(q(`INSERT INTO order_price_options (order_id, urgent) VALUES ($1, true)`, [d.orderId])).rejects.toThrow(/paid order/);
  });
});

describe('frozen prices never change', () => {
  it('a new rule changes unpaid quotes only; a paid price and its lines keep the old version', async () => {
    const d = await draft(['2019-05-05', '1985-01-01']); // three travelers: group discount applies
    await svc.setOrderUrgent(t.db, d.user, { orderId: d.orderId, urgent: true });
    const paid = await pay(d);
    expect(paid.serviceRule).toEqual({ source: 'admin', ruleId: expect.any(String), version: 1, placeholder: false, urgent: true });
    expect(paid.government).toEqual({ productCode: 'evisa-90-urgent', track: 'urgent' });
    // Government child band frozen on the line: the 7-year-old pays the urgent track's under-12 fee.
    const kidGov = paid.lines.find((l) => l.travelerRef === d.appIds[1] && l.kind === 'government_fee')!;
    expect(kidGov).toMatchObject({ ageBand: { underAge: 12 }, original: { amountMinor: 3000, currency: 'USD' } });
    expect(paid.lines.find((l) => l.travelerRef === d.appIds[0] && l.kind === 'government_fee')!.ageBand).toBeUndefined();
    expect(paid.serviceTotalMinor).toBe((20000 - 1000 + 5000) * 2 + (20000 - 10000 - 1000 + 5000));
    const kidLine = paid.lines.find((l) => l.travelerRef === d.appIds[1] && l.kind === 'service_fee')!;
    expect(kidLine.components.map((c) => c.code)).toEqual(['base', 'minor', 'group_size', 'urgent']);
    expect(paid.lines.filter((l) => l.kind === 'government_fee').every((l) => l.components.length === 0)).toBe(true);

    const unpaid = await draft();
    const frozenUnpaid = await svc.freezePriceSnapshot(t.db, unpaid.user, { orderId: unpaid.orderId, fx: FIXTURE_FX });

    await svc.saveServiceRule(t.db, admin, { countryCode: 'VN', expectedVersion: 1, baseMinor: 30000, per: 'traveler', modifiers: [] });

    const after = (await svc.resumeOrder(t.db, d.user, { orderId: d.orderId })).price!;
    expect(after).toEqual(paid);
    const money = await svc.getOrderMoney(t.db, admin, { orderId: d.orderId });
    expect(money).toBeTruthy();
    // The unpaid frozen price stays as it was until it is priced again; a new quote uses version 2.
    expect((await svc.resumeOrder(t.db, unpaid.user, { orderId: unpaid.orderId })).price).toEqual(frozenUnpaid);
    const fresh = await svc.quoteOrder(t.db, unpaid.user, { orderId: unpaid.orderId, fx: FIXTURE_FX });
    expect(fresh.totals.serviceFeeMinor).toBe(30000);
    expect(fresh.serviceRule.version).toBe(2);
    // The paid order stays on the urgent track; version 2 has no urgent modifier, so no surcharge is reported.
    expect(await svc.getOrderPricingChoices(t.db, d.user, { orderId: d.orderId })).toMatchObject({ urgent: true, urgentOffered: true, surcharge: null });
  });

  it('the database refuses any change to a frozen price or its lines, even by the owner', async () => {
    const d = await draft();
    const price = await pay(d);
    await expect(oq(`UPDATE price_snapshots SET service_total_minor = 1, total_minor = government_total_minor + 1 WHERE id = $1`, [price.priceSnapshotId])).rejects.toThrow(/frozen price/);
    await expect(oq(`UPDATE price_snapshots SET service_rule_version = 99 WHERE id = $1`, [price.priceSnapshotId])).rejects.toThrow(/frozen price/);
    await expect(oq(`UPDATE order_lines SET amount_minor = 1 WHERE price_snapshot_id = $1`, [price.priceSnapshotId])).rejects.toThrow();
    await expect(oq(`UPDATE order_lines SET components = '[]' WHERE price_snapshot_id = $1`, [price.priceSnapshotId])).rejects.toThrow();
    await expect(oq(`UPDATE price_snapshots SET product_code = 'evisa-90-urgent', urgent = true WHERE id = $1`, [price.priceSnapshotId])).rejects.toThrow(/frozen price/);
    await expect(oq(`UPDATE order_lines SET age_band_under = 12 WHERE price_snapshot_id = $1 AND kind = 'government_fee'`, [price.priceSnapshotId])).rejects.toThrow();
    // Superseding (an unpaid order priced again) is the one change allowed, once.
    const u = await draft();
    const first = await svc.freezePriceSnapshot(t.db, u.user, { orderId: u.orderId, fx: FIXTURE_FX });
    await svc.freezePriceSnapshot(t.db, u.user, { orderId: u.orderId, fx: FIXTURE_FX });
    await expect(oq(`UPDATE price_snapshots SET superseded_at = now() WHERE id = $1`, [first.priceSnapshotId])).rejects.toThrow(/frozen price/);
  });

  it('a government fee line can never carry service sub-lines', async () => {
    const d = await draft();
    const price = await pay(d);
    const gov = price.lines.find((l) => l.kind === 'government_fee')!;
    await expect(oq(`INSERT INTO order_lines (order_id, price_snapshot_id, application_id, kind, amount_minor, currency, original_amount_minor, original_currency, components)
      VALUES ($1, $2, $3, 'government_fee', 0, 'ILS', 0, 'ILS', '[{"code":"urgent","amountMinor":1}]')`, [d.orderId, price.priceSnapshotId, gov.travelerRef])).rejects.toThrow(/components_service_only|unique/);
    // A government child band only ever explains a government line.
    await expect(oq(`INSERT INTO order_lines (order_id, price_snapshot_id, application_id, kind, amount_minor, currency, original_amount_minor, original_currency, age_band_under)
      VALUES ($1, $2, $3, 'service_fee', 0, 'ILS', 0, 'ILS', 12)`, [d.orderId, price.priceSnapshotId, gov.travelerRef])).rejects.toThrow(/age_band_government_only|unique/);
    await expect(oq(`INSERT INTO price_snapshots (order_id, config_version, currency, government_total_minor, service_total_minor, total_minor, service_rule_source)
      VALUES ($1, 1, 'ILS', 0, 0, 0, 'admin')`, [d.orderId])).rejects.toThrow(/rule_check/);
  });
});

describe('urgent track in the back office: filing promise and queue order', () => {
  it('an urgent order keeps the country filing promise, gets a badge flag, and sorts first', async () => {
    const std = await draft();
    const urg = await draft();
    await svc.setOrderUrgent(t.db, urg.user, { orderId: urg.orderId, urgent: true });
    await pay(std);
    await pay(urg);
    const orderOf = async (id: string) => (await q(`SELECT product_code, promise_deadline_at, filing_deadline_at FROM orders WHERE id = $1`, [id])).rows[0];
    const s1 = await orderOf(std.orderId);
    const u1 = await orderOf(urg.orderId);
    expect(u1.product_code).toBe('evisa-90-urgent');
    // Paid at the same instant: both tracks get the country's own promise (no separate urgent promise, Tal 2026-12-01).
    expect(new Date(u1.promise_deadline_at).getTime()).toBe(new Date(s1.promise_deadline_at).getTime());
    expect(new Date(u1.promise_deadline_at).getTime()).toBe(promiseDeadline(NOW, fixturePerson.timing.filingPromiseHours).getTime());
    // Urgent sorts first among open orders, even when the standard order's filing deadline is earlier.
    await oq(`UPDATE orders SET filing_deadline_at = $2 WHERE id = $1`, [std.orderId, new Date(NOW.getTime() + 3_600_000)]);
    await oq(`UPDATE orders SET filing_deadline_at = $2 WHERE id = $1`, [urg.orderId, new Date(NOW.getTime() + 7_200_000)]);
    const queue = await svc.queryQueue(t.db, agent, { country: 'VN', pageSize: 100 });
    const ours = queue.rows.filter((r) => r.orderId === std.orderId || r.orderId === urg.orderId);
    expect(ours.map((r) => [r.orderId, r.urgentTrack])).toEqual([[urg.orderId, true], [std.orderId, false]]);
    // The government's stated time of the filed product rides along (null where none is stated).
    expect(ours.map((r) => r.governmentProcessing?.amount ?? null)).toEqual([24, null]);
    const ov = await svc.getOrderOverview(t.db, agent, { orderNo: urg.publicNo } as Parameters<typeof svc.getOrderOverview>[2]);
    expect(ov).toMatchObject({ productCode: 'evisa-90-urgent', urgentTrack: true, governmentProcessing: { amount: 24, unit: 'workingHours' } });
  });
});
