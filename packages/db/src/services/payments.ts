/**
 * Money: payment event, refunds (manual record), order money summary.
 */
import { and, eq, isNull, or, sql } from 'drizzle-orm';
import { computeFilingDeadline, isIsoDate, modeNeedsPerson, planFilings, stepModes, type Actor, type FeeKind } from '@evisa/core';
import { isUrgentTrack } from '@evisa/countries';
import type { Db } from '../client';
import { isServiceError, refuse, ServiceError, type RefusalCode } from '../errors';
import { applications, filings, filingSteps, orderLines, orders, outbox, payments, priceSnapshots, refunds } from '../schema';
import { runChecksIn, settleAfterChecks } from './checks';
import { applyTransition } from './transition';
import {
  cleanSystemText, configFor, enqueue, inTx, needUuid, knownSensitive, loadOrder, logActivity, orderApplications, purgeAfter, refuseSensitiveText, requireStaff, requireSystem, staffPaidGate, tripEnd,
  type PaidOnlyOption,
} from './internal';
import { automationContext } from './steps';

/** Shaped so a verified `payment.succeeded` event from @evisa/payments can be passed as it is (plus `provider`). */
export interface PaymentSucceededInput {
  type?: 'payment.succeeded';
  /** The event's own id. With `providerRef` it is the idempotency key; both are stored on the payment row. */
  id: string;
  orderPublicNo: string;
  /** Gateway name, e.g. "stub" (`gateway.describe().id`). Default "unknown". */
  provider?: string;
  /** Gateway reference of the charge. */
  providerRef: string;
  currency: 'ILS';
  /** When the gateway says the payment happened. Stored; `paid_at` is our own clock. */
  occurredAt?: string | Date;
  /** As emitted by @evisa/payments. `travelerRef` is the application id from the frozen price lines. */
  lines: Array<{ kind: FeeKind; travelerRef: string; amountMinor: number }>;
}

/**
 * Apply a verified `payment.succeeded` event. System actor only (the webhook handler).
 * Idempotent on `providerRef` and on the event `id` (both persisted, both unique): a repeat of either returns
 * `{ alreadyProcessed: true }` and changes nothing, also after a restart.
 * In one transaction: records the payment, sets `orders.paid_at`, moves every application draft → paid, creates the
 * filings and their step checklists from the config's filing unit, sets the promise, hard and filing deadlines
 * and the deletion date, runs the checks for every traveler, and queues the `order.paid` event.
 * The event's lines must equal the frozen price lines exactly (per traveler and fee type).
 * Refusals: system_required, not_found, invalid_input, no_price_snapshot, payment_mismatch, already_paid
 * (another payment reference already paid this order), order_purged, trip_dates_missing.
 * When the refusal is one where the customer was still charged (all of these except invalid_input), the
 * charge is kept as a `payments` row with status `unmatched` and a `payment.unmatched` event is queued for
 * an admin; the refusal then has `details.recorded = true` and `details.paymentId`. Answer the gateway 200 in
 * that case: a retry cannot change the outcome.
 */
/** Refusals after which the customer has still been charged: the charge is recorded and an admin is told. */
const UNMATCHED: ReadonlySet<RefusalCode> = new Set<RefusalCode>(['already_paid', 'payment_mismatch', 'order_purged', 'no_price_snapshot', 'trip_dates_missing', 'not_found', 'config_version_unavailable']);

function checkEvent(input: PaymentSucceededInput): Date | null {
  if (!input || typeof input.providerRef !== 'string' || !input.providerRef || typeof input.id !== 'string' || !input.id || input.currency !== 'ILS' || !Array.isArray(input.lines)) refuse('invalid_input');
  if (input.providerRef.length > 200 || input.id.length > 200 || typeof input.orderPublicNo !== 'string') refuse('invalid_input');
  if (input.type && input.type !== 'payment.succeeded') refuse('invalid_input', { field: 'type' });
  const occurredAt = input.occurredAt ? new Date(input.occurredAt) : null;
  if (occurredAt && Number.isNaN(occurredAt.getTime())) refuse('invalid_input', { field: 'occurredAt' });
  for (const l of input.lines)
    if (!l || (l.kind !== 'government_fee' && l.kind !== 'service_fee') || !Number.isInteger(l.amountMinor) || l.amountMinor < 0 || typeof l.travelerRef !== 'string') refuse('invalid_input', { field: 'lines' });
  return occurredAt;
}

