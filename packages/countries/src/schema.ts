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

/**
 * A value the portal wants that we fill in ourselves instead of asking (Tal, 2026-12-26). `effectiveAnswers` in
 * @evisa/core works it out; a saved answer always wins.
 *  - constant: the same for every order (tourism, the only purpose we file).
 *  - occupationByAge: "Employee" from 18 on the arrival date, "Unemployed" under 18. Shown on the review page,
 *    where the traveler can change it.
 */
export const DerivedValue = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('constant'), value: z.string().min(1) }),
  z.object({ kind: z.literal('occupationByAge') }),
]);
export type DerivedValue = z.infer<typeof DerivedValue>;

export const Field = z.object({
  /** Dot-path key. Reuses the existing fillers' names: surname, givenNames, passport.number, home.city ... */
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*(\.[a-zA-Z][a-zA-Z0-9]*)*$/),
  label: LocalizedText,
  hint: LocalizedText.optional(),
  /** shared = worded once for every country (listed first); country = this country asks it. */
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
  /** Filled in by us, never a question on the form: left out of the public projection. Optional, additive. */
  derived: DerivedValue.optional(),
});
export type Field = z.infer<typeof Field>;

/**
 * The processing time the destination government itself states for a product (its own words, e.g. Morocco:
 * "24 hours (working days in Morocco) for the express visa"). Shown to travelers only as the government's
 * statement, never as our promise: the government decides. Our own filing promise is `timing.filingPromiseHours`.
 */
export const GovernmentProcessing = z.object({
  amount: z.number().int().positive(),
  /** working* = counted on the destination's working days, as the government words it. */
  unit: z.enum(['hours', 'workingHours', 'days', 'workingDays']),
  /** The official page (or document) that states it. */
  sourceUrl: z.string().url(),
  checkedAt: IsoDate,
  /** Where the statement sits and any caveat (e.g. the source is an embassy page, not the portal). */
  note: z.string().optional(),
});
export type GovernmentProcessing = z.infer<typeof GovernmentProcessing>;

export const Product = z.object({
  code: z.string().regex(/^[a-z0-9-]+$/),
  name: LocalizedText,
  entries: z.enum(['single', 'double', 'multiple']),
  validityDays: z.number().int().positive(),
  stayDays: z.number().int().positive(),
  /** Nationalities we serve for this product (launch: ISR only). */
  nationalities: z.array(Nationality).min(1),
  /**
   * The government's processing track. Absent = standard. An `urgent` product is the same visa filed on the
   * government's urgent / express track (the government usually answers sooner; it decides). It is never
   * offered in a product list: the traveler reaches it by choosing "urgent" on its standard product, which
   * names it in `urgentProduct`. Optional, additive.
   */
  track: z.enum(['standard', 'urgent']).optional(),
  /**
   * On a standard product: the code of the same visa on the government's urgent track. Absent = the
   * government has no urgent track for it, so no urgent choice is offered. Optional, additive.
   */
  urgentProduct: z.string().regex(/^[a-z0-9-]+$/).optional(),
  /**
   * The government's stated processing time for this product, with its source. Absent = no official source
   * states one (we never fill it from a guide or a guess). Optional, additive.
   */
  governmentProcessing: GovernmentProcessing.optional(),
});
export type Product = z.infer<typeof Product>;

/**
 * A government child price: travelers younger than `underAge` (completed years on the arrival date) pay
 * `amount` instead of the adult amount. With several bands the youngest band that fits wins.
 */
export const GovernmentAgeBand = z.object({ underAge: z.number().int().min(1).max(21), amount: MinorAmount });
export type GovernmentAgeBand = z.infer<typeof GovernmentAgeBand>;

