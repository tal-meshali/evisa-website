import { z } from 'zod';

/**
 * Wire types for charges and payment events.
 *
 * No card data ever passes through these types: the gateway's own page takes the card (redirect model,
 * PCI self-assessment SAQ A). Every object schema is strict, so a stray `cardNumber` key is refused.
 */

export const CHARGE_CURRENCY = 'ILS' as const;
export const FEE_KINDS = ['government_fee', 'service_fee'] as const;
export type FeeKind = (typeof FEE_KINDS)[number];

export const feeKindSchema = z.enum(FEE_KINDS);
export const currencySchema = z.literal(CHARGE_CURRENCY, { error: 'currency must be ILS' });

/** Integer minor units (agorot). Zero is valid: a free government fee is still a line. */
export const amountMinorSchema = z
  .number({ error: 'amountMinor must be a number' })
  .refine((n) => Number.isSafeInteger(n), { error: 'amountMinor must be an integer number of minor units' })
  .refine((n) => n >= 0, { error: 'amountMinor must not be negative' });

export const orderPublicNoSchema = z.string().regex(/^DV-\d{5,12}$/, { error: 'orderPublicNo must look like DV-12345' });

/** Opaque reference to a traveler on the order (for example an application id). Never a name or a passport number. */
export const travelerRefSchema = z
  .string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/, { error: 'travelerRef must be an opaque id (letters, digits, - and _)' })
  .refine((ref) => !/^[A-Za-z]{0,3}\d{6,9}$/.test(ref), { error: 'travelerRef looks like a passport number: use an opaque id' });

/** One line of printable text: no line breaks or other control characters (they could forge receipt lines). */
export function isSingleLine(value: string): boolean {
  return !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/.test(value);
}
const singleLine = { error: 'must be one line of text with no control characters' };

/** The government fee in the currency the government sets, with the exchange-rate snapshot used. */
export const originalAmountSchema = z.strictObject({
  amountMinor: amountMinorSchema,
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/, { error: 'original.currency must be an ISO 4217 code' })
    .refine((c) => c !== 'ILS', { error: 'original is for a fee set in another currency, not ILS' }),
  fxRate: z
    .string()
    .regex(/^\d{1,9}(\.\d{1,6})?$/, { error: 'fxRate must be a decimal string with at most 6 decimals' })
    .refine((r) => Number(r) > 0, { error: 'fxRate must be more than zero' }),
  fxSource: z.string().min(1).max(120).refine(isSingleLine, singleLine),
  fxDate: z.iso.date(),
});
export type OriginalAmount = z.infer<typeof originalAmountSchema>;

export const chargeLineSchema = z.strictObject({
  kind: feeKindSchema,
  travelerRef: travelerRefSchema,
  amountMinor: amountMinorSchema,
  description: z.string().trim().min(1).max(200).refine(isSingleLine, singleLine),
  original: originalAmountSchema.optional(),
});
export type ChargeLine = z.infer<typeof chargeLineSchema>;

/** The line shape carried on events: what the service layer needs to write `order_lines` and `refunds`. */
export const eventLineSchema = z.strictObject({
  kind: feeKindSchema,
  travelerRef: travelerRefSchema,
  amountMinor: amountMinorSchema,
});
export type EventLine = z.infer<typeof eventLineSchema>;

export interface FeeLineLike {
  kind: FeeKind;
  travelerRef: string;
  amountMinor: number;
}

/**
 * Ground rule 2 as a check: for every traveler there is exactly one government_fee line and exactly one
 * service_fee line. Returns human-readable problems; an empty array means the lines are well formed.
 */
export function feeLineProblems(lines: readonly FeeLineLike[]): string[] {
  const problems: string[] = [];
  if (lines.length === 0) return ['a charge needs at least one government_fee line and one service_fee line'];
  const seen = new Map<string, Record<FeeKind, number>>();
  for (const line of lines) {
    const entry = seen.get(line.travelerRef) ?? { government_fee: 0, service_fee: 0 };
    entry[line.kind] += 1;
    seen.set(line.travelerRef, entry);
  }
  for (const [travelerRef, counts] of seen) {
    for (const kind of FEE_KINDS) {
      if (counts[kind] === 0) {
        problems.push(
          `traveler ${travelerRef} has no ${kind} line: the two fees are always separate lines` +
            (kind === 'government_fee' ? ' (a free government fee is a line with amountMinor 0)' : ''),
        );
      } else if (counts[kind] > 1) {
        problems.push(`traveler ${travelerRef} has ${counts[kind]} ${kind} lines: exactly one is allowed`);
      }
    }
  }
  return problems;
}

