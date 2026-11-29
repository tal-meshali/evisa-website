import { z } from 'zod';

/**
 * Email payloads. None of them has a passport field: no names, no passport numbers, no dates of birth,
 * no nationality, no document files. Travelers are referred to by number ("Traveler 2").
 * Every schema is strict, so a key that is not listed here is refused.
 */

/** Same shape as `POLICY.brand` in `@evisa/core`. The apps pass it in. */
export interface EmailBrand {
  name: string;
  legalName: string;
  companyNumber: string;
  address: string;
  supportEmail: string;
  domain?: string;
  placeholder?: boolean;
}

export const emailBrandSchema = z.object({
  name: z.string().min(1),
  legalName: z.string().min(1),
  companyNumber: z.string().min(1),
  address: z.string().min(1),
  supportEmail: z.string().min(1),
  domain: z.string().optional(),
  placeholder: z.boolean().optional(),
});

const orderPublicNo = z.string().regex(/^DV-\d{5,}$/);
const link = z.url({ protocol: /^https?$/ });
const shortText = z.string().trim().min(1).max(80);
const isoDate = z.iso.date();
const amountMinor = z.number().refine((n) => Number.isSafeInteger(n) && n >= 0, { error: 'amountMinor must be a non-negative integer' });
const travelerNo = z.number().int().min(1).max(99);

const feeLine = z.strictObject({
  travelerNo,
  amountMinor,
  /** The official fee in the government's own currency, shown as a sub-line. */
  original: z
    .strictObject({
      amountMinor,
      currency: z.string().regex(/^[A-Z]{3}$/),
      fxRate: z.string().regex(/^\d+(\.\d+)?$/),
      fxDate: isoDate,
    })
    .optional(),
});

function oneLinePerTraveler(lines: { travelerNo: number }[], ctx: z.RefinementCtx, what: string) {
  const seen = new Set<number>();
  for (const l of lines) {
    if (seen.has(l.travelerNo)) ctx.addIssue({ code: 'custom', message: `more than one ${what} line for traveler ${l.travelerNo}` });
    seen.add(l.travelerNo);
  }
}

export const paymentReceivedSchema = z
  .strictObject({
    orderPublicNo,
    /** For example "Sri Lanka". */
    destinationName: shortText,
    currency: z.literal('ILS'),
    /** One line per traveler. A free government fee is a line with amountMinor 0, never a missing line. */
    governmentFeeLines: z.array(feeLine).min(1).superRefine((l, ctx) => oneLinePerTraveler(l, ctx, 'government fee')),
    serviceFeeLines: z.array(feeLine.omit({ original: true })).min(1).superRefine((l, ctx) => oneLinePerTraveler(l, ctx, 'service fee')),
    /** Calendar date of payment, Asia/Jerusalem. */
    paidOn: isoDate,
    /** Link to the order in My trips (sign-in required). */
    orderUrl: link,
    /** The date we aim to file by, when the app has one. */
    fileByDate: isoDate.optional(),
  })
  .superRefine((p, ctx) => {
    const gov = p.governmentFeeLines.map((l) => l.travelerNo).sort().join(',');
    const svc = p.serviceFeeLines.map((l) => l.travelerNo).sort().join(',');
    if (gov !== svc) ctx.addIssue({ code: 'custom', message: 'every traveler needs one government fee line and one service fee line' });
  });

export const actionNeededSchema = z.strictObject({
  orderPublicNo,
  destinationName: shortText,
  /** What to fix, as form field labels only. No values and no free text from the agent. */
  items: z
    .array(
      z.strictObject({
        travelerNo: travelerNo.optional(),
        fieldLabel: shortText.regex(/^[^:=<>\n]*$/, { error: 'fieldLabel must be a label only, with no value' }).regex(/^(?!.*\d{3})/, {
          error: 'fieldLabel must be a label only, with no value',
        }),
      }),
    )
    .min(1)
    .max(40),
  /** Link to the fix screen (sign-in required). */
  fixUrl: link,
  respondByDate: isoDate.optional(),
});

export const filedSchema = z.strictObject({
  orderPublicNo,
  destinationName: shortText,
  /** Calendar date the agent submitted on the government portal. */
  filedOn: isoDate,
  /** The government's own reference numbers. Allowed in email. One per filing. */
  governmentReferences: z.array(z.string().trim().min(1).max(60).regex(/^[A-Za-z0-9 ./_-]+$/)).max(20).default([]),
  travelerCount: z.number().int().min(1).max(99),
  orderUrl: link,
});

/** Deliberately tiny: a sign-in link and nothing about the outcome or the document. */
export const decisionReadySchema = z.strictObject({
  orderPublicNo,
  destinationName: shortText,
  signInUrl: link,
});

export const signInCodeSchema = z.strictObject({
  code: z.string().regex(/^\d{4,6}$/),
  expiresInMinutes: z.number().int().min(1).max(120),
});

export const resumeLinkSchema = z.strictObject({
  resumeUrl: link,
  destinationName: shortText.optional(),
  expiresInHours: z.number().int().min(1).max(24 * 30).optional(),
});

export const emailSchemas = {
  payment_received: paymentReceivedSchema,
  action_needed: actionNeededSchema,
  filed: filedSchema,
  decision_ready: decisionReadySchema,
  sign_in_code: signInCodeSchema,
  resume_link: resumeLinkSchema,
} as const;

export const EMAIL_KINDS = Object.keys(emailSchemas) as EmailKind[];
export type EmailKind = keyof typeof emailSchemas;
/** What callers pass (fields with defaults are optional). */
export type EmailPayload<K extends EmailKind> = z.input<(typeof emailSchemas)[K]>;
export type EmailPayloads = { [K in EmailKind]: EmailPayload<K> };

export type PaymentReceivedPayload = EmailPayload<'payment_received'>;
export type ActionNeededPayload = EmailPayload<'action_needed'>;
export type FiledPayload = EmailPayload<'filed'>;
export type DecisionReadyPayload = EmailPayload<'decision_ready'>;
export type SignInCodePayload = EmailPayload<'sign_in_code'>;
export type ResumeLinkPayload = EmailPayload<'resume_link'>;

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}
