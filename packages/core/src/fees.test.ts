import { describe, expect, it } from 'vitest';
import { convertToIls, quoteOrder, QuoteError, resolveTrack } from './fees';
import { filingPromiseHoursFor, URGENT_TRACK_FILING_PROMISE_HOURS } from './pricing';
import { FIXTURE_FX, fixtureFamily, fixtureGroup, fixturePerson } from './fixtures';

const adult = (ref: string) => ({ ref, nationality: 'ISR', dateOfBirth: '1990-01-01' });

describe('convertToIls', () => {
  it('converts minor units exactly and rounds half up', () => {
    expect(convertToIls(2500, 'USD', FIXTURE_FX).amountMinor).toBe(9250); // $25.00 * 3.70
    expect(convertToIls(1, 'USD', [{ from: 'USD', to: 'ILS', rate: '3.705', source: 't', asOf: 't' }]).amountMinor).toBe(4); // 3.705 agorot
    expect(convertToIls(1, 'USD', [{ from: 'USD', to: 'ILS', rate: '3.5', source: 't', asOf: 't' }]).amountMinor).toBe(4); // 3.5 → 4
    expect(convertToIls(1, 'USD', [{ from: 'USD', to: 'ILS', rate: '3.49', source: 't', asOf: 't' }]).amountMinor).toBe(3);
  });
  it('handles currencies with no minor unit', () => {
    expect(convertToIls(625000, 'VND', [{ from: 'VND', to: 'ILS', rate: '0.00014', source: 't', asOf: 't' }]).amountMinor).toBe(8750);
  });
  it('needs no rate for ILS or for zero', () => {
    expect(convertToIls(500, 'ILS', [])).toEqual({ amountMinor: 500, rate: null });
    expect(convertToIls(0, 'USD', [])).toEqual({ amountMinor: 0, rate: null });
  });
  it('refuses a missing or malformed rate and non-integers', () => {
    expect(() => convertToIls(100, 'EUR', FIXTURE_FX)).toThrow(QuoteError);
    expect(() => convertToIls(100, 'USD', [{ from: 'USD', to: 'ILS', rate: '3,7', source: 't', asOf: 't' }])).toThrow(/fx_rate_invalid/);
    expect(() => convertToIls(1.5, 'USD', FIXTURE_FX)).toThrow(RangeError);
  });
});

