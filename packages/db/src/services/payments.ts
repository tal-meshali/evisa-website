/**
 * Money: payment event, refunds (manual record), order money summary.
 */
import { and, eq, isNull, or, sql } from 'drizzle-orm';
import { computeFilingDeadline, isIsoDate, planFilings, type Actor, type FeeKind } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, filings, filingSteps, orderLines, orders, payments, priceSnapshots, refunds } from '../schema';
import { runChecksIn } from './checks';
import {
  configFor, enqueue, inTx, knownSensitive, loadOrder, logActivity, orderApplications, purgeAfter, refuseSensitiveText, requireStaff, requireSystem, tripEnd,
} from './internal';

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
 * In one transaction: records the payment, sets `orders.paid_at` (no application status changes), creates the
 * filings and their step checklists from the config's filing unit, sets the promise, hard and filing deadlines
 * and the deletion date, runs the checks for every traveler, and queues the `order.paid` event.
 * The event's lines must equal the frozen price lines exactly (per traveler and fee type).
 * Refusals: system_required, not_found, invalid_input, no_price_snapshot, payment_mismatch, already_paid
 * (another payment reference already paid this order), order_purged, trip_dates_missing.
 */
export function markPaidFromPaymentEvent(db: Db, actor: Actor, input: PaymentSucceededInput): Promise<{ orderId: string; alreadyProcessed: boolean; filingIds: string[]; filingDeadlineAt: Date | null }> {
  return inTx(db, async (ctx) => {
    requireSystem(actor);
    if (!input.providerRef || !input.id || input.currency !== 'ILS' || !Array.isArray(input.lines)) refuse('invalid_input');
    if (input.type && input.type !== 'payment.succeeded') refuse('invalid_input', { field: 'type' });
    const occurredAt = input.occurredAt ? new Date(input.occurredAt) : null;
    if (occurredAt && Number.isNaN(occurredAt.getTime())) refuse('invalid_input', { field: 'occurredAt' });
    const provider = input.provider ?? 'unknown';
    const order = await loadOrder(ctx, { publicNo: input.orderPublicNo });
    const [seen] = await ctx.tx.select().from(payments).where(or(eq(payments.providerRef, input.providerRef), eq(payments.eventId, input.id)));
    if (seen) {
      if (seen.orderId !== order.id) refuse('payment_mismatch', { reason: 'provider_ref_used_for_another_order' });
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
      if ((l.kind !== 'government_fee' && l.kind !== 'service_fee') || !Number.isInteger(l.amountMinor) || l.amountMinor < 0) refuse('invalid_input', { field: 'lines' });
      const k = `${l.travelerRef}|${l.kind}`;
      paid.set(k, (paid.get(k) ?? 0) + l.amountMinor);
    }
    const expected = new Map(lines.map((l) => [`${l.applicationId}|${l.kind}`, l.amountMinor]));
    const same = [...expected].every(([k, v]) => (paid.get(k) ?? 0) === v) && [...paid].every(([k, v]) => expected.has(k) || v === 0);
    if (!same) refuse('payment_mismatch', { expectedTotalMinor: snap.totalMinor, paidTotalMinor: [...paid.values()].reduce((a, b) => a + b, 0) });

    const config = configFor(ctx, order.countryCode);
    const apps = await orderApplications(ctx, order.id);
    await ctx.tx.insert(payments).values({ orderId: order.id, provider, providerRef: input.providerRef, eventId: input.id, occurredAt, amountMinor: snap.totalMinor, currency: 'ILS', status: 'succeeded', receivedAt: ctx.now });

    const plan = planFilings(config, apps.map((a) => a.id));
    const filingIds: string[] = [];
    for (const f of plan) {
      const [row] = await ctx.tx.insert(filings).values({ orderId: order.id, position: f.position, unit: f.unit, createdAt: ctx.now }).returning();
      filingIds.push(row!.id);
      await ctx.tx.insert(filingSteps).values(f.steps.map((s) => ({ filingId: row!.id, position: s.position, stepKey: s.key, label: s.label, kind: s.kind, byHand: s.byHand })));
      for (const ref of f.travelerRefs) await ctx.tx.update(applications).set({ filingId: row!.id }).where(eq(applications.id, ref));
    }

    const deadline = computeFilingDeadline({ paidAt: ctx.now, timing: config.timing, arrivalDate: order.arrivalDate! });
    const [updated] = await ctx.tx.update(orders).set({
      paidAt: ctx.now, promiseDeadlineAt: deadline.promiseDeadlineAt, hardDeadlineAt: deadline.hardDeadlineAt, filingDeadlineAt: deadline.filingDeadlineAt,
      purgeAfter: purgeAfter({ paidAt: ctx.now, createdAt: order.createdAt, tripEnd: tripEnd(order, config), rejectedAt: [] }),
    }).where(eq(orders.id, order.id)).returning();

    await logActivity(ctx, actor, { action: 'order.paid', orderId: order.id, meta: { provider, totalMinor: snap.totalMinor, governmentFeeMinor: snap.governmentTotalMinor, serviceFeeMinor: snap.serviceTotalMinor, filings: filingIds.length } });
    for (const a of await orderApplications(ctx, order.id)) await runChecksIn(ctx, actor, updated!, a, 'payment');
    await enqueue(ctx, 'order.paid', order.id, { orderId: order.id, publicNo: order.publicNo, priceSnapshotId: snap.id });
    return { orderId: order.id, alreadyProcessed: false, filingIds, filingDeadlineAt: deadline.filingDeadlineAt };
  });
}

