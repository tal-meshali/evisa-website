/**
 * The browser-safe view of a config. Anything sent to a browser goes through `publicProjection()`.
 *
 * It is an allow-list: the public object is built key by key from `PUBLIC_KEYS` at every level, so a key
 * added to the schema later stays private until someone lists it here. A test fails when a schema key is
 * in neither `PUBLIC_KEYS` nor `PRIVATE_KEYS`, which forces that decision to be made on purpose.
 *
 * Private: the whole `portal` (steps, pages, filing unit, mailbox flag, terms date), every field's
 * `official` mapping, verification notes, request-info templates. Fields we fill in ourselves (`derived`) are left
 * out altogether, so no form asks them.
 * Derived: `officialUrl` (from `portal.officialUrl`) and `maxPerFiling` (from `portal.maxGroup`).
 *
 * This module has no runtime imports.
 */
import type { ComingSoonCountry, CountryConfig, Field, OfferedCountry } from './schema';

export const PUBLIC_KEYS = {
  offered: ['code', 'version', 'availability', 'content', 'products', 'fees', 'timing', 'fields', 'documents', 'declarations', 'verification'],
  comingSoon: ['code', 'version', 'availability', 'content', 'officialUrl', 'officialUrlPlaceholder'],
  content: ['name', 'slug', 'adjective', 'summary', 'faqs'],
  faq: ['q', 'a'],
  text: ['en', 'he'],
  product: ['code', 'name', 'entries', 'validityDays', 'stayDays', 'nationalities', 'track', 'urgentProduct', 'governmentProcessing'],
  governmentProcessing: ['amount', 'unit', 'sourceUrl', 'checkedAt', 'note'],
  fees: ['service', 'government'],
  serviceFee: ['amount', 'currency', 'per', 'placeholder'],
  governmentFee: ['product', 'nationality', 'amount', 'currency', 'per', 'child', 'ageBands', 'sourceUrl', 'checkedAt', 'childPricing'],
  childPricing: ['finding', 'sourceUrl', 'checkedAt', 'note'],
  childFee: ['underAge', 'amount'],
  ageBand: ['underAge', 'amount'],
  timing: [
    'earliestDaysBeforeArrival',
    'latestDaysBeforeArrival',
    'passportValidDays',
    'passportValidFrom',
    'typicalDecisionDays',
    'filingPromiseHours',
    'illustrative',
  ],
  field: ['key', 'label', 'hint', 'scope', 'level', 'type', 'required', 'when', 'options', 'rules', 'sensitive', 'specialCategory'],
  when: ['field', 'equals'],
  /** The site needs it to show the consent notice before the field. No value, only what kind of data it is. */
  specialCategory: ['category', 'reason', 'officialOptional'],
  option: ['value', 'label'],
  rule: ['name', 'params', 'message'],
  document: ['kind', 'label', 'hint', 'required', 'accept', 'maxBytes', 'sentToGovernment', 'convertTo', 'maxOutputBytes', 'photo'],
  photo: ['widthPx', 'heightPx', 'background'],
  declaration: ['key', 'version', 'text', 'source'],
  verification: ['fieldsVerified', 'verifiedAt', 'eligibilityCheckedAt'],
  /** Not copied as `portal`: `officialUrl` moves to the top level and `maxGroup` becomes `maxPerFiling`. */
  portal: ['officialUrl', 'maxGroup'],
} as const;

/** Schema keys that are deliberately never sent to a browser. */
export const PRIVATE_KEYS = {
  offered: ['portal'],
  comingSoon: [],
  content: ['infoRequestTemplates'],
  field: ['official', 'derived'],
  verification: ['notes'],
  portal: ['filingUnit', 'steps', 'pages', 'termsCheckedAt', 'needsMailbox'],
} as const;

export type PublicField = Omit<Field, 'official' | 'derived'>;
export type PublicContent = Omit<CountryConfig['content'], 'infoRequestTemplates'>;

