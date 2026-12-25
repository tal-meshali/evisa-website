import { describe, expect, it } from 'vitest';
import { getOffered, listCountries, type OfferedCountry } from '@evisa/countries';
import { planFilings } from '@evisa/core';
import { syntheticOrder } from '../test/synthetic-order';
import { buildAssistSheet } from './assist-sheet';
import { planFilingSheets } from './plan';

describe('planFilingSheets', () => {
  it('family (Morocco): one filing, applicant first, the rest beneficiaries', () => {
    const ma = getOffered('MA');
    const order = syntheticOrder(ma, { travelers: 3 });
    const plan = planFilingSheets(ma, order);
    expect(plan).toHaveLength(1);
    expect(plan[0]).toMatchObject({ position: 0, unit: 'family', overflow: false, travelerRefs: ['traveler-1', 'traveler-2', 'traveler-3'] });
    expect(plan[0]!.filingData.travelers.map((t) => t.role)).toEqual(['applicant', 'beneficiary', 'beneficiary']);
    expect(plan[0]!.filingData.documents).toHaveLength(6);
    expect(plan[0]!.filingData.agencyMailbox).toBe(order.agencyMailbox);
  });

  it('group (Sri Lanka): one group of members up to maxGroup', () => {
    const lk = getOffered('LK');
    const plan = planFilingSheets(lk, syntheticOrder(lk, { travelers: 10 }));
    expect(plan).toHaveLength(1);
    expect(plan[0]!.filingData.travelers.every((t) => t.role === 'member')).toBe(true);
    expect(plan[0]!.overflow).toBe(false);
  });

  it('group overflow: 12 travelers become 10 + 2, both marked', () => {
    const lk = getOffered('LK');
    const plan = planFilingSheets(lk, syntheticOrder(lk, { travelers: 12 }));
    expect(plan.map((p) => p.travelerRefs.length)).toEqual([10, 2]);
    expect(plan.map((p) => p.overflow)).toEqual([true, true]);
    expect(plan[1]!.travelerRefs).toEqual(['traveler-11', 'traveler-12']);
    for (const p of plan) expect(() => buildAssistSheet(lk, p.filingData)).not.toThrow();
  });

  it('family overflow: 23 travelers become 10 + 10 + 3, each with its own applicant', () => {
    const ma = getOffered('MA');
    const plan = planFilingSheets(ma, syntheticOrder(ma, { travelers: 23 }));
    expect(plan.map((p) => p.travelerRefs.length)).toEqual([10, 10, 3]);
    expect(plan.every((p) => p.overflow && p.count === 3)).toBe(true);
    expect(plan.map((p) => p.travelerRefs[0])).toEqual(['traveler-1', 'traveler-11', 'traveler-21']);
    for (const p of plan) {
      expect(p.filingData.travelers.map((t) => t.role)).toEqual(p.travelerRefs.map((_, i) => (i === 0 ? 'applicant' : 'beneficiary')));
      expect(p.filingData.documents.every((d) => p.travelerRefs.includes(d.travelerRef))).toBe(true);
    }
    const second = buildAssistSheet(ma, plan[1]!.filingData);
    expect(second.filing).toEqual({ position: 1, count: 3, split: true, leadRef: 'traveler-11', applicantRef: 'traveler-11' });
    expect(second.warnings.join('\n')).toMatch(/family filing 2 of 3, because the portal takes at most 10 .* is its applicant, and it gets its own reference/);
    expect(planFilingSheets(ma, syntheticOrder(ma, { travelers: 10 }))).toHaveLength(1);
  });

  it('the split is exactly core planFilings for every offered config, 1 to 25 travelers (review S6)', () => {
    const offered = listCountries().filter((c): c is OfferedCountry => c.availability === 'offered');
    expect(offered.length).toBeGreaterThanOrEqual(3);
    for (const config of offered)
      for (let n = 1; n <= 25; n++) {
        const order = syntheticOrder(config, { travelers: n });
        const core = planFilings(config, order.travelers.map((t) => t.ref));
        const ours = planFilingSheets(config, order);
        expect(ours.map((p) => [p.position, p.travelerRefs]), `${config.code} with ${n}`).toEqual(core.map((p) => [p.position, p.travelerRefs]));
        expect(ours.every((p) => p.count === core.length && p.unit === config.portal.filingUnit)).toBe(true);
      }
  });

  it('the sheet of each split filing says it was split and who the applicant is (review S6)', () => {
    const lk = getOffered('LK');
    // the reviewer's case: 11 travelers make a group of 10 and a one-member group
    const plan = planFilingSheets(lk, syntheticOrder(lk, { travelers: 11 }));
    expect(plan.map((p) => [p.position, p.count, p.travelerRefs.length])).toEqual([[0, 2, 10], [1, 2, 1]]);
    const sheets = plan.map((p) => buildAssistSheet(lk, p.filingData));
    expect(sheets.map((x) => x.filing)).toEqual([
      { position: 0, count: 2, split: true, leadRef: 'traveler-1', applicantRef: null },
      { position: 1, count: 2, split: true, leadRef: 'traveler-11', applicantRef: null },
    ]);
    expect(sheets[0]!.warnings.join('\n')).toMatch(/group filing 1 of 2, because the portal takes at most 10/);
    expect(sheets[1]!.warnings.join('\n')).toMatch(/one traveler\. Check on the portal whether it must be filed as an individual application/);

    const ma = getOffered('MA');
    const family = buildAssistSheet(ma, planFilingSheets(ma, syntheticOrder(ma, { travelers: 3 }))[0]!.filingData);
    expect(family.filing).toEqual({ position: 0, count: 1, split: false, leadRef: 'traveler-1', applicantRef: 'traveler-1' });
    expect(family.warnings.join('\n')).not.toMatch(/split/);

    const vn = getOffered('VN');
    const persons = planFilingSheets(vn, syntheticOrder(vn, { travelers: 2 })).map((p) => buildAssistSheet(vn, p.filingData).filing);
    expect(persons).toEqual([
      { position: 0, count: 2, split: true, leadRef: 'traveler-1', applicantRef: 'traveler-1' },
      { position: 1, count: 2, split: true, leadRef: 'traveler-2', applicantRef: 'traveler-2' },
    ]);
  });

  it('family without maxGroup: everyone in one file', () => {
    const ma = getOffered('MA');
    const open = { portal: { ...ma.portal, maxGroup: undefined } };
    expect(planFilingSheets(open, syntheticOrder(ma, { travelers: 9 }))).toHaveLength(1);
  });

  it('person (Vietnam): one filing per traveler, each with only its own documents', () => {
    const vn = getOffered('VN');
    const plan = planFilingSheets(vn, syntheticOrder(vn, { travelers: 3 }));
    expect(plan.map((p) => p.travelerRefs)).toEqual([['traveler-1'], ['traveler-2'], ['traveler-3']]);
    expect(plan.every((p) => !p.overflow && p.unit === 'person')).toBe(true);
    for (const p of plan) {
      expect(p.filingData.travelers[0]!.role).toBe('applicant');
      expect(p.filingData.documents.every((d) => d.travelerRef === p.travelerRefs[0])).toBe(true);
      expect(p.filingData.documents).toHaveLength(2);
    }
  });

  it('no travelers: no filings; duplicate refs are refused', () => {
    const lk = getOffered('LK');
    expect(planFilingSheets(lk, { ...syntheticOrder(lk, { travelers: 1 }), travelers: [] })).toEqual([]);
    const order = syntheticOrder(lk, { travelers: 2 });
    expect(() => planFilingSheets(lk, { ...order, travelers: [order.travelers[0]!, order.travelers[0]!] })).toThrow(/same ref/);
  });
});
