/**
 * Country config contract. One file per country, checked against this schema at build time.
 *
 * Ground rules enforced here (not conventions):
 *  - Every portal step of a "hand" kind (CAPTCHA, terms, declaration, emailed link, one-time code,
 *    review, final submit, payment) must be `byHand: true`. A config without a final-submit step is rejected.
 *  - Government fee and service fee are two separate structures and can never be merged.
 *  - A country cannot be offered as `live`-eligible unless `verification.fieldsVerified` is true
 *    (enforced by `canGoLive`, used by the Live/Draft switch).
 *
 * Content is JSON-serialisable: named rules with parameters, no functions.
 * Changes to this file must be additive; other packages compile against it.
 */
import { z } from 'zod';

/** ISO 3166-1 alpha-2 for the destination, alpha-3 for traveler nationality (as passports print it). */
export const CountryCode = z.string().regex(/^[A-Z]{2}$/);
export const Nationality = z.string().regex(/^[A-Z]{3}$/);
export const CurrencyCode = z.string().regex(/^[A-Z]{3}$/);
/** Integer amount in the currency's minor unit (agorot, cents). Never a float. */
export const MinorAmount = z.number().int().nonnegative();
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const LocalizedText = z.object({ en: z.string().min(1), he: z.string().min(1).optional() });
export type LocalizedText = z.infer<typeof LocalizedText>;

/** Step kinds that only a person may perform. The filler may never click, type or select in these. */
export const HAND_STEP_KINDS = [
  'captcha',
  'terms',
  'declaration',
  'emailLink',
  'otp',
  'review',
  'finalSubmit',
  'payment',
] as const;
export const AUTOMATABLE_STEP_KINDS = ['fill', 'upload', 'navigate'] as const;
export const StepKind = z.enum([...HAND_STEP_KINDS, ...AUTOMATABLE_STEP_KINDS]);
export type StepKind = z.infer<typeof StepKind>;

export const Rule = z.object({
  /** Name of a rule implemented in @evisa/core (e.g. "latinOnly", "maxLength", "notFuture", "minAgeYears"). */
  name: z.string().min(1),
  params: z.record(z.string(), z.unknown()).optional(),
  message: LocalizedText.optional(),
});
export type Rule = z.infer<typeof Rule>;

export const FieldType = z.enum([
  'text',
  'latinText',
  'date',
  'select',
  'country',
  'phone',
  'email',
  'boolean',
  'number',
  'textarea',
]);

export const OfficialMapping = z.object({
  /** Page or section of the government form, in the portal's own order. */
  page: z.string().min(1),
  /** Field name as the official form labels it (what the agent looks for). */
  name: z.string().min(1),
  /** Order within the page. */
  order: z.number().int().nonnegative(),
  /** Named transform applied to our value before it is shown in the assist panel / given to the filler. */
  transform: z
    .enum(['none', 'upper', 'lower', 'dateDMY', 'dateMDY', 'dateYMD', 'dateDMYSlash', 'e164', 'digitsOnly', 'map'])
    .default('none'),
  /** Value map for transform "map" (our option value -> the portal's option text or code). */
  map: z.record(z.string(), z.string()).optional(),
  /**
   * Other places on the portal that ask for the same value again (a "re-enter" box, or the same answer on
   * an earlier page). Same transform as the main mapping. Optional, additive.
   */
  also: z
    .array(z.object({ page: z.string().min(1), name: z.string().min(1), order: z.number().int().nonnegative() }))
    .optional(),
});
export type OfficialMapping = z.infer<typeof OfficialMapping>;

