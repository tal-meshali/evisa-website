import { describe, expect, it } from 'vitest';
import { quoteOrder } from './fees';
import { FIXTURE_FX, fixtureFamily, fixtureGroup, fixturePerson } from './fixtures';
import {
  MODIFIER_DEFS, percentOf, priceServiceUnit, PRICE_MODIFIER_KINDS, serviceRuleFromConfig, validateServiceRule,
  type ServiceRule, type ServiceRuleInput,
} from './pricing';

const rule = (r: ServiceRuleInput, extra: Partial<ServiceRule> = {}): ServiceRule => ({ ...r, currency: 'ILS', source: 'admin', placeholder: false, ruleId: 'r1', version: 3, ...extra });
const adult = { ageOnArrival: 40, travelers: 1, urgent: false };

describe('percentOf: exact, half away from zero', () => {
  it('rounds halves away from zero and keeps integers', () => {
    expect(percentOf(12900, 10)).toBe(1290);
    expect(percentOf(12345, 10)).toBe(1235); // 1234.5 → 1235
    expect(percentOf(12345, -10)).toBe(-1235); // -1234.5 → -1235
    expect(percentOf(12344, 10)).toBe(1234); // 1234.4
    expect(percentOf(1, 50)).toBe(1); // 0.5 → 1
    expect(percentOf(1, -50)).toBe(-1);
    expect(percentOf(1, 49)).toBe(0);
    expect(percentOf(0, 200)).toBe(0);
  });
  it('refuses non-integers', () => {
    expect(() => percentOf(1.5, 10)).toThrow(RangeError);
    expect(() => percentOf(100, 10.5)).toThrow(RangeError);
  });
});

describe('priceServiceUnit', () => {
  const r: ServiceRuleInput = {
    baseMinor: 10000, per: 'traveler',
    modifiers: [
      { kind: 'urgent', adjust: { mode: 'percent', percent: 50 } },
      { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -50 } },
      { kind: 'minor', underAge: 2, adjust: { mode: 'percent', percent: -100 } },
      { kind: 'group_size', minTravelers: 3, adjust: { mode: 'flat', amountMinor: -500 } },
      { kind: 'group_size', minTravelers: 5, adjust: { mode: 'flat', amountMinor: -1000 } },
    ],
  };
  it('base only for an adult alone', () => {
    const p = priceServiceUnit(r, adult);
    expect(p.amountMinor).toBe(10000);
    expect(p.components.map((c) => c.code)).toEqual(['base']);
  });
  it('flat vs percent: percent is of the base, flat is the amount', () => {
    const flat = priceServiceUnit({ baseMinor: 10000, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 3000 } }] }, { ...adult, urgent: true });
    const pct = priceServiceUnit({ baseMinor: 10000, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'percent', percent: 30 } }] }, { ...adult, urgent: true });
    expect(flat.amountMinor).toBe(13000);
    expect(pct.amountMinor).toBe(13000);
    expect(flat.components[1]).toMatchObject({ code: 'urgent', amountMinor: 3000, basis: { mode: 'flat' } });
    expect(pct.components[1]).toMatchObject({ code: 'urgent', amountMinor: 3000, basis: { mode: 'percent', percent: 30, ofMinor: 10000 } });
  });
  it('stacking order is base, minor, group_size, urgent; every percent is of the base', () => {
    const p = priceServiceUnit(r, { ageOnArrival: 8, travelers: 3, urgent: true });
    expect(p.components.map((c) => [c.code, c.amountMinor])).toEqual([['base', 10000], ['minor', -5000], ['group_size', -500], ['urgent', 5000]]);
    expect(p.amountMinor).toBe(9500);
    expect(p.components.reduce((s, c) => s + c.amountMinor, 0)).toBe(p.amountMinor);
    // Same rule with the modifiers listed in another order gives the same lines.
    const shuffled = priceServiceUnit({ ...r, modifiers: [...r.modifiers].reverse() }, { ageOnArrival: 8, travelers: 3, urgent: true });
    expect(shuffled).toEqual(p);
  });
  it('minor tiers: the youngest tier that fits wins; age is on arrival, the birthday counts', () => {
    expect(priceServiceUnit(r, { ...adult, ageOnArrival: 1 }).components[1]).toMatchObject({ code: 'minor', underAge: 2, amountMinor: -10000 });
    expect(priceServiceUnit(r, { ...adult, ageOnArrival: 11 }).components[1]).toMatchObject({ code: 'minor', underAge: 12 });
    expect(priceServiceUnit(r, { ...adult, ageOnArrival: 12 }).components.map((c) => c.code)).toEqual(['base']);
    expect(priceServiceUnit(r, { ...adult, ageOnArrival: null }).components.map((c) => c.code)).toEqual(['base']);
  });
  it('group tiers: the highest tier reached wins', () => {
    expect(priceServiceUnit(r, { ...adult, travelers: 2 }).amountMinor).toBe(10000);
    expect(priceServiceUnit(r, { ...adult, travelers: 4 }).amountMinor).toBe(9500);
    expect(priceServiceUnit(r, { ...adult, travelers: 9 }).components[1]).toMatchObject({ code: 'group_size', minTravelers: 5, amountMinor: -1000 });
  });
  it('never negative: a floor sub-line backs up validation', () => {
    const p = priceServiceUnit({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 12, adjust: { mode: 'flat', amountMinor: -5000 } }] }, { ...adult, ageOnArrival: 3 });
    expect(p.amountMinor).toBe(0);
    expect(p.components.map((c) => [c.code, c.amountMinor])).toEqual([['base', 1000], ['minor', -5000], ['floor', 4000]]);
  });
  it('a per-order rule ignores minor and group modifiers', () => {
    const p = priceServiceUnit({ baseMinor: 9900, per: 'order', modifiers: r.modifiers }, { ageOnArrival: 3, travelers: 9, urgent: true });
    expect(p.components.map((c) => c.code)).toEqual(['base', 'urgent']);
    expect(p.amountMinor).toBe(9900 + 4950);
  });
  it('every sub-line is explained', () => {
    const p = priceServiceUnit(r, { ageOnArrival: 8, travelers: 3, urgent: true });
    expect(p.components.map((c) => c.explain)).toEqual([
      'Service fee per traveler', 'Traveler under 12 on arrival (-50% of ₪100.00)', 'Group of 3 or more travelers', 'Urgent track (+50% of ₪100.00)',
    ]);
  });
});

