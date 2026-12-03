import { describe, expect, it } from 'vitest';
import { OfficialMapping } from '@evisa/countries';
import { applyTransform, parseIsoDate, TRANSFORM_NAMES } from './transforms';

const v = (...a: Parameters<typeof applyTransform>) => applyTransform(...a).value;

describe('transforms', () => {
  it('implements every transform the country schema names, and no other', () => {
    const schemaNames = (OfficialMapping.shape.transform.unwrap() as { options: string[] }).options;
    expect([...TRANSFORM_NAMES].sort()).toEqual([...schemaNames].sort());
    for (const name of schemaNames) expect(() => applyTransform(name as never, 'x', { x: 'y' })).not.toThrow();
  });

  it('none: trims and keeps the text', () => {
    expect(v('none', '  12 Example St ')).toBe('12 Example St');
    expect(v('none', 42)).toBe('42');
  });

  it('upper and lower', () => {
    expect(v('upper', ' Tester-o’neil ')).toBe('TESTER-O’NEIL');
    expect(v('lower', 'ZZ1234567')).toBe('zz1234567');
  });

  it('dates: the four formats from one ISO date', () => {
    expect(v('dateDMY', '1988-04-09')).toBe('09-04-1988');
    expect(v('dateMDY', '1988-04-09')).toBe('04-09-1988');
    expect(v('dateYMD', '1988-04-09')).toBe('1988-04-09');
    expect(v('dateDMYSlash', '1988-04-09')).toBe('09/04/1988');
  });

  it('dates: anything that is not a real ISO date is a problem, never a guess', () => {
    for (const bad of ['09/04/1988', '1988-4-9', '2026-02-30', '2026-13-01', 'soon', '1988-04-09T00:00:00Z'])
      expect(applyTransform('dateDMYSlash', bad)).toEqual({ value: '', empty: false, problem: 'invalidDate' });
    expect(parseIsoDate('2024-02-29')).toEqual({ y: '2024', m: '02', d: '29' });
    expect(parseIsoDate('2026-02-29')).toBeNull();
  });

  it('e164: plus and digits only', () => {
    expect(v('e164', '+972 55-555-0110')).toBe('+972555550110');
    expect(v('e164', '00972 (55) 555.0110')).toBe('+972555550110');
    expect(applyTransform('e164', '055-555-0110').problem).toBe('noCountryCode');
    expect(applyTransform('e164', '+972 call me').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '+12').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '+1234567890123456').problem).toBe('invalidPhone');
  });

  it('e164: a trunk zero is dropped only as "(0)"; any other 0 after the country code is a problem (review S1)', () => {
    // the reviewer's reproductions
    expect(applyTransform('e164', '+972 (0)55-555-0110')).toEqual({ value: '+972555550110', empty: false });
    expect(applyTransform('e164', '+972 055 555 0110')).toEqual({ value: '', empty: false, problem: 'invalidPhone' });
    expect(applyTransform('e164', '+44 (0)20 7946 0000')).toEqual({ value: '+442079460000', empty: false });
    expect(applyTransform('e164', '+972-55-555-0110/1')).toEqual({ value: '', empty: false, problem: 'invalidPhone' });
    // more shapes
    expect(v('e164', '+972 ( 0 ) 55 555 0110')).toBe('+972555550110');
    expect(applyTransform('e164', '+9720555550110').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '00972 0555550110').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '+1 (0)212 555 0100').value).toBe('+12125550100');
    expect(applyTransform('e164', '+39 06 1234 5678').problem).toBe('invalidPhone'); // not guessed, even where 0 is part of the number
    expect(applyTransform('e164', '+972 55 555 0110 ext 2').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '+972 (55) (555) 0110').problem).toBe('invalidPhone');
    expect(applyTransform('e164', '+972+55 555 0110').problem).toBe('invalidPhone');
  });

  it('digitsOnly: only a whole number written with digits; nothing is stripped (review S2)', () => {
    expect(v('digitsOnly', '1500')).toBe('1500');
    expect(v('digitsOnly', ' 0042 ')).toBe('0042');
    expect(v('digitsOnly', 1500)).toBe('1500');
    // the reviewer's reproductions: each used to become a different number
    for (const bad of ['1500.50', '1e3', '-200', 'about 1500 or 2000', 'ID 123-456 78', '1,500', '1 500', '+5'])
      expect(applyTransform('digitsOnly', bad), bad).toEqual({ value: '', empty: false, problem: 'notDigits' });
    for (const bad of [-5, 1e21, 1500.5, Number.NaN, Number.POSITIVE_INFINITY])
      expect(applyTransform('digitsOnly', bad), String(bad)).toEqual({ value: '', empty: false, problem: 'notDigits' });
    expect(applyTransform('digitsOnly', true).problem).toBe('notDigits');
    expect(applyTransform('digitsOnly', 'none').problem).toBe('notDigits');
  });

  it('map: a blank option text is unmapped, not a blank row (review N1)', () => {
    expect(applyTransform('map', 'ISR', { ISR: '' })).toEqual({ value: '', empty: false, problem: 'unmappedValue' });
    expect(applyTransform('map', 'ISR', { ISR: '   ' }).problem).toBe('unmappedValue');
  });

  it('map: our value to the portal option text; booleans use "true" and "false"', () => {
    expect(v('map', 'ISR', { ISR: 'ISRAEL' })).toBe('ISRAEL');
    expect(v('map', false, { true: 'Yes', false: 'No' })).toBe('No');
    expect(v('map', true, { true: 'Yes', false: 'No' })).toBe('Yes');
  });

  it('map: a value without an entry is a problem; it is not passed through', () => {
    expect(applyTransform('map', 'UTO', { ISR: 'ISRAEL' })).toEqual({ value: '', empty: false, problem: 'unmappedValue' });
    expect(applyTransform('map', 'ISR').problem).toBe('unmappedValue');
    expect(applyTransform('map', 'toString', {}).problem).toBe('unmappedValue');
  });

  it('empty: null, undefined and blank text are empty for every transform; false and 0 are not', () => {
    for (const name of TRANSFORM_NAMES)
      for (const raw of [null, undefined, '', '   '])
        expect(applyTransform(name, raw, { x: 'y' })).toEqual({ value: '', empty: true });
    expect(applyTransform('map', false, { false: 'No' }).empty).toBe(false);
    expect(applyTransform('digitsOnly', 0)).toEqual({ value: '0', empty: false });
  });
});