/**
 * A verified charge that cannot become the order's payment (second charge for a paid order, amounts that do
 * not match the frozen price, a deleted order, no frozen price): keep a `payments` row with status
 * `unmatched` and tell an admin (`payment.unmatched` outbox event), so the money is refunded and not lost.
 * Runs in its own transaction because the refusal rolled the first one back. Idempotent per event.
 */
async function recordUnmatched(db: Db, actor: Actor, input: PaymentSucceededInput, reason: RefusalCode): Promise<string | null> {
  return inTx(db, async (ctx) => {
    const occurredAt = checkEvent(input);
    const amountMinor = input.lines.reduce((a, l) => a + l.amountMinor, 0);
    const [seen] = await ctx.tx.select().from(payments).where(or(eq(payments.providerRef, input.providerRef), eq(payments.eventId, input.id)));
    if (seen) return seen.id;
    const [order] = await ctx.tx.select().from(orders).where(eq(orders.publicNo, input.orderPublicNo));
    if (!order) {
      // No order to attach a payment row to: the alert alone carries the gateway reference.
      const [told] = await ctx.tx.select({ id: outbox.id }).from(outbox).where(and(eq(outbox.topic, 'payment.unmatched'), sql`${outbox.payload}->>'eventId' = ${input.id}`)).limit(1);
      if (!told) await ctx.tx.insert(outbox).values({ topic: 'payment.unmatched', orderId: null, createdAt: ctx.now, payload: { reason: 'order_not_found', provider: cleanSystemText(ctx, input.provider ?? 'unknown', 40), providerRef: input.providerRef, eventId: input.id, amountMinor } });
      return null;
    }
    const [p] = await ctx.tx.insert(payments).values({
      orderId: order.id, provider: cleanSystemText(ctx, input.provider ?? 'unknown', 40) ?? 'unknown', providerRef: input.providerRef, eventId: input.id, occurredAt, amountMinor, currency: 'ILS',
      status: 'unmatched', unmatchedReason: reason, receivedAt: ctx.now,
    }).returning();
    await logActivity(ctx, actor, { action: 'payment.unmatched', orderId: order.id, meta: { paymentId: p!.id, reason, amountMinor } });
    await enqueue(ctx, 'payment.unmatched', order.id, { orderId: order.id, publicNo: order.publicNo, paymentId: p!.id, reason, amountMinor });
    return p!.id;
  });
}

export async function markPaidFromPaymentEvent(db: Db, actor: Actor, input: PaymentSucceededInput): Promise<{ orderId: string; alreadyProcessed: boolean; filingIds: string[]; filingDeadlineAt: Date | null }> {
  requireSystem(actor);
  for (let attempt = 0; ; attempt++) {
    try {
      return await markPaidOnce(db, actor, input);
    } catch (e) {
      if (!isServiceError(e)) throw e;
      // Two deliveries raced on the unique gateway reference: the other one committed, so look again.
      if (e.code === 'conflict' && String(e.details.constraint ?? '').startsWith('payments_') && attempt === 0) continue;
      if (!UNMATCHED.has(e.code) || e.details.recorded !== undefined || e.details.reason === 'provider_ref_used_for_another_order') throw e;
      // If a parallel delivery of the same event recorded it first, that row stands.
      const paymentId = await recordUnmatched(db, actor, input, e.code).catch((x) => (isServiceError(x) && x.code === 'conflict' ? null : Promise.reject(x)));
      throw new ServiceError(e.code, { ...e.details, recorded: true, paymentId });
    }
  }
}