export const GovernmentFee = z.object({
  product: z.string(),
  nationality: Nationality,
  /** Government fee in the government's own currency. Can be zero (Sri Lanka for ISR). */
  amount: MinorAmount,
  currency: CurrencyCode,
  per: z.enum(['traveler', 'filing']),
  /**
   * Deprecated (read for old configs only): one child price. Use `ageBands`. A fee may not set both.
   * Travelers younger than `underAge` on arrival pay `amount`.
   */
  child: z.object({ underAge: z.number().int().positive(), amount: MinorAmount }).optional(),
  /**
   * Government child prices by age band (completed years on the arrival date), e.g. under 2 free, under 12
   * half. Distinct `underAge`, each band no dearer than the adult amount. Only on a per-traveler fee. Absent =
   * every traveler pays `amount`. Fill only from an official source. Optional, additive.
   */
  ageBands: z.array(GovernmentAgeBand).min(1).max(6).optional(),
  /** Where the adult `amount` was read, and when. */
  sourceUrl: z.string().url().optional(),
  checkedAt: IsoDate.optional(),
  /**
   * What an official source says about child prices for this fee, recorded separately from the adult amount's
   * source. `bands` = `ageBands` come from this source; `none` = the source shows no child discount;
   * `notStated` = no official source we could read states a child price (so no band; needs confirming).
   * Optional, additive.
   */
  childPricing: z
    .object({
      finding: z.enum(['bands', 'none', 'notStated']),
      sourceUrl: z.string().url(),
      checkedAt: IsoDate,
      note: z.string().optional(),
    })
    .optional(),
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
    if (f.derived && f.required)
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'required'], message: `Field ${f.key} is filled in by us, so it cannot be required from the traveler` });
    if (f.derived?.kind === 'constant' && f.options && !f.options.some((o) => o.value === (f.derived as { value: string }).value))
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'derived'], message: `Derived value of ${f.key} is not one of its options` });
    if (f.when && !c.fields.some((o) => o.key === f.when!.field))
      ctx.addIssue({ code: 'custom', path: ['fields', i, 'when'], message: `when.field ${f.when.field} is not a field` });
  }
  const productCodes = new Set(c.products.map((p) => p.code));
  for (const [i, g] of c.fees.government.entries()) {
    if (!productCodes.has(g.product))
      ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'product'], message: `Unknown product ${g.product}` });
  }
  for (const [i, g] of c.fees.government.entries()) {
    if (g.child && g.ageBands)
      ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'child'], message: 'Use ageBands, not both child and ageBands' });
    const bands = governmentAgeBands(g);
    if (bands.length && g.per !== 'traveler')
      ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'ageBands'], message: 'Age bands need a per-traveler fee' });
    if (new Set(bands.map((b) => b.underAge)).size !== bands.length)
      ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'ageBands'], message: 'Duplicate underAge in ageBands' });
    if (g.childPricing && (g.childPricing.finding === 'bands') !== bands.length > 0)
      ctx.addIssue({
        code: 'custom',
        path: ['fees', 'government', i, 'childPricing', 'finding'],
        message: `childPricing.finding "${g.childPricing.finding}" does not match the fee's age bands`,
      });
    for (const b of bands)
      if (b.amount > g.amount)
        ctx.addIssue({ code: 'custom', path: ['fees', 'government', i, 'ageBands'], message: `Child band under ${b.underAge} costs more than the adult fee` });
  }
  for (const [i, p] of c.products.entries()) {
    if (p.track === 'urgent') {
      if (p.urgentProduct)
        ctx.addIssue({ code: 'custom', path: ['products', i, 'urgentProduct'], message: `Urgent product ${p.code} cannot name another urgent product` });
      const links = c.products.filter((s) => s.urgentProduct === p.code);
      if (links.length !== 1)
        ctx.addIssue({ code: 'custom', path: ['products', i, 'track'], message: `Urgent product ${p.code} must be the urgentProduct of exactly one standard product` });
    }
    if (p.urgentProduct) {
      const u = c.products.find((x) => x.code === p.urgentProduct);
      if (!u || u.track !== 'urgent' || u.code === p.code)
        ctx.addIssue({ code: 'custom', path: ['products', i, 'urgentProduct'], message: `urgentProduct ${p.urgentProduct} must be another product with track "urgent"` });
      else if ([...u.nationalities].sort().join() !== [...p.nationalities].sort().join())
        ctx.addIssue({ code: 'custom', path: ['products', i, 'urgentProduct'], message: `Urgent product ${u.code} must serve the same nationalities as ${p.code}` });
    }
  }
  if (!c.products.some((p) => p.track !== 'urgent'))
    ctx.addIssue({ code: 'custom', path: ['products'], message: 'At least one standard product is required' });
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

// ---------------------------------------------------------------- products and government tracks
// Pure helpers over plain data (no config loading), so client code can use them via `@evisa/countries/schema`.

type TrackProduct = { code: string; track?: 'standard' | 'urgent' | undefined; urgentProduct?: string | undefined };

/** The products a traveler picks from (standard track). Urgent-track products are reached through "urgent". */
export function selectableProducts<P extends TrackProduct>(products: readonly P[]): P[] {
  return products.filter((p) => p.track !== 'urgent');
}

/** The standard product of a code: itself, or the standard product that links to this urgent product. */
export function standardProductOf<P extends TrackProduct>(products: readonly P[], code: string): P | undefined {
  const p = products.find((x) => x.code === code);
  if (!p || p.track !== 'urgent') return p;
  return products.find((x) => x.urgentProduct === p.code) ?? p;
}

/** The urgent-track counterpart of a product (of its standard product), or undefined when the government has none. */
export function urgentProductOf<P extends TrackProduct>(products: readonly P[], code: string): P | undefined {
  const base = standardProductOf(products, code);
  if (!base?.urgentProduct) return undefined;
  const u = products.find((x) => x.code === base.urgentProduct);
  return u && u.track === 'urgent' ? u : undefined;
}

/** True when the product is filed on the government's urgent track. */
export const isUrgentTrack = (p: TrackProduct | undefined): boolean => p?.track === 'urgent';

/** A government fee's child bands, youngest first (the deprecated `child` read as one band). */
export function governmentAgeBands(fee: { child?: { underAge: number; amount: number } | undefined; ageBands?: readonly GovernmentAgeBand[] | undefined }): GovernmentAgeBand[] {
  const bands = fee.ageBands ?? (fee.child ? [fee.child] : []);
  return [...bands].sort((a, b) => a.underAge - b.underAge);
}

/** The band a traveler of `age` (completed years on arrival) falls in, or undefined (adult price). */
export function governmentAgeBandFor(fee: Parameters<typeof governmentAgeBands>[0], age: number | null): GovernmentAgeBand | undefined {
  if (age === null || !Number.isFinite(age)) return undefined;
  return governmentAgeBands(fee).find((b) => age < b.underAge);
}

/** The Live/Draft switch refuses Live unless this passes. */
export function canGoLive(c: CountryConfig): { ok: true } | { ok: false; reason: string } {
  if (c.availability !== 'offered') return { ok: false, reason: 'Country is coming soon, not offered' };
  if (!c.verification.fieldsVerified) return { ok: false, reason: 'Field list not verified by a watched real filing' };
  return { ok: true };
}
