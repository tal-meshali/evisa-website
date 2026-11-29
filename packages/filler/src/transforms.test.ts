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

  it('digitsOnly', () => {
    expect(v('digitsOnly', 'ID 123-456 78')).toBe('12345678');
    expect(v('digitsOnly', 1500)).toBe('1500');
    expect(applyTransform('digitsOnly', 1500.5).problem).toBe('notDigits');
    expect(applyTransform('digitsOnly', 'none').problem).toBe('notDigits');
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
