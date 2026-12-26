import { getOffered } from '@evisa/countries';
import { describe, expect, it } from 'vitest';
import { effectiveAnswers, occupationByAge } from './derived';

describe('values we fill in instead of asking', () => {
  it('occupation: Employee from the 18th birthday on arrival, Unemployed before it', () => {
    expect(occupationByAge('2009-06-15', '2027-06-14')).toBe('Unemployed');
    expect(occupationByAge('2009-06-15', '2027-06-15')).toBe('Employee');
    expect(occupationByAge('', '2027-06-15')).toBeNull();
    expect(occupationByAge('1990-01-01', null)).toBeNull();
  });

  it('adds occupation and purpose for Morocco, and keeps a saved answer', () => {
    const { fields } = getOffered('MA');
    const ctx = { arrivalDate: '2027-01-10' };
    expect(effectiveAnswers(fields, 'traveler', { dateOfBirth: '1990-03-15' }, ctx)).toEqual({ dateOfBirth: '1990-03-15', occupation: 'Employee' });
    expect(effectiveAnswers(fields, 'traveler', { dateOfBirth: '1990-03-15', occupation: 'Teacher' }, ctx)).toMatchObject({ occupation: 'Teacher' });
    expect(effectiveAnswers(fields, 'traveler', { dateOfBirth: '1990-03-15', occupation: ' ' }, ctx)).toMatchObject({ occupation: 'Employee' });
    expect(effectiveAnswers(fields, 'trip', {}, ctx)).toEqual({ 'trip.purpose': 'tourism' });
  });

  it('adds nothing for Sri Lanka, which needs neither', () => {
    const answers = { dateOfBirth: '1990-03-15' };
    expect(effectiveAnswers(getOffered('LK').fields, 'traveler', answers, { arrivalDate: '2027-01-10' })).toBe(answers);
  });
});
