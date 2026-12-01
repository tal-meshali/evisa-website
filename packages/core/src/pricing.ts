/**
 * Service-fee pricing rules (Tal: "a platform to decide for each country and for each modification").
 *
 * A rule is set per country by an admin in the back office (stored, versioned, in `@evisa/db`). Until an admin
 * saves one, the country config's `fees.service` is the rule (`serviceRuleFromConfig`), still a placeholder.
 * The rule prices ONLY our service fee. The government fee is never touched here (ground rule 2).
 *
 * Model
 *   base      integer ILS agorot, per traveler or per order.
 *   modifiers each one adds a flat amount (agorot, may be negative where the kind allows it) or a percent of
 *             the BASE (whole percent, -100..200). Kinds:
 *               minor       traveler younger than `underAge` on the arrival date. Tiers allowed (distinct
 *                           `underAge`); the youngest tier that fits wins. Any sign (a surcharge or a discount).
 *               group_size  the order has at least `minTravelers` travelers. Tiers allowed (distinct
 *                           `minTravelers`); the highest tier reached wins. Discount only (<= 0).
 *               urgent      the order is filed on the government's urgent track (the traveler chose it and the
 *                           country has one, see `resolveTrack` in fees.ts). Surcharge only (>= 0). Optional:
 *                           the urgent track exists without it (then only the government fee changes).
 *             minor and group_size need a per-traveler base.
 *
 * Stacking (documented order, fixed): base, then minor, then group_size, then urgent. Every percent is taken
 * of the base, never of a running subtotal, so the order of stacking never changes the amount; it only
 * fixes the order of the explained sub-lines. Each percent amount is rounded to whole agorot half away from
 * zero (exact integer arithmetic). A unit's total is never below zero: a rule that could go below zero is
 * refused by `validateServiceRule`; the calculator still floors at zero (a `floor` sub-line) as a backstop.
 *
 * Adding a kind: add its Zod object to `PriceModifier`, an entry to `MODIFIER_DEFS` (stacking position, sign,
 * per-order allowed, tier key, when it applies, how to explain it), and a message in the apps.
 */
import { z } from 'zod';

export const PRICE_MODIFIER_KINDS = ['minor', 'group_size', 'urgent'] as const;
export type PriceModifierKind = (typeof PRICE_MODIFIER_KINDS)[number];

/** Percent bounds (whole percent). -100 = free; 200 = triple. */
export const PERCENT_MIN = -100;
export const PERCENT_MAX = 200;
/** Largest service amount a rule may hold or produce, in agorot (₪100,000). */
export const SERVICE_MAX_MINOR = 10_000_000;
export const MAX_MODIFIERS = 12;

const int = (min: number, max: number) => z.number().int().min(min).max(max);

export const PriceAdjust = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('flat'), amountMinor: int(-SERVICE_MAX_MINOR, SERVICE_MAX_MINOR) }).strict(),
  z.object({ mode: z.literal('percent'), percent: int(PERCENT_MIN, PERCENT_MAX) }).strict(),
]);
export type PriceAdjust = z.infer<typeof PriceAdjust>;

export const MinorModifier = z.object({ kind: z.literal('minor'), underAge: int(1, 21), adjust: PriceAdjust }).strict();
export const GroupSizeModifier = z.object({ kind: z.literal('group_size'), minTravelers: int(2, 50), adjust: PriceAdjust }).strict();
export const UrgentModifier = z.object({ kind: z.literal('urgent'), adjust: PriceAdjust }).strict();
export const PriceModifier = z.discriminatedUnion('kind', [MinorModifier, GroupSizeModifier, UrgentModifier]);
export type PriceModifier = z.infer<typeof PriceModifier>;

/** What an admin edits: the stored part of a rule. */
export const ServiceRuleInput = z.object({
  baseMinor: int(0, SERVICE_MAX_MINOR),
  per: z.enum(['traveler', 'order']),
  modifiers: z.array(PriceModifier).max(MAX_MODIFIERS),
}).strict();
export type ServiceRuleInput = z.infer<typeof ServiceRuleInput>;

/** A rule as the quote uses it: the stored part plus where it came from. */
export interface ServiceRule extends ServiceRuleInput {
  currency: 'ILS';
  /** `config` = the country file's `fees.service` (no admin rule yet); `admin` = saved in the back office. */
  source: 'config' | 'admin';
  /** True while the amount is illustrative. A rule saved by an admin is never a placeholder. */
  placeholder: boolean;
  /** Stored rule id and version (null for the config fallback). */
  ruleId: string | null;
  version: number | null;
}

/** The fallback rule: the country config's `fees.service`, no modifiers, placeholder as the config says. */
export function serviceRuleFromConfig(config: { fees: { service: { amount: number; per: 'traveler' | 'order'; placeholder: boolean } } }): ServiceRule {
  const s = config.fees.service;
  return { baseMinor: s.amount, per: s.per, modifiers: [], currency: 'ILS', source: 'config', placeholder: s.placeholder, ruleId: null, version: null };
}

// ---------------------------------------------------------------- per-kind definitions