export interface OrderMoney {
  orderId: string;
  publicNo: string;
  paidAt: Date | null;
  currency: 'ILS';
  payments: Array<{ id: string; provider: string; providerRef: string; amountMinor: number; receivedAt: Date }>;
  /** One entry per traveler per fee type: charged, refunded so far, and what is left to refund. */
  lines: Array<{
    orderLineId: string; travelerRef: string; position: number; kind: FeeKind; amountMinor: number;
    original: { amountMinor: number; currency: string }; refundedMinor: number; refundableMinor: number;
  }>;
  totals: { governmentFeeMinor: number; serviceFeeMinor: number; totalMinor: number; refundedMinor: number };
  refunds: Array<{ id: string; orderLineId: string; amountMinor: number; reasonCode: string; note: string | null; providerRef: string | null; refundedOn: string | null; recordedBy: string; createdAt: Date }>;
}

/** Money summary of an order for the refund form and the detail page. Staff. Refusals: staff_required, mfa_required, not_found. */
export function getOrderMoney(db: Db, actor: Actor, input: { orderId: string } | { orderNo: string }): Promise<OrderMoney> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const order = await loadOrder(ctx, 'orderNo' in input ? { publicNo: input.orderNo } : { orderId: input.orderId }, false);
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
      payments: pays.map((p) => ({ id: p.id, provider: p.provider, providerRef: p.providerRef, amountMinor: p.amountMinor, receivedAt: p.receivedAt })),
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
      ? eq(orderLines.id, input.orderLineId)
      : and(eq(orderLines.orderId, input.orderId), eq(orderLines.applicationId, input.travelerRef), eq(orderLines.kind, input.line), isNull(priceSnapshots.supersededAt));
    const [found] = await ctx.tx.select({ l: orderLines }).from(orderLines).innerJoin(priceSnapshots, eq(priceSnapshots.id, orderLines.priceSnapshotId)).where(and(cond, isNull(priceSnapshots.supersededAt)));
    if (!found) return refuse('not_found', { what: 'order_line' });
    const line = found.l;
    const order = await loadOrder(ctx, { orderId: line.orderId });
    if (!order.paidAt) refuse('order_not_paid');
    refuseSensitiveText(ctx, input.note, await knownSensitive(ctx, order), 'note');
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