describe('validateServiceRule', () => {
  const ok = (r: unknown) => validateServiceRule(r).ok;
  const codes = (r: unknown) => { const v = validateServiceRule(r); return v.ok ? [] : v.issues.map((i) => i.code); };
  it('accepts a sensible rule', () => {
    expect(ok({ baseMinor: 14900, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 5000 } }, { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -50 } }] })).toBe(true);
    expect(ok({ baseMinor: 0, per: 'order', modifiers: [] })).toBe(true);
  });
  it('amounts must be integers, percents bounded', () => {
    expect(codes({ baseMinor: 149.5, per: 'traveler', modifiers: [] })).toEqual(['invalid']);
    expect(codes({ baseMinor: -1, per: 'traveler', modifiers: [] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'percent', percent: 201 } }] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -101 } }] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'percent', percent: 12.5 } }] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 1.5 } }] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [{ kind: 'bogus' }] })).toEqual(['invalid']);
    expect(codes({ baseMinor: 100, per: 'traveler', modifiers: [], extra: 1 })).toEqual(['invalid']);
  });
  it('signs per kind: urgent adds, group reduces, minor either way', () => {
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: -1 } }] })).toEqual(['sign']);
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'group_size', minTravelers: 3, adjust: { mode: 'percent', percent: 5 } }] })).toEqual(['sign']);
    expect(ok({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 3, adjust: { mode: 'flat', amountMinor: 500 } }] })).toBe(true);
  });
  it('minor and group need a per-traveler base', () => {
    expect(codes({ baseMinor: 1000, per: 'order', modifiers: [{ kind: 'minor', underAge: 3, adjust: { mode: 'flat', amountMinor: -100 } }] })).toEqual(['needs_per_traveler']);
    expect(ok({ baseMinor: 1000, per: 'order', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 100 } }] })).toBe(true);
  });
  it('no duplicate kinds or tiers', () => {
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 1 } }, { kind: 'urgent', adjust: { mode: 'flat', amountMinor: 2 } }] })).toEqual(['duplicate']);
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 3, adjust: { mode: 'flat', amountMinor: -1 } }, { kind: 'minor', underAge: 3, adjust: { mode: 'flat', amountMinor: -2 } }] })).toEqual(['duplicate']);
  });
  it('refuses any combination that would make the fee negative', () => {
    // Each alone is fine; a child in a group of 3 would go below zero.
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [
      { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -100 } },
      { kind: 'group_size', minTravelers: 3, adjust: { mode: 'flat', amountMinor: -1 } },
    ] })).toEqual(['negative_total']);
    expect(codes({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 12, adjust: { mode: 'flat', amountMinor: -1001 } }] })).toEqual(['negative_total']);
    expect(ok({ baseMinor: 1000, per: 'traveler', modifiers: [{ kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -100 } }] })).toBe(true);
  });
  it('every kind has a definition with a distinct stacking position', () => {
    expect(Object.keys(MODIFIER_DEFS).sort()).toEqual([...PRICE_MODIFIER_KINDS].sort());
    expect(new Set(PRICE_MODIFIER_KINDS.map((k) => MODIFIER_DEFS[k].order)).size).toBe(PRICE_MODIFIER_KINDS.length);
  });
});