function pairedLines<T extends z.ZodType<FeeLineLike>>(line: T) {
  return z
    .array(line)
    .max(200)
    .superRefine((lines, ctx) => {
      for (const message of feeLineProblems(lines)) ctx.addIssue({ code: 'custom', message });
    });
}

const httpUrlSchema = z.url({ protocol: /^https?$/, error: 'must be an http(s) URL' });

export const chargeRequestSchema = z
  .strictObject({
    orderPublicNo: orderPublicNoSchema,
    currency: currencySchema,
    lines: pairedLines(chargeLineSchema),
    payerEmail: z.email(),
    successUrl: httpUrlSchema,
    cancelUrl: httpUrlSchema,
    webhookUrl: httpUrlSchema,
    locale: z.enum(['en', 'he']),
  })
  .superRefine((req, ctx) => {
    const total = req.lines.reduce((sum, l) => sum + l.amountMinor, 0);
    if (req.lines.length > 0 && total <= 0) {
      ctx.addIssue({ code: 'custom', path: ['lines'], message: 'the charge total is zero: there is nothing to charge' });
    }
    if (!Number.isSafeInteger(total)) {
      ctx.addIssue({ code: 'custom', path: ['lines'], message: 'the charge total is too large' });
    }
  });
export type ChargeRequest = z.infer<typeof chargeRequestSchema>;

export const PAYMENT_FAILURE_REASONS = ['declined', 'cancelled_by_payer', 'expired', 'error'] as const;
export type PaymentFailureReason = (typeof PAYMENT_FAILURE_REASONS)[number];

export const REFUND_REASON_CODES = [
  'cancel_before_filing',
  'our_error',
  'gov_refusal',
  'gov_fee_change',
  'duplicate',
  'goodwill',
] as const;
export type RefundReasonCode = (typeof REFUND_REASON_CODES)[number];
export const refundReasonCodeSchema = z.enum(REFUND_REASON_CODES);

const eventBase = {
  /** Unique per event. Use together with `providerRef` as the idempotency key in the service layer. */
  id: z.string().min(1).max(120),
  providerRef: z.string().min(1).max(120),
  orderPublicNo: orderPublicNoSchema,
  currency: currencySchema,
  occurredAt: z.iso.datetime(),
};

export const paymentSucceededSchema = z.strictObject({
  type: z.literal('payment.succeeded'),
  ...eventBase,
  lines: pairedLines(eventLineSchema),
});
export const paymentFailedSchema = z.strictObject({
  type: z.literal('payment.failed'),
  ...eventBase,
  lines: pairedLines(eventLineSchema),
  reason: z.enum(PAYMENT_FAILURE_REASONS),
});
/** Refund lines are the amounts refunded. A refund may touch a single line, so pairing is not required. */
export const refundRecordedSchema = z.strictObject({
  type: z.literal('refund.recorded'),
  ...eventBase,
  lines: z
    .array(eventLineSchema.extend({ amountMinor: amountMinorSchema.refine((n) => n > 0, { error: 'a refund line must be more than zero' }) }))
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
  reasonCode: refundReasonCodeSchema,
});

export const paymentEventSchema = z.discriminatedUnion('type', [
  paymentSucceededSchema,
  paymentFailedSchema,
  refundRecordedSchema,
]);
export type PaymentSucceededEvent = z.infer<typeof paymentSucceededSchema>;
export type PaymentFailedEvent = z.infer<typeof paymentFailedSchema>;
export type RefundRecordedEvent = z.infer<typeof refundRecordedSchema>;
export type PaymentEvent = z.infer<typeof paymentEventSchema>;

export class ChargeValidationError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`Invalid charge: ${problems.join('; ')}`);
    this.name = 'ChargeValidationError';
    this.problems = problems;
  }
}

function problemsOf(error: z.ZodError): string[] {
  return error.issues.map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message));
}

/** Parses and validates a charge request. Throws `ChargeValidationError` listing every problem. */
export function parseChargeRequest(input: unknown): ChargeRequest {
  const result = chargeRequestSchema.safeParse(input);
  if (!result.success) throw new ChargeValidationError(problemsOf(result.error));
  return result.data;
}

/** Parses a payment event. Throws `ChargeValidationError` listing every problem. */
export function parsePaymentEvent(input: unknown): PaymentEvent {
  const result = paymentEventSchema.safeParse(input);
  if (!result.success) throw new ChargeValidationError(problemsOf(result.error));
  return result.data;
}

export function totalMinor(lines: readonly { amountMinor: number }[]): number {
  return lines.reduce((sum, l) => sum + l.amountMinor, 0);
}
