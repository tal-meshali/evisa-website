import { z } from 'zod';
import {
  amountMinorSchema,
  currencySchema,
  feeKindSchema,
  orderPublicNoSchema,
  refundReasonCodeSchema,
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

export const refundRecordSchema = z.strictObject({
  orderPublicNo: orderPublicNoSchema,
  /** The `providerRef` of the payment being refunded. */
  paymentProviderRef: z.string().min(1).max(120),
  /** The refund's own reference from the gateway dashboard, when it shows one. */
  refundRef: z.string().min(1).max(120).optional(),
  currency: currencySchema,
  reasonCode: refundReasonCodeSchema,
  lines: z
    .array(refundLineSchema)
    .min(1)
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
  note: z.string().max(500).optional(),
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

/** Turns a recorded refund into the `refund.recorded` event the service layer consumes. */
export function refundRecordedEvent(record: RefundRecord): RefundRecordedEvent {
  const parsed = refundRecordSchema.parse(record);
  const lineKey = parsed.lines.map((l) => `${l.travelerRef}:${l.kind}:${l.amountMinor}`).join(',');
  return {
    type: 'refund.recorded',
    id: `refund_${parsed.refundRef ?? `${parsed.paymentProviderRef}_${parsed.recordedAt}_${lineKey}`}`.slice(0, 120),
    providerRef: parsed.paymentProviderRef,
    orderPublicNo: parsed.orderPublicNo,
    currency: 'ILS',
    occurredAt: new Date(parsed.recordedAt).toISOString(),
    lines: parsed.lines,
    reasonCode: parsed.reasonCode,
  };
}
