import { describe, expect, it } from 'vitest';
import { planFilings } from './filing';
import { fixtureFamily, fixtureGroup, fixturePerson } from './fixtures';

describe('filing planner', () => {
  const refs = ['a', 'b', 'c', 'd'];
  it('family: one filing for the whole order', () => {
    const f = planFilings(fixtureFamily, refs);
    expect(f.map((x) => x.travelerRefs)).toEqual([refs]);
    expect(f[0]!.unit).toBe('family');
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
