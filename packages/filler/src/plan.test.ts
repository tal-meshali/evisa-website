import { describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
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

  it('family overflow: 7 travelers become 6 + 1, each file with its own applicant', () => {
    const ma = getOffered('MA');
    const capped = { portal: { ...ma.portal, maxGroup: 6 } };
    const plan = planFilingSheets(capped, syntheticOrder(ma, { travelers: 7 }));
    expect(plan.map((p) => p.travelerRefs.length)).toEqual([6, 1]);
    expect(plan.every((p) => p.overflow)).toBe(true);
    expect(plan[1]!.filingData.travelers[0]!.role).toBe('applicant');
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
