import { describe, expect, it } from 'vitest';
import { containsPassportOrDobShape, findSensitiveInText, redactSensitive } from './redaction';

const known = { passportNumbers: ['ZZ1234567'], datesOfBirth: ['1990-03-15'] };
const kinds = (text: string, k = known, shapes = true) => findSensitiveInText(text, k, { shapes, referenceYear: 2026 }).map((m) => m.kind);

describe('redaction', () => {
  it('accepts ordinary request messages', () => {
    for (const ok of [
      'Please upload a clearer photo of your passport page.',
      'Your photo background must be plain white. Order DV-20418.',
      'Please reply by 2026-12-03 or call us on +972 3-555-0100.',
      'We need the address of your hotel for 3 nights.',
    ]) expect(kinds(ok)).toEqual([]);
  });
  it('finds the known passport number in any case or spacing', () => {
    for (const t of ['number ZZ1234567 is wrong', 'zz1234567', 'ZZ 123 4567', 'ZZ-1234-567', 'passport:ZZ1234567.'])
      expect(kinds(t, known, false)).toEqual(['known_passport_number']);
  });
  it('finds the known date of birth in common formats', () => {
    for (const t of ['born 1990-03-15', '15/03/1990', '15.3.1990', '03/15/1990', '15-03-90', '15 March 1990', 'Mar 15, 1990', '15th of March 1990', '15031990', '19900315'])
      expect(kinds(t, known, false), t).toEqual(['known_date_of_birth']);
  });
  it('does not flag a different date when shapes are off', () => {
    expect(kinds('travel on 16/03/2027', known, false)).toEqual([]);
  });
  it('flags anything shaped like a passport number or a past-year date, even if not this applicant', () => {
    expect(kinds('the other passport is AB7654321')).toEqual(['passport_number_shape']);
    expect(kinds('number 32165498 please')).toEqual(['passport_number_shape']);
    expect(kinds('your child was born 02/02/2019?')).toEqual(['date_of_birth_shape']);
    expect(containsPassportOrDobShape('nothing to see', { referenceYear: 2026 })).toBe(false);
    expect(containsPassportOrDobShape('X1234567', { referenceYear: 2026 })).toBe(true);
  });
  it('reports positions, not text, and can blank the matches', () => {
    const text = 'Passport ZZ1234567, born 15/03/1990.';
    const m = findSensitiveInText(text, known, { referenceYear: 2026 });
    expect(m).toEqual([
      { kind: 'known_passport_number', index: 9, length: 9 },
      { kind: 'known_date_of_birth', index: 25, length: 10 },
    ]);
    expect(redactSensitive(text, known, { referenceYear: 2026 })).toBe('Passport [removed], born [removed].');
  });
});