interface UnitFacts {
  /** Age in completed years on the arrival date; null = unknown (priced as an adult). */
  ageOnArrival: number | null;
  travelers: number;
  urgent: boolean;
}

interface ModifierDef<M extends PriceModifier> {
  /** Position in the stacking order (lower first). */
  order: number;
  sign: 'any' | 'nonnegative' | 'nonpositive';
  perOrderAllowed: boolean;
  /** Tier key: modifiers of one kind must differ on it. Null = at most one of the kind. */
  tierKey: ((m: M) => number) | null;
  applies(m: M, f: UnitFacts): boolean;
  /** Among applicable tiers, the one that wins (lower score wins). */
  score(m: M): number;
}

type Defs = { [K in PriceModifierKind]: ModifierDef<Extract<PriceModifier, { kind: K }>> };

export const MODIFIER_DEFS: Defs = {
  minor: {
    order: 1, sign: 'any', perOrderAllowed: false,
    tierKey: (m) => m.underAge,
    applies: (m, f) => f.ageOnArrival !== null && f.ageOnArrival < m.underAge,
    score: (m) => m.underAge, // youngest tier that fits
  },
  group_size: {
    order: 2, sign: 'nonpositive', perOrderAllowed: false,
    tierKey: (m) => m.minTravelers,
    applies: (m, f) => f.travelers >= m.minTravelers,
    score: (m) => -m.minTravelers, // highest tier reached
  },
  urgent: {
    order: 3, sign: 'nonnegative', perOrderAllowed: true,
    tierKey: null,
    applies: (_m, f) => f.urgent,
    score: () => 0,
  },
};

const defOf = (m: PriceModifier): ModifierDef<PriceModifier> => MODIFIER_DEFS[m.kind] as unknown as ModifierDef<PriceModifier>;

// ---------------------------------------------------------------- arithmetic

/** `value * percent / 100`, rounded half away from zero, exact. */
export function percentOf(value: number, percent: number): number {
  if (!Number.isSafeInteger(value) || !Number.isInteger(percent)) throw new RangeError('percentOf needs integers');
  const n = BigInt(value) * BigInt(percent);
  const neg = n < 0n;
  const a = neg ? -n : n;
  const r = (a * 2n + 100n) / 200n; // half up on the magnitude
  return Number(neg ? -r : r);
}

export function adjustAmount(adjust: PriceAdjust, baseMinor: number): number {
  return adjust.mode === 'flat' ? adjust.amountMinor : percentOf(baseMinor, adjust.percent);
}

// ---------------------------------------------------------------- validation

export interface RuleIssue {
  path: string;
  code: 'invalid' | 'needs_per_traveler' | 'sign' | 'duplicate' | 'negative_total' | 'too_large';
  message: string;
}

/** The modifiers that apply to one unit, one per kind, in stacking order. */
function effective(modifiers: readonly PriceModifier[], f: UnitFacts): PriceModifier[] {
  const best = new Map<PriceModifierKind, PriceModifier>();
  for (const m of modifiers) {
    const d = defOf(m);
    if (!d.applies(m, f)) continue;
    const cur = best.get(m.kind);
    if (!cur || d.score(m) < d.score(cur)) best.set(m.kind, m);
  }
  return [...best.values()].sort((a, b) => defOf(a).order - defOf(b).order);
}

/**
 * Check a rule an admin wants to save. Amounts are integers (Zod), percents bounded, signs per kind, no
 * duplicate tier, minor/group need a per-traveler base, and no combination of modifiers can make a unit's
 * total negative or larger than `SERVICE_MAX_MINOR`.
 */
export function validateServiceRule(input: unknown): { ok: true; rule: ServiceRuleInput } | { ok: false; issues: RuleIssue[] } {
  const parsed = ServiceRuleInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), code: 'invalid' as const, message: i.message })) };
  }
  const rule = parsed.data;
  const issues: RuleIssue[] = [];
  const seen = new Map<string, number>();
  rule.modifiers.forEach((m, i) => {
    const d = defOf(m);
    const path = `modifiers.${i}`;
    if (rule.per === 'order' && !d.perOrderAllowed) issues.push({ path, code: 'needs_per_traveler', message: `${m.kind} needs a per-traveler base` });
    const signed = m.adjust.mode === 'flat' ? m.adjust.amountMinor : m.adjust.percent;
    if (d.sign === 'nonnegative' && signed < 0) issues.push({ path: `${path}.adjust`, code: 'sign', message: `${m.kind} can only add to the fee` });
    if (d.sign === 'nonpositive' && signed > 0) issues.push({ path: `${path}.adjust`, code: 'sign', message: `${m.kind} can only reduce the fee` });
    const key = `${m.kind}:${d.tierKey ? d.tierKey(m) : ''}`;
    if (seen.has(key)) issues.push({ path, code: 'duplicate', message: `${m.kind} is listed twice${d.tierKey ? ' for the same threshold' : ''}` });
    seen.set(key, i);
  });
  if (issues.length === 0) {
    // Every reachable combination: one tier (or none) of each kind.
    const byKind = PRICE_MODIFIER_KINDS.map((k) => [null, ...rule.modifiers.filter((m) => m.kind === k)]);
    const combos = byKind.reduce<Array<PriceModifier[]>>((acc, opts) => acc.flatMap((c) => opts.map((o) => (o ? [...c, o] : c))), [[]]);
    for (const c of combos) {
      const total = c.reduce((s, m) => s + adjustAmount(m.adjust, rule.baseMinor), rule.baseMinor);
      const names = c.map((m) => m.kind).join(' + ') || 'base';
      if (total < 0) { issues.push({ path: 'modifiers', code: 'negative_total', message: `${names} would make the fee negative` }); break; }
      if (total > SERVICE_MAX_MINOR) { issues.push({ path: 'modifiers', code: 'too_large', message: `${names} would exceed the largest allowed fee` }); break; }
    }
  }
  return issues.length ? { ok: false, issues } : { ok: true, rule };
}

