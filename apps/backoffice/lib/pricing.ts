/**
 * Pricing screens (pricing squad): words for a rule, the edit form's parser, and the preview calculator.
 * Pure: no database, no session. The preview uses `@evisa/core`'s own quote, so it shows exactly what a
 * traveler would be charged for the same order (service lines from the rule, government lines untouched).
 */
import {
  addDays, MAX_ORDER_TRAVELERS, quoteOrder, QuoteError, type FxRate, type PriceAdjust, type PriceModifier, type RuleIssue, type ServiceComponent, type ServiceRule, type ServiceRuleInput,
} from '@evisa/core';
import { selectableProducts, type OfferedCountry } from '@evisa/countries';
import { t, type MessageKey } from '@/messages/en';
import { formatMoney, parseAmount } from './format';

const ils = (minor: number) => formatMoney(minor, 'ILS');

export function describeAdjust(a: PriceAdjust): string {
  if (a.mode === 'flat') return t('pricing.how.flat', { sign: a.amountMinor < 0 ? '−' : '+', amount: ils(Math.abs(a.amountMinor)) });
  return t('pricing.how.percent', { sign: a.percent < 0 ? '−' : '+', percent: Math.abs(a.percent) });
}

export function describeModifier(m: PriceModifier): string {
  const how = describeAdjust(m.adjust);
  if (m.kind === 'urgent') return t('pricing.mod.urgent', { how });
  if (m.kind === 'minor') return t('pricing.mod.minor', { age: m.underAge, how });
  return t('pricing.mod.group_size', { min: m.minTravelers, how });
}

export function describeBase(r: Pick<ServiceRule, 'baseMinor' | 'per'>): string {
  return t(r.per === 'order' ? 'pricing.perOrder' : 'pricing.perTraveler', { amount: ils(r.baseMinor) });
}

/** Modifiers in the stacking order, for display. */
export function sortedModifiers(mods: readonly PriceModifier[]): PriceModifier[] {
  const order = { minor: 1, group_size: 2, urgent: 3 } as const;
  const key = (m: PriceModifier) => (m.kind === 'minor' ? m.underAge : m.kind === 'group_size' ? m.minTravelers : 0);
  return [...mods].sort((a, b) => order[a.kind] - order[b.kind] || key(a) - key(b));
}

export function componentLabel(c: ServiceComponent): string {
  if (c.code === 'base') return t('pricing.sub.base');
  if (c.code === 'minor') return t('pricing.sub.minor', { age: c.underAge ?? 0 });
  if (c.code === 'group_size') return t('pricing.sub.group_size', { min: c.minTravelers ?? 0 });
  if (c.code === 'urgent') return t('pricing.sub.urgent');
  return t('pricing.sub.floor');
}

export function issueText(i: RuleIssue): string {
  if (i.code === 'sign') return t(i.message.startsWith('urgent') ? 'pricing.issue.sign.urgent' : 'pricing.issue.sign.group_size');
  return t(`pricing.issue.${i.code}` as MessageKey);
}

// ---------------------------------------------------------------- edit form

export const MINOR_TIERS = 3;
export const GROUP_TIERS = 3;

/** Form values of one adjustment: a mode and the text the admin typed (₪ or whole percent). */
export function adjustFormValue(a: PriceAdjust | undefined): { mode: 'flat' | 'percent'; value: string } {
  if (!a) return { mode: 'flat', value: '' };
  if (a.mode === 'percent') return { mode: 'percent', value: String(a.percent) };
  const sign = a.amountMinor < 0 ? '-' : '';
  const abs = Math.abs(a.amountMinor);
  return { mode: 'flat', value: `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}` };
}

type Field = string;
export type ParsedRule = { ok: true; rule: ServiceRuleInput } | { ok: false; fieldErrors: Record<Field, string> };