export const Field = z.object({
  /** Dot-path key. Reuses the existing fillers' names: surname, givenNames, passport.number, home.city ... */
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)*$/),
  label: LocalizedText,
  hint: LocalizedText.optional(),
  /** shared = asked for every country (rendered first); country = "Only for this country". */
  scope: z.enum(['shared', 'country']),
  /** traveler = once per traveler; trip = once per order. */
  level: z.enum(['traveler', 'trip']),
  type: FieldType,
  required: z.boolean(),
  /** Simple conditional requirement: required/visible only when another field equals a value. */
  when: z.object({ field: z.string(), equals: z.union([z.string(), z.boolean(), z.number()]) }).optional(),
  options: z.array(z.object({ value: z.string(), label: LocalizedText })).optional(),
  rules: z.array(Rule).default([]),
  /** Passport-grade personal data: stored only inside encrypted answers, never logged or emailed. */
  sensitive: z.boolean().default(false),
  /**
   * Special-category data (religion, health): more than passport-grade. Collected only after the traveler
   * ticked an explicit consent for this traveler (recorded in `consents`, kind `special_category`); saving a
   * value without it is refused. Implies `sensitive: true`. Optional, additive.
   */
  specialCategory: z
    .object({
      category: z.enum(['religion', 'health']),
      /** Why we ask. Only one reason is allowed: the destination government's form asks it. */
      reason: z.literal('required_by_destination_government'),
      /**
       * Whether the official form accepts no answer / "prefer not to say". When true the site offers that
       * choice; when false the traveler's only alternative is not to apply (said in the notice).
       */
      officialOptional: z.boolean(),
    })
    .optional(),
  /** Where this value goes on the official form. Absent = we collect it but the portal does not ask. */
  official: OfficialMapping.optional(),
});
export type Field = z.infer<typeof Field>;

export const Product = z.object({
  code: z.string().regex(/^[a-z0-9-]+$/),
  name: LocalizedText,
  entries: z.enum(['single', 'double', 'multiple']),
  validityDays: z.number().int().positive(),
  stayDays: z.number().int().positive(),
  /** Nationalities we serve for this product (launch: ISR only). */
  nationalities: z.array(Nationality).min(1),
});
export type Product = z.infer<typeof Product>;

export const GovernmentFee = z.object({
  product: z.string(),
  nationality: Nationality,
  /** Government fee in the government's own currency. Can be zero (Sri Lanka for ISR). */
  amount: MinorAmount,
  currency: CurrencyCode,
  per: z.enum(['traveler', 'filing']),
  /** Optional child price: travelers younger than `underAge` on arrival pay `amount`. */
  child: z.object({ underAge: z.number().int().positive(), amount: MinorAmount }).optional(),
  sourceUrl: z.string().url().optional(),
  checkedAt: IsoDate.optional(),
});
export type GovernmentFee = z.infer<typeof GovernmentFee>;

export const Fees = z.object({
  /** Our fee. Always charged in ILS. `placeholder: true` until Tal sets real prices (decision 4). */
  service: z.object({
    amount: MinorAmount,
    currency: z.literal('ILS'),
    per: z.enum(['traveler', 'order']),
    placeholder: z.boolean(),
  }),
  government: z.array(GovernmentFee).min(1),
});
export type Fees = z.infer<typeof Fees>;

export const Timing = z.object({
  /** Earliest we can apply: this many days before arrival. */
  earliestDaysBeforeArrival: z.number().int().positive(),
  /** Last safe day to apply: this many days before arrival. */
  latestDaysBeforeArrival: z.number().int().nonnegative(),
  /** Passport must be valid this many days counted from `passportValidFrom`. */
  passportValidDays: z.number().int().nonnegative(),
  passportValidFrom: z.enum(['arrival', 'exit']),
  typicalDecisionDays: z.number().positive(),
  /** Our promise: filed within this many working hours after payment. */
  filingPromiseHours: z.number().int().positive(),
  /**
   * Names of the values above that are illustrative: not read from an official source and not decided.
   * The site shows these as "typical, unconfirmed" or not at all. Optional, additive.
   */
  illustrative: z
    .array(
      z.enum([
        'earliestDaysBeforeArrival',
        'latestDaysBeforeArrival',
        'passportValidDays',
        'typicalDecisionDays',
        'filingPromiseHours',
      ]),
    )
    .optional(),
});
export type Timing = z.infer<typeof Timing>;

