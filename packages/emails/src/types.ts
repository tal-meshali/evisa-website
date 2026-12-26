import { z } from 'zod';

/**
 * Email payloads. None of them has a passport field: no names, no passport numbers, no dates of birth,
 * no nationality, no document files. Travelers are referred to by number ("Traveler 2").
 * No field is free text: names and labels come from allow-lists, links from allowed origins.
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

/** One line of printable text: no line breaks or other control characters. */
const oneLine = (max: number) =>
  z.string().trim().min(1).max(max).regex(/^[^\u0000-\u001f\u007f-\u009f\u2028\u2029]*$/, { error: 'must be one line with no control characters' });

export const emailBrandSchema = z.strictObject({
  name: oneLine(80),
  legalName: oneLine(200),
  companyNumber: oneLine(60),
  address: oneLine(300),
  supportEmail: oneLine(200),
  domain: oneLine(200).optional(),
  placeholder: z.boolean().optional(),
});

/**
 * What the caller allows into emails. Required on every render: no free text reaches an email.
 * Build it once per app from the site origin and the country configs.
 */
export interface EmailContext {
  /** Origins our links may point to, for example `['https://example.test']`. https only; `http://localhost:3000` is accepted for development. */
  readonly allowedOrigins: readonly string[];
  /** Destination names from the country configs, for example `['Morocco', 'Sri Lanka']`. A payload's `destinationName` must be one of them. */
  readonly destinationNames: readonly string[];
  /** Form field labels from the country configs. Required for `action_needed`: every `fieldLabel` must be one of them. */
  readonly fieldLabels?: readonly string[];
}

const orderPublicNo = z.string().regex(/^DV-\d{5,12}$/);
/** Shape only. The origin allow-list, https and no-userinfo checks run in `renderEmail` (see `linkProblem`). */
const link = z.url({ protocol: /^https?$/ }).max(2000);
/** Letters, spaces, `.`, `'` and `-` only. No digits. Must also be on `context.destinationNames`. */
export const destinationNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^\p{L}[\p{L} .'’-]*$/u, { error: 'destinationName is letters and spaces only' });
/** Letters, spaces and light punctuation only. No digits, no `:` or `=`. Must also be on `context.fieldLabels`. */
export const fieldLabelSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^\p{L}[\p{L} .'’/(),&-]*$/u, { error: 'fieldLabel is a label only: letters and spaces, no digits and no value' });
const destinationName = destinationNameSchema;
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
      fxRate: z.string().regex(/^\d{1,9}(\.\d{1,6})?$/),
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
    destinationName,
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
  destinationName,
  /** What to fix, as form field labels only. No values and no free text from the agent. */
  items: z
    .array(
      z.strictObject({
        travelerNo: travelerNo.optional(),
        fieldLabel: fieldLabelSchema,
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
  destinationName,
  /** Calendar date the agent submitted on the government portal. */
  filedOn: isoDate,
  /**
   * The government's own reference numbers, one per filing. Allowed in email, under three conditions:
   * no spaces and at most 40 characters; the caller states it compared the reference with the passport
   * numbers on the order and it is not one of them (`checkedNotPassportNumber: true`, the service layer's
   * job, since this package never sees a passport number); and it has no passport-number, MRZ or date
   * shape (see `isEmailSafeGovernmentReference`). A reference that cannot meet these stays out of the email.
   */
  governmentReferences: z
    .array(
      z.strictObject({
        reference: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9./_-]{0,39}$/, { error: 'a reference has no spaces and at most 40 characters' }),
        checkedNotPassportNumber: z.literal(true),
      }),
    )
    .max(20)
    .default([]),
  travelerCount: z.number().int().min(1).max(99),
  orderUrl: link,
});

/** Deliberately tiny: a sign-in link and nothing about the outcome or the document. */
export const decisionReadySchema = z.strictObject({
  orderPublicNo,
  destinationName,
  signInUrl: link,
});

export const signInCodeSchema = z.strictObject({
  code: z.string().regex(/^\d{4,6}$/),
  expiresInMinutes: z.number().int().min(1).max(120),
});

export const resumeLinkSchema = z.strictObject({
  resumeUrl: link,
  destinationName: destinationName.optional(),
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

/** Language of an email. */
export type EmailLocale = 'en' | 'he';

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
  /** Set by `renderEmail`; mailers pass it on as `Content-Language`. */
  locale?: EmailLocale;
}