function parseAdjust(mode: string, raw: string): PriceAdjust | 'amount' | 'percent' {
  const text = raw.trim().replace(/^[−–]/, '-');
  const negative = text.startsWith('-');
  const body = negative ? text.slice(1).trim() : text.replace(/^\+/, '');
  if (mode === 'percent') {
    if (!/^\d{1,3}$/.test(body)) return 'percent';
    const percent = (negative ? -1 : 1) * Number(body);
    return percent < -100 || percent > 200 ? 'percent' : { mode: 'percent', percent };
  }
  const minor = parseAmount(body, 'ILS');
  if (minor === null) return 'amount';
  return { mode: 'flat', amountMinor: negative ? -minor : minor };
}

/** Reads the edit form into a rule (field errors name the control). Range and sign checks are the core validator's. */
export function parseRuleForm(d: FormData): ParsedRule {
  const get = (k: string) => String(d.get(k) ?? '').trim();
  const fieldErrors: Record<string, string> = {};
  const base = parseAmount(get('base'), 'ILS');
  if (base === null) fieldErrors.base = t('pricing.edit.amount.invalid');
  const per = get('per') === 'order' ? 'order' : 'traveler';
  const modifiers: PriceModifier[] = [];
  const adjust = (prefix: string): PriceAdjust | null => {
    const mode = get(`${prefix}.mode`) === 'percent' ? 'percent' : 'flat';
    const r = parseAdjust(mode, get(`${prefix}.value`));
    if (typeof r === 'string') {
      fieldErrors[`${prefix}.value`] = t(r === 'percent' ? 'pricing.edit.percent.invalid' : 'pricing.edit.amount.invalid');
      return null;
    }
    return r;
  };
  if (d.get('urgent.on') === 'on') {
    const a = adjust('urgent');
    if (a) modifiers.push({ kind: 'urgent', adjust: a });
  }
  for (let i = 0; i < MINOR_TIERS; i++) {
    const age = get(`minor${i}.age`);
    if (!age) continue;
    if (!/^\d{1,2}$/.test(age) || Number(age) < 1 || Number(age) > 21) fieldErrors[`minor${i}.age`] = t('pricing.edit.age.invalid');
    const a = adjust(`minor${i}`);
    if (a && !fieldErrors[`minor${i}.age`]) modifiers.push({ kind: 'minor', underAge: Number(age), adjust: a });
  }
  for (let i = 0; i < GROUP_TIERS; i++) {
    const min = get(`group${i}.min`);
    if (!min) continue;
    if (!/^\d{1,2}$/.test(min) || Number(min) < 2 || Number(min) > 50) fieldErrors[`group${i}.min`] = t('pricing.edit.min.invalid');
    const a = adjust(`group${i}`);
    if (a && !fieldErrors[`group${i}.min`]) modifiers.push({ kind: 'group_size', minTravelers: Number(min), adjust: a });
  }
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, rule: { baseMinor: base!, per, modifiers } };
}

// ---------------------------------------------------------------- preview

export interface PreviewInput {
  productCode: string;
  travelers: number;
  ages: Array<number | null>;
  arrivalDate: string;
  urgent: boolean;
}

export function parsePreview(sp: Record<string, string | undefined>, config: OfferedCountry, today: string): PreviewInput | null {
  const n = Number(sp.n ?? '1');
  const agesText = (sp.ages ?? '').trim();
  const parts = agesText ? agesText.split(/[,\s]+/).filter(Boolean) : [];
  if (!Number.isInteger(n) || n < 1 || n > MAX_ORDER_TRAVELERS || parts.length > MAX_ORDER_TRAVELERS) return null;
  if (parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 120)) return null;
  const arrival = sp.arrive && /^\d{4}-\d{2}-\d{2}$/.test(sp.arrive) ? sp.arrive : addDays(today, 30);
  const choices = selectableProducts(config.products);
  const product = choices.find((p) => p.code === sp.product) ?? choices[0]!;
  const travelers = Math.max(n, parts.length);
  return { productCode: product.code, travelers, ages: Array.from({ length: travelers }, (_, i) => (parts[i] !== undefined ? Number(parts[i]) : null)), arrivalDate: arrival, urgent: sp.urgent === '1' };
}