export const DocumentSpec = z.object({
  kind: z.enum(['photo', 'passportPage', 'supportingPdf']),
  label: LocalizedText,
  hint: LocalizedText.optional(),
  required: z.boolean(),
  accept: z.array(z.string()).min(1),
  maxBytes: z.number().int().positive(),
  /** Whether the government portal asks for this upload. passportPage is collected for every country so the agent can check details. */
  sentToGovernment: z.boolean(),
  convertTo: z.enum(['jpeg', 'png', 'pdf']).optional(),
  maxOutputBytes: z.number().int().positive().optional(),
  photo: z
    .object({ widthPx: z.number().int().positive(), heightPx: z.number().int().positive(), background: z.string() })
    .optional(),
});
export type DocumentSpec = z.infer<typeof DocumentSpec>;

export const Declaration = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
  /** Bump when the text changes; consent records store key + version + text hash. */
  version: z.number().int().positive(),
  text: LocalizedText,
  /** service = our own statements; government = statements the portal makes the applicant swear. */
  source: z.enum(['service', 'government']),
});
export type Declaration = z.infer<typeof Declaration>;

export const PortalStep = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
  label: LocalizedText,
  kind: StepKind,
  byHand: z.boolean(),
});
export type PortalStep = z.infer<typeof PortalStep>;

export const Portal = z.object({
  officialUrl: z.string().url(),
  /** family = one file for applicant + beneficiaries (Morocco); group = one group, one reference (Sri Lanka); person = one application per traveler (Vietnam). */
  filingUnit: z.enum(['family', 'group', 'person']),
  maxGroup: z.number().int().positive().optional(),
  steps: z.array(PortalStep).min(1),
  /**
   * The portal's pages and sections in the order the portal shows them. When present, every
   * `fields[].official.page` (and `also[].page`) must be one of these, so the assist panel can put pages
   * in portal order. Optional, additive.
   */
  pages: z.array(z.string().min(1)).min(1).optional(),
  /** Date the portal's terms of use were read and recorded; null = not yet read (blocks any automation). */
  termsCheckedAt: IsoDate.nullable(),
  /** Whether the portal emails a link / one-time code to the applicant address (needs the agency mailbox, decision 3). */
  needsMailbox: z.boolean(),
});
export type Portal = z.infer<typeof Portal>;

export const Verification = z.object({
  /** Set true only after one watched real filing confirmed the field list. Blocks Live while false. */
  fieldsVerified: z.boolean(),
  verifiedAt: IsoDate.optional(),
  /** Date Israeli-passport eligibility was confirmed on the official site by normal browsing. */
  eligibilityCheckedAt: IsoDate.optional(),
  notes: z.string().optional(),
});

export const Faq = z.object({ q: LocalizedText, a: LocalizedText });

export const Content = z.object({
  name: LocalizedText,
  /** URL slug: /visa/<slug> */
  slug: z.string().regex(/^[a-z0-9-]+$/),
  adjective: LocalizedText,
  summary: LocalizedText,
  faqs: z.array(Faq).default([]),
  /** Request-info templates agents can pick in the back office. */
  infoRequestTemplates: z.array(z.object({ key: z.string(), label: LocalizedText, body: LocalizedText })).default([]),
});

const Base = z.object({
  code: CountryCode,
  /** Bump on every change to an offered config. Orders store the version they were paid under. */
  version: z.number().int().positive(),
  content: Content,
});

