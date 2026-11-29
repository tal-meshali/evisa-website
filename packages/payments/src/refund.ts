import { createHash } from 'node:crypto';
import { z } from 'zod';
import {
  amountMinorSchema,
  currencySchema,
  feeKindSchema,
  orderPublicNoSchema,
  isSingleLine,
  refundReasonCodeSchema,
  refundRecordedSchema,
  travelerRefSchema,
  type FeeLineLike,
  type RefundRecordedEvent,
} from './types';

/**
 * A refund as the admin records it after making it in the gateway dashboard (launch scope: there is no
 * refund API and no refund webhook). One record can refund any subset of lines, so one traveler in a
 * family, or only the service fee, can be refunded alone.
 */
export const refundLineSchema = z.strictObject({
  kind: feeKindSchema,
  travelerRef: travelerRefSchema,
  amountMinor: amountMinorSchema.refine((n) => n > 0, { error: 'a refund line must be more than zero' }),
});
export type RefundLine = z.infer<typeof refundLineSchema>;

const token = z.string().regex(/^[A-Za-z0-9._:-]{1,120}$/, { error: 'must be 1 to 120 letters, digits, ".", "_", ":" or "-"' });

export const refundRecordSchema = z.strictObject({
  orderPublicNo: orderPublicNoSchema,
  /** The `providerRef` of the payment being refunded. */
  paymentProviderRef: token,
  /** The refund's own reference from the gateway dashboard. Give this, or `idempotencyKey`, or both. */
  refundRef: token.optional(),
  /**
   * A key the form generates once when it is opened (for example a UUID) and sends with every submit, so a
   * double submit is one refund and two real refunds of the same amount are two.
   */
  idempotencyKey: token.optional(),
  currency: currencySchema,
  reasonCode: refundReasonCodeSchema,
  lines: z
    .array(refundLineSchema)
    .min(1)
    .max(200)
    .superRefine((lines, ctx) => {
      const keys = new Set<string>();
      for (const l of lines) {
        const key = `${l.travelerRef}|${l.kind}`;
        if (keys.has(key)) ctx.addIssue({ code: 'custom', message: `duplicate refund line for traveler ${l.travelerRef} ${l.kind}` });
        keys.add(key);
      }
    }),
  /** Staff id of the admin who recorded it. */
  recordedBy: z.string().min(1).max(120),
  recordedAt: z.iso.datetime({ offset: true }),
  /** Internal note. Must not contain passport data. */
  note: z.string().max(500).refine(isSingleLine, { error: 'must be one line of text' }).optional(),
}).refine((r) => r.refundRef !== undefined || r.idempotencyKey !== undefined, {
  error: 'a refund record needs refundRef (from the gateway dashboard) or idempotencyKey (from the form)',
});
export type RefundRecord = z.infer<typeof refundRecordSchema>;

/**
 * Checks a refund against what was charged and what was already refunded, line by line.
 * Returns problems; an empty array means the refund fits.
 */
export function refundProblems(
  refund: Pick<RefundRecord, 'lines'>,
  chargedLines: readonly FeeLineLike[],
  earlierRefundLines: readonly FeeLineLike[] = [],
): string[] {
  const key = (l: FeeLineLike) => `${l.travelerRef}|${l.kind}`;
  const charged = new Map<string, number>();
  for (const l of chargedLines) charged.set(key(l), (charged.get(key(l)) ?? 0) + l.amountMinor);
  const refunded = new Map<string, number>();
  for (const l of earlierRefundLines) refunded.set(key(l), (refunded.get(key(l)) ?? 0) + l.amountMinor);
  const problems: string[] = [];
  for (const l of refund.lines) {
    const paid = charged.get(key(l));
    if (paid === undefined) {
      problems.push(`no ${l.kind} line was charged for traveler ${l.travelerRef}`);
      continue;
    }
    const left = paid - (refunded.get(key(l)) ?? 0);
    if (l.amountMinor > left) {
      problems.push(`refund of ${l.amountMinor} on ${l.kind} for traveler ${l.travelerRef} is more than the ${left} left on that line`);
    }
  }
  return problems;
}

/**
 * The event id of a recorded refund: a SHA-256 over the order, the payment, the refund reference and/or
 * idempotency key, the reason and the sorted lines. The time of recording is not part of it, so a form
 * submitted twice gives one id. Nothing is truncated, so two different refunds never share an id.
 */
export function refundEventId(record: RefundRecord): string {
  const canonical = JSON.stringify([
    record.orderPublicNo,
    record.paymentProviderRef,
    record.refundRef ?? null,
    record.idempotencyKey ?? null,
    record.reasonCode,
    record.lines.map((l) => `${l.travelerRef}|${l.kind}|${l.amountMinor}`).sort(),
  ]);
  return `refund_${createHash('sha256').update(canonical, 'utf8').digest('hex')}`;
}

/** Turns a recorded refund into the `refund.recorded` event the service layer consumes. */
export function refundRecordedEvent(record: RefundRecord): RefundRecordedEvent {
  const parsed = refundRecordSchema.parse(record);
  return refundRecordedSchema.parse({
    type: 'refund.recorded',
    id: refundEventId(parsed),
    providerRef: parsed.paymentProviderRef,
    orderPublicNo: parsed.orderPublicNo,
    currency: 'ILS',
    occurredAt: new Date(parsed.recordedAt).toISOString(),
    lines: parsed.lines,
    reasonCode: parsed.reasonCode,
  });
}