describe('quoteOrder with a service rule', () => {
  const r = rule({
    baseMinor: 20000, per: 'traveler',
    modifiers: [
      { kind: 'urgent', adjust: { mode: 'flat', amountMinor: 7500 } },
      { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -25 } },
      { kind: 'group_size', minTravelers: 3, adjust: { mode: 'percent', percent: -10 } },
    ],
  });
  const travelers = [
    { ref: 'a', nationality: 'ISR', dateOfBirth: '1990-01-01' },
    { ref: 'kid', nationality: 'ISR', dateOfBirth: '2015-01-11' }, // 11 on 2027-01-10
    { ref: 'twelve', nationality: 'ISR', dateOfBirth: '2015-01-10' }, // 12 on arrival: adult
  ];
  it('minors by age on the arrival date, group discount, urgent; government lines untouched', () => {
    const base = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers, arrivalDate: '2027-01-10', fx: FIXTURE_FX, urgent: true });
    const q = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers, arrivalDate: '2027-01-10', fx: FIXTURE_FX, serviceRule: r, urgent: true });
    const svc = (ref: string) => q.lines.find((l) => l.travelerRef === ref && l.kind === 'service_fee')!;
    expect(svc('a').amountMinor).toBe(20000 - 2000 + 7500);
    expect(svc('kid').amountMinor).toBe(20000 - 5000 - 2000 + 7500);
    expect(svc('twelve').amountMinor).toBe(25500);
    expect(svc('kid').components!.map((c) => c.code)).toEqual(['base', 'minor', 'group_size', 'urgent']);
    // Ground rule 2: the government lines are exactly the same with or without the rule.
    expect(q.lines.filter((l) => l.kind === 'government_fee')).toEqual(base.lines.filter((l) => l.kind === 'government_fee'));
    expect(q.lines.filter((l) => l.kind === 'government_fee').every((l) => l.components === undefined)).toBe(true);
    expect(q.totals.governmentFeeMinor).toBe(base.totals.governmentFeeMinor);
    expect(q.totals.serviceFeeMinor).toBe(25500 + 20500 + 25500);
    expect(q.totals.totalMinor).toBe(q.totals.governmentFeeMinor + q.totals.serviceFeeMinor);
    expect(q.servicePlaceholder).toBe(false);
    expect(q.serviceRule).toEqual({ source: 'admin', ruleId: 'r1', version: 3, per: 'traveler', urgentOffered: true, urgentApplied: true });
  });
  it('without an arrival date or a date of birth the traveler is priced as an adult; ageOnArrival works too', () => {
    const q = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [{ ref: 'a', nationality: 'ISR', dateOfBirth: '2020-01-01' }], fx: FIXTURE_FX, serviceRule: r });
    expect(q.totals.serviceFeeMinor).toBe(20000);
    const p = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [{ ref: 'a', nationality: 'ISR', ageOnArrival: 5 }], fx: FIXTURE_FX, serviceRule: r });
    expect(p.totals.serviceFeeMinor).toBe(15000);
  });
  it('urgent is not priced when the rule offers none', () => {
    const q = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [travelers[0]!], fx: FIXTURE_FX, urgent: true });
    expect(q.totals.serviceFeeMinor).toBe(12900);
    expect(q.serviceRule).toMatchObject({ source: 'config', urgentOffered: false, urgentApplied: false });
    expect(q.servicePlaceholder).toBe(true);
    // The government track still switches: urgent is the government's urgent product, our modifier is optional.
    expect(q.productCode).toBe('evisa-90-urgent');
    expect(q.government).toEqual({ track: 'urgent', standardProductCode: 'evisa-90', urgentProductCode: 'evisa-90-urgent' });
  });
  it('a country without an urgent track offers none: urgent changes nothing, not even with a modifier', () => {
    const plain = quoteOrder(fixtureFamily, { productCode: 'tourist-30', travelers: [travelers[0]!], fx: FIXTURE_FX, serviceRule: r });
    const asked = quoteOrder(fixtureFamily, { productCode: 'tourist-30', travelers: [travelers[0]!], fx: FIXTURE_FX, serviceRule: r, urgent: true });
    expect(asked).toEqual(plain);
    expect(asked.government).toEqual({ track: 'standard', standardProductCode: 'tourist-30', urgentProductCode: null });
    expect(asked.serviceRule.urgentApplied).toBe(false);
  });
  it('per order: the lead carries the fee and its sub-lines, the others a zero line', () => {
    const q = quoteOrder(fixtureGroup, { productCode: 'eta-30', travelers: [travelers[0]!, travelers[1]!], fx: [], urgent: true,
      serviceRule: rule({ baseMinor: 9900, per: 'order', modifiers: [{ kind: 'urgent', adjust: { mode: 'percent', percent: 100 } }] }) });
    const svc = q.lines.filter((l) => l.kind === 'service_fee');
    expect(svc.map((l) => l.amountMinor)).toEqual([19800, 0]);
    expect(svc[0]!.components!.map((c) => c.code)).toEqual(['base', 'urgent']);
    expect(svc[1]!.components).toEqual([]);
  });
  it('the config fallback matches the old fixed fee', () => {
    expect(serviceRuleFromConfig(fixturePerson)).toEqual({ baseMinor: 12900, per: 'traveler', modifiers: [], currency: 'ILS', source: 'config', placeholder: true, ruleId: null, version: null });
  });
});