function markPaidOnce(db: Db, actor: Actor, input: PaymentSucceededInput): Promise<{ orderId: string; alreadyProcessed: boolean; filingIds: string[]; filingDeadlineAt: Date | null }> {
  return inTx(db, async (ctx) => {
    const occurredAt = checkEvent(input);
    const provider = cleanSystemText(ctx, input.provider ?? 'unknown', 40) ?? 'unknown';
    const order = await loadOrder(ctx, { publicNo: input.orderPublicNo });
    const [seen] = await ctx.tx.select().from(payments).where(or(eq(payments.providerRef, input.providerRef), eq(payments.eventId, input.id)));
    if (seen) {
      if (seen.orderId !== order.id) refuse('payment_mismatch', { reason: 'provider_ref_used_for_another_order' });
      // A charge already recorded as unmatched stays refused, with the same code, however often it is replayed.
      if (seen.status === 'unmatched') refuse((seen.unmatchedReason ?? 'payment_mismatch') as RefusalCode, { recorded: true, paymentId: seen.id });
      const f = await ctx.tx.select({ id: filings.id }).from(filings).where(eq(filings.orderId, order.id)).orderBy(filings.position);
      return { orderId: order.id, alreadyProcessed: true, filingIds: f.map((x) => x.id), filingDeadlineAt: order.filingDeadlineAt };
    }
    if (order.paidAt) refuse('already_paid');
    if (order.purgedAt) refuse('order_purged');
    if (!order.arrivalDate || !isIsoDate(order.arrivalDate)) refuse('trip_dates_missing');

    const [snap] = await ctx.tx.select().from(priceSnapshots).where(and(eq(priceSnapshots.orderId, order.id), isNull(priceSnapshots.supersededAt)));
    if (!snap) return refuse('no_price_snapshot');
    const lines = await ctx.tx.select().from(orderLines).where(eq(orderLines.priceSnapshotId, snap.id));
    const paid = new Map<string, number>();
    for (const l of input.lines) {
      const k = `${l.travelerRef}|${l.kind}`;
      // One line per traveler and fee type: a split or repeated line is not the frozen price (review N3).
      if (paid.has(k)) refuse('payment_mismatch', { reason: 'duplicate_line' });
      paid.set(k, l.amountMinor);
    }
    const expected = new Map(lines.map((l) => [`${l.applicationId}|${l.kind}`, l.amountMinor]));
    const same = [...expected].every(([k, v]) => (paid.get(k) ?? 0) === v) && [...paid].every(([k, v]) => expected.has(k) || v === 0);
    if (!same) refuse('payment_mismatch', { expectedTotalMinor: snap.totalMinor, paidTotalMinor: [...paid.values()].reduce((a, b) => a + b, 0) });

    // The order is pinned to the config version its price was frozen under. If that version cannot be loaded
    // (a resolver without versions, and the file changed in the minutes since), the current one is pinned.
    const pinned = ctx.deps.countries(order.countryCode, snap.configVersion);
    const config = pinned && pinned.availability === 'offered' && pinned.version === snap.configVersion ? pinned : configFor(ctx, order.countryCode);
    const apps = await orderApplications(ctx, order.id);
    await ctx.tx.insert(payments).values({ orderId: order.id, provider, providerRef: input.providerRef, eventId: input.id, occurredAt, amountMinor: snap.totalMinor, currency: 'ILS', status: 'succeeded', receivedAt: ctx.now });

    const plan = planFilings(config, apps.map((a) => a.id));
    const auto = await automationContext(ctx, order, config);
    const filingIds: string[] = [];
    for (const f of plan) {
      const [row] = await ctx.tx.insert(filings).values({ orderId: order.id, position: f.position, unit: f.unit, createdAt: ctx.now }).returning();
      filingIds.push(row!.id);
      // A person ticks only what the traveler's consent does not cover (Tal 2026-12-03): CAPTCHA, payment, and the
      // steps a person completes another way (reference, the bank's code with the payment).
      const modes = stepModes(f.steps, auto);
      await ctx.tx.insert(filingSteps).values(f.steps.map((s, i) => ({ filingId: row!.id, position: s.position, stepKey: s.key, label: s.label, kind: s.kind, byHand: modeNeedsPerson(modes[i]!) })));
      for (const ref of f.travelerRefs) await ctx.tx.update(applications).set({ filingId: row!.id }).where(eq(applications.id, ref));
    }

    // The product filed is the one the price was frozen for (the urgent-track product when urgent). Our filing
    // promise is the country's own on both tracks (Tal 2026-12-01); urgent orders sort first in the queue.
    const productCode = snap.productCode ?? order.productCode;
    const urgentTrack = isUrgentTrack(config.products.find((p) => p.code === productCode));
    const deadline = computeFilingDeadline({ paidAt: ctx.now, timing: config.timing, arrivalDate: order.arrivalDate! });
    const [updated] = await ctx.tx.update(orders).set({
      productCode,
      paidAt: ctx.now, configVersion: config.version, promiseDeadlineAt: deadline.promiseDeadlineAt, hardDeadlineAt: deadline.hardDeadlineAt, filingDeadlineAt: deadline.filingDeadlineAt,
      purgeAfter: purgeAfter({ paidAt: ctx.now, createdAt: order.createdAt, tripEnd: tripEnd(order, config), rejectedAt: [] }),
    }).where(eq(orders.id, order.id)).returning();

    await logActivity(ctx, actor, { action: 'order.paid', orderId: order.id, meta: { provider, productCode, urgentTrack, totalMinor: snap.totalMinor, governmentFeeMinor: snap.governmentTotalMinor, serviceFeeMinor: snap.serviceTotalMinor, filings: filingIds.length } });
    // Paid: every request leaves draft, the checks run, and a pass sends it straight to filing.
    for (const a of await orderApplications(ctx, order.id)) {
      await applyTransition(ctx, actor, updated!, a, 'markPaid');
      await settleAfterChecks(ctx, updated!, a.id, await runChecksIn(ctx, actor, updated!, a, 'payment'));
    }
    await enqueue(ctx, 'order.paid', order.id, { orderId: order.id, publicNo: order.publicNo, priceSnapshotId: snap.id });
    // Paid when the country's last safe filing moment has already passed: an admin must look at once (review N8).
    if (deadline.hardDeadlineAt.getTime() <= ctx.now.getTime())
      await enqueue(ctx, 'admin.alert', order.id, { kind: 'paid_after_last_safe_filing', orderId: order.id, publicNo: order.publicNo });
    return { orderId: order.id, alreadyProcessed: false, filingIds, filingDeadlineAt: deadline.filingDeadlineAt };
  });
}