export type PublicOfferedCountry = Omit<OfferedCountry, 'portal' | 'fields' | 'verification' | 'content'> & {
  content: PublicContent;
  fields: PublicField[];
  /** The government's own site, for "apply without us". */
  officialUrl: string;
  /** Most travelers the portal takes in one request; absent = no known limit. A larger order is filed in parts. */
  maxPerFiling?: number;
  verification: Omit<OfferedCountry['verification'], 'notes'>;
};

/** When `officialUrlPlaceholder` is true the link is a stand-in and the page must show no link. */
export type PublicComingSoonCountry = Omit<ComingSoonCountry, 'content'> & { content: PublicContent };

export type PublicCountry = PublicOfferedCountry | PublicComingSoonCountry;

type Obj = Record<string, unknown>;

/** A new object holding only the listed keys that are present. Values are copied by `convert` or cloned. */
function pick(source: unknown, keys: readonly string[], convert: Record<string, (v: unknown) => unknown> = {}): Obj {
  const out: Obj = {};
  const obj = source as Obj;
  for (const key of keys) {
    const value = obj[key];
    if (value === undefined) continue;
    const fn = convert[key];
    out[key] = fn ? fn(value) : structuredClone(value);
  }
  return out;
}
const each = (fn: (v: unknown) => unknown) => (list: unknown) => (list as unknown[]).map(fn);

const text = (v: unknown) => pick(v, PUBLIC_KEYS.text);
const faq = (v: unknown) => pick(v, PUBLIC_KEYS.faq, { q: text, a: text });
const content = (v: unknown) =>
  pick(v, PUBLIC_KEYS.content, { name: text, adjective: text, summary: text, faqs: each(faq) });
const product = (v: unknown) =>
  pick(v, PUBLIC_KEYS.product, { name: text, governmentProcessing: (g) => pick(g, PUBLIC_KEYS.governmentProcessing) });
const governmentFee = (v: unknown) =>
  pick(v, PUBLIC_KEYS.governmentFee, { child: (c) => pick(c, PUBLIC_KEYS.childFee), ageBands: each((b) => pick(b, PUBLIC_KEYS.ageBand)),
    childPricing: (c) => pick(c, PUBLIC_KEYS.childPricing),
  });
const fees = (v: unknown) =>
  pick(v, PUBLIC_KEYS.fees, { service: (s) => pick(s, PUBLIC_KEYS.serviceFee), government: each(governmentFee) });
const timing = (v: unknown) => pick(v, PUBLIC_KEYS.timing);
const option = (v: unknown) => pick(v, PUBLIC_KEYS.option, { label: text });
const rule = (v: unknown) => pick(v, PUBLIC_KEYS.rule, { message: text });
const field = (v: unknown) =>
  pick(v, PUBLIC_KEYS.field, {
    label: text,
    hint: text,
    when: (w) => pick(w, PUBLIC_KEYS.when),
    specialCategory: (sc) => pick(sc, PUBLIC_KEYS.specialCategory),
    options: each(option),
    rules: each(rule),
  });
const document = (v: unknown) =>
  pick(v, PUBLIC_KEYS.document, { label: text, hint: text, photo: (p) => pick(p, PUBLIC_KEYS.photo) });
const declaration = (v: unknown) => pick(v, PUBLIC_KEYS.declaration, { text });
const verification = (v: unknown) => pick(v, PUBLIC_KEYS.verification);

export function publicProjection(config: OfferedCountry): PublicOfferedCountry;
export function publicProjection(config: ComingSoonCountry): PublicComingSoonCountry;
export function publicProjection(config: CountryConfig): PublicCountry;
export function publicProjection(config: CountryConfig): PublicCountry {
  if (config.availability === 'comingSoon') {
    return pick(config, PUBLIC_KEYS.comingSoon, { content }) as unknown as PublicComingSoonCountry;
  }
  const out = pick(config, PUBLIC_KEYS.offered, {
    content,
    products: each(product),
    fees,
    timing,
    fields: (list) => (list as Field[]).filter((f) => !f.derived).map(field),
    documents: each(document),
    declarations: each(declaration),
    verification,
  });
  out.officialUrl = config.portal.officialUrl;
  if (config.portal.maxGroup) out.maxPerFiling = config.portal.maxGroup;
  return out as unknown as PublicOfferedCountry;
}