export const OfferedCountry = Base.extend({
  availability: z.literal('offered'),
  products: z.array(Product).min(1),
  fees: Fees,
  timing: Timing,
  fields: z.array(Field).min(1),
  documents: z.array(DocumentSpec),
  declarations: z.array(Declaration).min(1),
  portal: Portal,
  verification: Verification,
}).superRefine((c, ctx) => {
  const hand = new Set<string>(HAND_STEP_KINDS);
  for (const [i, s] of c.portal.steps.entries()) {
    if (hand.has(s.kind) && !s.byHand) {
      ctx.addIssue({
        code: 'custom',
        path: ['portal', 'steps', i, 'byHand'],
        message: `Step "${s.key}" (${s.kind}) must be done by hand`,
      });
    }
  }
  if (!c.portal.steps.some((s) => s.kind === 'finalSubmit')) {
    ctx.addIssue({ code: 'custom', path: ['portal', 'steps'], message: 'A finalSubmit step (by hand) is required' });
  }
  const keys = new Set<string>();
  for (const [i, f] of c.fields.entries()) {
    if (keys.has(f.key)) ctx.addIssue({ code: 'custom', path: ['fields', i, 'key'], message: `Duplicate field key ${f.key}` });
    keys.add(f.key);
    if (f.type === 'select' && !f.options?.length)
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'options'], message: 'select needs options' });
    if (f.official?.transform === 'map' && !f.official.map)
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'official', 'map'], message: 'transform "map" needs a map' });
    if (f.specialCategory && !f.sensitive)
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'sensitive'], message: `Special-category field ${f.key} must be sensitive` });
    // Consent is recorded per traveler, so a special-category answer is a traveler-level field.
    if (f.specialCategory && f.level !== 'traveler')
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'level'], message: `Special-category field ${f.key} must be traveler-level` });
    if (f.when && !c.fields.some((o) => o.key === f.when!.field))
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'when'], message: `when.field ${f.when.field} is not a field` });
  }
  const productCodes = new Set(c.products.map((p) => p.code));
  for (const [i, g] of c.fees.government.entries()) {
    if (!productCodes.has(g.product))
      ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'product'], message: `Unknown product ${g.product}` });
  }
  for (const p of c.products)
    for (const n of p.nationalities)
      if (!c.fees.government.some((g) => g.product === p.code && g.nationality === n))
        ctx.addIssue({ code: 'custom', path: ['fees', 'government'], message: `No government fee for ${p.code}/${n}` });
  if (c.portal.pages) {
    const pages = new Set(c.portal.pages);
    if (pages.size !== c.portal.pages.length)
      ctx.addIssue({ code: 'custom', path: ['portal', 'pages'], message: 'Duplicate page in portal.pages' });
    for (const [i, f] of c.fields.entries()) {
      if (!f.official) continue;
      if (!pages.has(f.official.page))
        ctx.addIssue({ code: 'custom', path: ['fields', i, 'official', 'page'], message: `Page "${f.official.page}" is not in portal.pages` });
      for (const [j, a] of (f.official.also ?? []).entries())
        if (!pages.has(a.page))
          ctx.addIssue({ code: 'custom', path: ['fields', i, 'official', 'also', j, 'page'], message: `Page "${a.page}" is not in portal.pages` });
    }
  }
  if (c.portal.filingUnit === 'group' && !c.portal.maxGroup)
    ctx.addIssue({ code: 'custom', path: ['portal', 'maxGroup'], message: 'group filing needs maxGroup' });
});
export type OfferedCountry = z.infer<typeof OfferedCountry>;

/** "Coming soon" page only: no form, no price, just the official link. Cannot be ordered. */
export const ComingSoonCountry = Base.extend({
  availability: z.literal('comingSoon'),
  officialUrl: z.string().url(),
  /** True while `officialUrl` is a stand-in because no official link is recorded: pages must show no link. Optional, additive. */
  officialUrlPlaceholder: z.boolean().optional(),
});
export type ComingSoonCountry = z.infer<typeof ComingSoonCountry>;

export const CountryConfig = z.union([OfferedCountry, ComingSoonCountry]);
export type CountryConfig = z.infer<typeof CountryConfig>;

/** The Live/Draft switch refuses Live unless this passes. */
export function canGoLive(c: CountryConfig): { ok: true } | { ok: false; reason: string } {
  if (c.availability !== 'offered') return { ok: false, reason: 'Country is coming soon, not offered' };
  if (!c.verification.fieldsVerified) return { ok: false, reason: 'Field list not verified by a watched real filing' };
  return { ok: true };
}