export interface PreviewRow {
  traveler: number;
  age: number | null;
  government: { amountMinor: number | null; original: { amountMinor: number; currency: string }; ageBand: { underAge: number } | null };
  service: { amountMinor: number; components: ServiceComponent[] };
}
export interface Preview {
  rows: PreviewRow[];
  serviceTotalMinor: number;
  /** Null when some government fee has no exchange rate here: then shown in its own currency. */
  governmentTotalMinor: number | null;
  governmentOriginal: Array<{ amountMinor: number; currency: string }>;
  /** Filed on the government's urgent track (the urgent product's government fee). */
  urgentApplied: boolean;
  /** The government has an urgent track for this visa (country config). */
  urgentOffered: boolean;
  /** The product filed (the urgent-track product when urgent). */
  productCode: string;
}

/** A date of birth that makes the traveler exactly `age` on the arrival date (birthday the day before). */
const dobFor = (age: number, arrival: string): string => addDays(`${Number(arrival.slice(0, 4)) - age}${arrival.slice(4)}`, -1);

/**
 * The quote a traveler would get, with the ISR passport. `fx` is whatever rates are configured; a government
 * fee without a rate is shown in its own currency (the shekel amount is fixed at payment).
 */
export function previewQuote(config: OfferedCountry, rule: ServiceRule, input: PreviewInput, fx: FxRate[]): Preview {
  const govCurrencies = new Set(config.fees.government.map((g) => g.currency));
  const missing = [...govCurrencies].filter((c) => c !== 'ILS' && !fx.some((r) => r.from === c));
  // A stand-in rate for currencies without one: only the original amounts of those lines are shown.
  const usable = [...fx, ...missing.map((from): FxRate => ({ from, to: 'ILS', rate: '1', source: 'none', asOf: input.arrivalDate }))];
  const travelers = input.ages.map((age, i) => ({ ref: `t${i + 1}`, nationality: 'ISR', ageOnArrival: age, dateOfBirth: age === null ? null : dobFor(age, input.arrivalDate) }));
  const q = quoteOrder(config, { productCode: input.productCode, travelers, arrivalDate: input.arrivalDate, fx: usable, serviceRule: rule, urgent: input.urgent });
  const rows = travelers.map((tr, i): PreviewRow => {
    const gov = q.lines.find((l) => l.travelerRef === tr.ref && l.kind === 'government_fee')!;
    const svc = q.lines.find((l) => l.travelerRef === tr.ref && l.kind === 'service_fee')!;
    const converted = !missing.includes(gov.original.currency) || gov.original.amountMinor === 0;
    return {
      traveler: i + 1, age: input.ages[i] ?? null,
      government: { amountMinor: converted ? gov.amountMinor : null, original: gov.original, ageBand: gov.ageBand ?? null },
      service: { amountMinor: svc.amountMinor, components: svc.components ?? [] },
    };
  });
  const unconverted = rows.some((r) => r.government.amountMinor === null);
  return {
    rows, serviceTotalMinor: q.totals.serviceFeeMinor, governmentTotalMinor: unconverted ? null : q.totals.governmentFeeMinor,
    governmentOriginal: q.governmentOriginal, urgentApplied: q.government.track === 'urgent', urgentOffered: q.government.urgentProductCode !== null, productCode: q.productCode,
  };
}

export { QuoteError };

/** Exchange rates for the preview: FX_RATES_JSON, the same variable the traveler site reads. */
export function previewFx(env: Record<string, string | undefined> = process.env): FxRate[] {
  try {
    const raw: unknown = JSON.parse(env.FX_RATES_JSON ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((r): r is FxRate => typeof r === 'object' && r !== null && typeof r.from === 'string' && r.to === 'ILS' && typeof r.rate === 'string' && /^\d+(\.\d+)?$/.test(r.rate) && typeof r.source === 'string' && typeof r.asOf === 'string');
  } catch {
    return [];
  }
}