describe('quoteOrder', () => {
  it('per traveler: one government line and one service line per traveler, never merged', () => {
    const q = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [adult('a'), adult('b')], arrivalDate: '2027-01-10', fx: FIXTURE_FX });
    expect(q.lines).toHaveLength(4);
    for (const ref of ['a', 'b']) {
      expect(q.lines.filter((l) => l.travelerRef === ref).map((l) => l.kind).sort()).toEqual(['government_fee', 'service_fee']);
    }
    expect(new Set(q.lines.map((l) => l.kind))).toEqual(new Set(['government_fee', 'service_fee']));
    expect(q.totals).toEqual({ governmentFeeMinor: 18500, serviceFeeMinor: 25800, totalMinor: 44300 });
    expect(q.governmentOriginal).toEqual([{ currency: 'USD', amountMinor: 5000 }]);
    expect(q.fx).toEqual([FIXTURE_FX[0]]);
    expect(q.lines.every((l) => l.currency === 'ILS' && Number.isInteger(l.amountMinor))).toBe(true);
  });

  it('child price applies to travelers under the age on arrival', () => {
    const q = quoteOrder(fixturePerson, {
      productCode: 'evisa-90',
      travelers: [adult('a'), { ref: 'kid', nationality: 'ISR', dateOfBirth: '2015-01-11' }, { ref: 'twelve', nationality: 'ISR', dateOfBirth: '2015-01-10' }],
      arrivalDate: '2027-01-10',
      fx: FIXTURE_FX,
    });
    const gov = (ref: string) => q.lines.find((l) => l.travelerRef === ref && l.kind === 'government_fee')!;
    expect(gov('kid')).toMatchObject({ child: true, original: { amountMinor: 1000, currency: 'USD' }, amountMinor: 3700 });
    // Turns 12 on the arrival day: adult price.
    expect(gov('twelve')).toMatchObject({ child: false, original: { amountMinor: 2500, currency: 'USD' } });
    expect(gov('a').child).toBe(false);
    // The service fee has no child price.
    expect(q.lines.filter((l) => l.kind === 'service_fee').every((l) => l.amountMinor === 12900)).toBe(true);
  });

  it('government age bands: youngest fitting band by age on arrival, one explained line each', () => {
    const q = quoteOrder(fixturePerson, {
      productCode: 'evisa-90-urgent',
      travelers: [
        adult('a'),
        { ref: 'baby', nationality: 'ISR', dateOfBirth: '2025-06-01' }, // 1 on arrival
        { ref: 'two', nationality: 'ISR', dateOfBirth: '2025-01-10' }, // turns 2 on arrival: next band
        { ref: 'kid', nationality: 'ISR', dateOfBirth: '2015-01-11' }, // 11
        { ref: 'twelve', nationality: 'ISR', dateOfBirth: '2015-01-10' }, // 12: adult
        { ref: 'stated', nationality: 'ISR', ageOnArrival: 0 },
      ],
      arrivalDate: '2027-01-10',
      fx: FIXTURE_FX,
    });
    const gov = (ref: string) => q.lines.find((l) => l.travelerRef === ref && l.kind === 'government_fee')!;
    expect(gov('a')).toMatchObject({ child: false, original: { amountMinor: 6000 } });
    expect(gov('a').ageBand).toBeUndefined();
    expect(gov('baby')).toMatchObject({ child: true, ageBand: { underAge: 2 }, original: { amountMinor: 0 }, amountMinor: 0 });
    expect(gov('two')).toMatchObject({ child: true, ageBand: { underAge: 12 }, original: { amountMinor: 3000 }, amountMinor: 11100 });
    expect(gov('kid')).toMatchObject({ ageBand: { underAge: 12 }, original: { amountMinor: 3000 } });
    expect(gov('twelve')).toMatchObject({ child: false, original: { amountMinor: 6000 } });
    expect(gov('stated').ageBand).toEqual({ underAge: 2 });
    expect(q.lines.every((l) => l.amountMinor >= 0)).toBe(true);
    // The old single `child` field still prices as one band.
    const old = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [{ ref: 'k', nationality: 'ISR', ageOnArrival: 5 }], fx: FIXTURE_FX });
    expect(old.lines[0]).toMatchObject({ child: true, ageBand: { underAge: 12 }, original: { amountMinor: 1000 } });
  });

  it('urgent switches the filed product and the government fee to the urgent track; the service fee stays its own line', () => {
    const std = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [adult('a')], arrivalDate: '2027-01-10', fx: FIXTURE_FX });
    const urg = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [adult('a')], arrivalDate: '2027-01-10', fx: FIXTURE_FX, urgent: true });
    expect(std.productCode).toBe('evisa-90');
    expect(std.government.track).toBe('standard');
    expect(urg.productCode).toBe('evisa-90-urgent');
    expect(urg.government).toEqual({ track: 'urgent', standardProductCode: 'evisa-90', urgentProductCode: 'evisa-90-urgent' });
    expect(urg.lines.find((l) => l.kind === 'government_fee')!.original).toEqual({ amountMinor: 6000, currency: 'USD' });
    expect(urg.lines.find((l) => l.kind === 'service_fee')!.amountMinor).toBe(12900);
    expect(urg.lines.map((l) => l.kind)).toEqual(['government_fee', 'service_fee']);
    // Naming the urgent product is the same as asking for urgent; urgent: false goes back to standard.
    expect(quoteOrder(fixturePerson, { productCode: 'evisa-90-urgent', travelers: [adult('a')], fx: FIXTURE_FX }).productCode).toBe('evisa-90-urgent');
    expect(quoteOrder(fixturePerson, { productCode: 'evisa-90-urgent', travelers: [adult('a')], fx: FIXTURE_FX, urgent: false }).productCode).toBe('evisa-90');
    expect(resolveTrack(fixtureFamily, 'tourist-30', true)).toEqual({ productCode: 'tourist-30', track: 'standard', standardProductCode: 'tourist-30', urgentProductCode: null });
    expect(() => resolveTrack(fixtureFamily, 'nope')).toThrow(/unknown_product/);
  });

  it('urgent filing promise: the shorter of the country promise and the urgent-track constant', () => {
    expect(filingPromiseHoursFor({ filingPromiseHours: 16 }, false)).toBe(16);
    expect(filingPromiseHoursFor({ filingPromiseHours: 16 }, true)).toBe(Math.min(16, URGENT_TRACK_FILING_PROMISE_HOURS));
    expect(filingPromiseHoursFor({ filingPromiseHours: 1 }, true)).toBe(1);
  });

  it('unknown date of birth means adult price', () => {
    const q = quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [{ ref: 'a', nationality: 'ISR' }], arrivalDate: '2027-01-10', fx: FIXTURE_FX });
    expect(q.totals.governmentFeeMinor).toBe(9250);
  });

  it('per filing: the lead carries the government fee, the others get zero lines', () => {
    const q = quoteOrder(fixtureFamily, { productCode: 'tourist-30', travelers: [adult('a'), adult('b'), adult('c')], fx: FIXTURE_FX });
    const gov = q.lines.filter((l) => l.kind === 'government_fee');
    expect(gov.map((l) => l.amountMinor)).toEqual([28582, 0, 0]); // 770.00 MAD * 0.3712 = 285.824
    expect(gov.map((l) => l.carriesFee)).toEqual([true, false, false]);
    expect(gov.every((l) => l.basis === 'filing')).toBe(true);
    expect(q.totals.governmentFeeMinor).toBe(28582);
    expect(q.totals.serviceFeeMinor).toBe(3 * 14900);
  });

  it('zero government fee still produces a government line of zero, and needs no exchange rate', () => {
    const q = quoteOrder(fixtureGroup, { productCode: 'eta-30', travelers: [adult('a'), adult('b')], fx: [] });
    const gov = q.lines.filter((l) => l.kind === 'government_fee');
    expect(gov).toHaveLength(2);
    expect(gov.every((l) => l.amountMinor === 0 && l.original.amountMinor === 0)).toBe(true);
    expect(q.fx).toEqual([]);
    // Service fee per order: carried by the first traveler.
    expect(q.lines.filter((l) => l.kind === 'service_fee').map((l) => l.amountMinor)).toEqual([9900, 0]);
    expect(q.totals).toEqual({ governmentFeeMinor: 0, serviceFeeMinor: 9900, totalMinor: 9900 });
    expect(q.servicePlaceholder).toBe(true);
  });

  it('refuses bad input', () => {
    expect(() => quoteOrder(fixturePerson, { productCode: 'nope', travelers: [adult('a')], fx: FIXTURE_FX })).toThrow(/unknown_product/);
    expect(() => quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [], fx: FIXTURE_FX })).toThrow(/no_travelers/);
    expect(() => quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [{ ref: 'a', nationality: 'FRA' }], fx: FIXTURE_FX })).toThrow(/nationality_not_served/);
    expect(() => quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [adult('a'), adult('a')], fx: FIXTURE_FX })).toThrow(/duplicate_traveler/);
    expect(() => quoteOrder(fixturePerson, { productCode: 'evisa-90', travelers: [adult('a')], fx: [] })).toThrow(/fx_rate_missing/);
  });
  it('refuses a conversion that leaves the safe integer range (review N2)', () => {
    expect(() => convertToIls(Number.MAX_SAFE_INTEGER, 'USD', [{ from: 'USD', to: 'ILS', rate: '99999999', source: 't', asOf: '2026-11-29' }])).toThrow(RangeError);
  });
});