// ---------------------------------------------------------------- calculator

/** One explained sub-line of a service fee line. The sub-lines of a line add up to its amount. */
export interface ServiceComponent {
  code: 'base' | PriceModifierKind | 'floor';
  amountMinor: number;
  /** How the amount was found, for receipts and the back office. */
  basis: { mode: 'flat' } | { mode: 'percent'; percent: number; ofMinor: number } | { mode: 'base'; per: 'traveler' | 'order' } | { mode: 'floor' };
  /** The modifier's threshold, where it has one. */
  underAge?: number;
  minTravelers?: number;
  /** English explanation (apps may translate from the structured fields). */
  explain: string;
}

const ils = (minor: number): string => `${minor < 0 ? '-' : ''}₪${(Math.abs(minor) / 100).toFixed(2)}`;

function explain(c: Omit<ServiceComponent, 'explain'>): string {
  const how = c.basis.mode === 'percent' ? ` (${c.basis.percent > 0 ? '+' : ''}${c.basis.percent}% of ${ils(c.basis.ofMinor)})` : '';
  switch (c.code) {
    case 'base': return `Service fee${c.basis.mode === 'base' && c.basis.per === 'order' ? ' per order' : ' per traveler'}`;
    case 'minor': return `Traveler under ${c.underAge} on arrival${how}`;
    case 'group_size': return `Group of ${c.minTravelers} or more travelers${how}`;
    case 'urgent': return `Urgent track${how}`;
    case 'floor': return 'Fee cannot go below zero';
  }
}

export interface ServiceUnitInput {
  ageOnArrival: number | null;
  travelers: number;
  urgent: boolean;
}

/** Price one unit (a traveler, or the whole order for a per-order rule) with its explained sub-lines. */
export function priceServiceUnit(rule: Pick<ServiceRule, 'baseMinor' | 'per' | 'modifiers'>, f: ServiceUnitInput): { amountMinor: number; components: ServiceComponent[] } {
  const parts: Array<Omit<ServiceComponent, 'explain'>> = [{ code: 'base', amountMinor: rule.baseMinor, basis: { mode: 'base', per: rule.per } }];
  const mods = rule.per === 'order' ? rule.modifiers.filter((m) => defOf(m).perOrderAllowed) : rule.modifiers;
  for (const m of effective(mods, f)) {
    const amountMinor = adjustAmount(m.adjust, rule.baseMinor);
    parts.push({
      code: m.kind, amountMinor,
      basis: m.adjust.mode === 'flat' ? { mode: 'flat' } : { mode: 'percent', percent: m.adjust.percent, ofMinor: rule.baseMinor },
      ...(m.kind === 'minor' ? { underAge: m.underAge } : {}),
      ...(m.kind === 'group_size' ? { minTravelers: m.minTravelers } : {}),
    });
  }
  let total = parts.reduce((s, p) => s + p.amountMinor, 0);
  if (total < 0) {
    parts.push({ code: 'floor', amountMinor: -total, basis: { mode: 'floor' } });
    total = 0;
  }
  if (!Number.isSafeInteger(total)) throw new RangeError('service amount out of range');
  return { amountMinor: total, components: parts.map((p) => ({ ...p, explain: explain(p) })) };
}

/**
 * PLACEHOLDER (Tal to decide, docs/squads/pricing/ASSUMPTIONS.md): our filing promise for an order on the
 * government's urgent track, in working hours after payment. The country's own `timing.filingPromiseHours`
 * applies when it is shorter. Not in `policy.ts` (commander-owned); it lives with the pricing rules.
 */
export const URGENT_TRACK_FILING_PROMISE_HOURS = 4;

/** Our filing promise (working hours after payment) for an order on the standard or the urgent track. */
export function filingPromiseHoursFor(timing: { filingPromiseHours: number }, urgentTrack: boolean): number {
  return urgentTrack ? Math.min(timing.filingPromiseHours, URGENT_TRACK_FILING_PROMISE_HOURS) : timing.filingPromiseHours;
}

/** True when the rule has an urgent modifier (an extra service amount on the urgent track). */
export const offersUrgent = (rule: Pick<ServiceRule, 'modifiers'>): boolean => rule.modifiers.some((m) => m.kind === 'urgent');
