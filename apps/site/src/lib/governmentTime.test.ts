import { describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { governmentTime, governmentTimeStatement, productTimeStatement } from './governmentTime';

describe('government stated processing time (Tal 2026-12-01)', () => {
  it('words it as the government statement, never as our promise', () => {
    const ma = getOffered('MA');
    expect(productTimeStatement('Moroccan', ma.products, 'evisa-standard')).toBe(
      'The Moroccan government states about 72 working hours for standard processing and about 24 working hours for urgent processing. The government decides.',
    );
    const express = ma.products.find((p) => p.code === 'evisa-express')!.governmentProcessing;
    expect(governmentTimeStatement('Moroccan', express, 'urgent')).toBe('The Moroccan government states about 24 working hours for urgent processing. The government decides.');
    expect(productTimeStatement('Vietnamese', getOffered('VN').products, 'evisa-single')).toBe('The Vietnamese government states about 3 working days for processing. The government decides.');
    // No official source states a time for Sri Lanka: nothing is said.
    expect(productTimeStatement('Sri Lankan', getOffered('LK').products, 'tourist-eta-30')).toBeNull();
    expect(governmentTime({ amount: 1, unit: 'hours' })).toBe('1 hour');
    for (const s of [productTimeStatement('Moroccan', ma.products, 'evisa-standard')!]) expect(s).not.toMatch(/\bwe\b|promise/i);
  });
});