export interface OrderMoney {
  orderId: string;
  publicNo: string;
  paidAt: Date | null;
  currency: 'ILS';
  /** `unmatched`: a charge that did not become this order's payment and must be refunded at the gateway. It is not part of `totals`. */
  payments: Array<{ id: string; provider: string; providerRef: string; amountMinor: number; receivedAt: Date; status: 'succeeded' | 'unmatched'; unmatchedReason: string | null }>;
  /** One entry per traveler per fee type: charged, refunded so far, and what is left to refund. */
  lines: Array<{
    orderLineId: string; travelerRef: string; position: number; kind: FeeKind; amountMinor: number;
    original: { amountMinor: number; currency: string }; refundedMinor: number; refundableMinor: number;
  }>;
  totals: { governmentFeeMinor: number; serviceFeeMinor: number; totalMinor: number; refundedMinor: number };
  refunds: Array<{ id: string; orderLineId: string; amountMinor: number; reasonCode: string; note: string | null; providerRef: string | null; refundedOn: string | null; recordedBy: string; createdAt: Date }>;
}

/**
 * Money summary of an order for the refund form and the detail page. Staff. `paidOnly: true` (or the Db default
 * `staffReadsPaidOnly`) answers `not_found` for an unpaid order. Refusals: staff_required, mfa_required, not_found.
 */
export function getOrderMoney(db: Db, actor: Actor, input: ({ orderId: string } | { orderNo: string }) & PaidOnlyOption): Promise<OrderMoney> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const order = await loadOrder(ctx, 'orderNo' in input ? { publicNo: input.orderNo } : { orderId: input.orderId }, false);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    const [snap] = await ctx.tx.select().from(priceSnapshots).where(and(eq(priceSnapshots.orderId, order.id), isNull(priceSnapshots.supersededAt)));
    const lines = snap
      ? await ctx.tx.select({ l: orderLines, position: applications.position }).from(orderLines).innerJoin(applications, eq(applications.id, orderLines.applicationId))
          .where(eq(orderLines.priceSnapshotId, snap.id)).orderBy(applications.position, orderLines.kind)
      : [];
    const refs = await ctx.tx.select().from(refunds).where(eq(refunds.orderId, order.id)).orderBy(refunds.createdAt);
    const pays = await ctx.tx.select().from(payments).where(eq(payments.orderId, order.id));
    const refunded = (id: string) => refs.filter((r) => r.orderLineId === id).reduce((a, r) => a + r.amountMinor, 0);
    return {
      orderId: order.id, publicNo: order.publicNo, paidAt: order.paidAt, currency: 'ILS',
      payments: pays.map((p) => ({ id: p.id, provider: p.provider, providerRef: p.providerRef, amountMinor: p.amountMinor, receivedAt: p.receivedAt, status: p.status, unmatchedReason: p.unmatchedReason })),
      lines: lines.map(({ l, position }) => ({
        orderLineId: l.id, travelerRef: l.applicationId, position, kind: l.kind, amountMinor: l.amountMinor,
        original: { amountMinor: l.originalAmountMinor, currency: l.originalCurrency }, refundedMinor: refunded(l.id), refundableMinor: l.amountMinor - refunded(l.id),
      })),
      totals: { governmentFeeMinor: snap?.governmentTotalMinor ?? 0, serviceFeeMinor: snap?.serviceTotalMinor ?? 0, totalMinor: snap?.totalMinor ?? 0, refundedMinor: refs.reduce((a, r) => a + r.amountMinor, 0) },
      refunds: refs.map((r) => ({ id: r.id, orderLineId: r.orderLineId, amountMinor: r.amountMinor, reasonCode: r.reasonCode, note: r.note, providerRef: r.providerRef, refundedOn: r.refundedOn, recordedBy: r.recordedBy, createdAt: r.createdAt })),
    };
  });
}

