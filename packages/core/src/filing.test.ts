import { describe, expect, it } from 'vitest';
import { orderTravelerCount, planFilings } from './filing';
import { fixtureFamily, fixtureGroup, fixturePerson } from './fixtures';

describe('filing planner', () => {
  const refs = ['a', 'b', 'c', 'd'];
  it('family: one filing for the whole order', () => {
    const f = planFilings(fixtureFamily, refs);
    expect(f.map((x) => x.travelerRefs)).toEqual([refs]);
    expect(f[0]!.unit).toBe('family');
  });
  it('family larger than maxGroup: filings of consecutive travelers, the first of each leads', () => {
    const capped = { portal: { ...fixtureFamily.portal, maxGroup: 3 } };
    expect(planFilings(capped, refs).map((x) => [x.position, x.unit, x.travelerRefs])).toEqual([[0, 'family', ['a', 'b', 'c']], [1, 'family', ['d']]]);
    expect(planFilings(capped, refs.slice(0, 3))).toHaveLength(1);
  });
  it('an order holds 1 to 50 travelers; anything else reads as 1', () => {
    expect([1, 11, 50].map(orderTravelerCount)).toEqual([1, 11, 50]);
    expect([0, 51, 2.5, Number.NaN].map(orderTravelerCount)).toEqual([1, 1, 1, 1]);
  });
  it('group: one filing per group of up to maxGroup', () => {
    expect(planFilings(fixtureGroup, refs).map((x) => x.travelerRefs)).toEqual([['a', 'b', 'c'], ['d']]);
    expect(planFilings(fixtureGroup, ['a', 'b'])).toHaveLength(1);
  });
  it('person: one filing per traveler', () => {
    expect(planFilings(fixturePerson, refs).map((x) => x.travelerRefs)).toEqual([['a'], ['b'], ['c'], ['d']]);
  });
  it('copies the portal steps, in order, to every filing with the by-hand flag', () => {
    for (const f of planFilings(fixturePerson, refs)) {
      expect(f.steps.map((s) => [s.position, s.key, s.byHand])).toEqual([
        [0, 'fillForm', false],
        [1, 'captcha', true],
        [2, 'declaration', true],
        [3, 'payFee', true],
        [4, 'finalSubmit', true],
      ]);
      expect(f.steps[4]).toMatchObject({ kind: 'finalSubmit', label: 'Final submit' });
    }
    expect(planFilings(fixturePerson, [])).toEqual([]);
  });
});
