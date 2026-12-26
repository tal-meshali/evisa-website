import { describe, expect, it } from 'vitest';
import { getOffered } from '@evisa/countries';
import { messagesFor } from '@/messages';
import { governmentTime, governmentTimeStatement, productTimeStatement } from './governmentTime';

const m = messagesFor('en');

describe('government stated processing time (Tal 2026-12-01)', () => {
  it('words it as a published estimate, never as our promise, without naming the government', () => {
    const ma = getOffered('MA');
    expect(productTimeStatement(m, 'Moroccan', ma.products, 'evisa-standard')).toBe(
      'Published processing time: about 72 working hours on the standard track and about 24 working hours on the urgent track. Actual times can be longer.',
    );
    const express = ma.products.find((p) => p.code === 'evisa-express')!.governmentProcessing;
    expect(governmentTimeStatement(m, 'Moroccan', express, 'urgent')).toBe('Published processing time: about 24 working hours on the urgent track. Actual times can be longer.');
    expect(productTimeStatement(m, 'Vietnamese', getOffered('VN').products, 'evisa-single')).toBe('Published processing time: about 3 working days. Actual times can be longer.');
    // No official source states a time for Sri Lanka: nothing is said.
    expect(productTimeStatement(m, 'Sri Lankan', getOffered('LK').products, 'tourist-eta-30')).toBeNull();
    expect(governmentTime(m, { amount: 1, unit: 'hours' })).toBe('1 hour');
    for (const s of [productTimeStatement(m, 'Moroccan', ma.products, 'evisa-standard')!]) expect(s).not.toMatch(/\bwe\b|promise|government/i);
  });
});