/** Same codes as @evisa/payments `REFUND_REASON_CODES`. */
export const REFUND_REASON_CODES = ['cancel_before_filing', 'our_error', 'gov_refusal', 'gov_fee_change', 'duplicate', 'goodwill'] as const;
export type RefundReasonCode = (typeof REFUND_REASON_CODES)[number];

/**
 * Record a refund that was already made in the gateway's dashboard (release 1 has no refund API).
 * Per traveler and per fee line: give `orderLineId`, or `orderId` + `travelerRef` (application id) + `line`.
 * Admin only. The total refunded on a line can never exceed the line.
 * Refusals: admin_required, not_found, order_not_paid, invalid_input, refund_exceeds_line ({ refundableMinor }),
 * sensitive_data_in_text (note).
 */
export function recordRefund(db: Db, actor: Actor, input: (
  { orderLineId: string } | { orderId: string; travelerRef: string; line: FeeKind }
) & { amountMinor: number; reasonCode: RefundReasonCode; note?: string; providerRef?: string; refundedOn?: string }): Promise<{ refundId: string; refundableMinor: number }> {
  return inTx(db, async (ctx) => {
    const admin = await requireStaff(ctx, actor, 'admin');
    if (!Number.isInteger(input.amountMinor) || input.amountMinor <= 0) refuse('invalid_input', { field: 'amountMinor' });
    if (!REFUND_REASON_CODES.includes(input.reasonCode)) refuse('invalid_input', { field: 'reasonCode' });
    if (input.refundedOn && !isIsoDate(input.refundedOn)) refuse('invalid_input', { field: 'refundedOn' });
    const cond = 'orderLineId' in input
      ? eq(orderLines.id, needUuid(input.orderLineId, 'orderLineId'))
      : and(eq(orderLines.orderId, needUuid(input.orderId, 'orderId')), eq(orderLines.applicationId, needUuid(input.travelerRef, 'travelerRef')), eq(orderLines.kind, input.line), isNull(priceSnapshots.supersededAt));
    const [found] = await ctx.tx.select({ l: orderLines }).from(orderLines).innerJoin(priceSnapshots, eq(priceSnapshots.id, orderLines.priceSnapshotId)).where(and(cond, isNull(priceSnapshots.supersededAt)));
    if (!found) return refuse('not_found', { what: 'order_line' });
    const line = found.l;
    const order = await loadOrder(ctx, { orderId: line.orderId });
    if (!order.paidAt) refuse('order_not_paid');
    const known = await knownSensitive(ctx, order);
    if ((input.note ?? '').length > 1000 || (input.providerRef ?? '').length > 200) refuse('invalid_input', { field: 'note' });
    refuseSensitiveText(ctx, input.note, known, 'note');
    refuseSensitiveText(ctx, input.providerRef, known, 'providerRef', { shapes: false });
    const [{ sum } = { sum: 0 }] = await ctx.tx.select({ sum: sql<number>`coalesce(sum(${refunds.amountMinor}), 0)::int` }).from(refunds).where(eq(refunds.orderLineId, line.id));
    const refundable = line.amountMinor - Number(sum);
    if (input.amountMinor > refundable) refuse('refund_exceeds_line', { refundableMinor: refundable });
    const [r] = await ctx.tx.insert(refunds).values({
      orderId: order.id, orderLineId: line.id, amountMinor: input.amountMinor, currency: 'ILS', reasonCode: input.reasonCode,
      note: input.note?.trim() || null, providerRef: input.providerRef?.trim() || null, refundedOn: input.refundedOn ?? null, recordedBy: admin.id, createdAt: ctx.now,
    }).returning();
    await logActivity(ctx, actor, { action: 'refund.recorded', orderId: order.id, applicationId: line.applicationId, meta: { refundId: r!.id, orderLineId: line.id, kind: line.kind, amountMinor: input.amountMinor, reasonCode: input.reasonCode } });
    return { refundId: r!.id, refundableMinor: refundable - input.amountMinor };
  });
}
