import { describe, expect, it } from 'vitest';
import { formatMoney, minorToDecimalString, minorUnitDigits } from './money';

describe('minorToDecimalString', () => {
  it('places the decimal point with string work only', () => {
    expect(minorToDecimalString(21200, 2)).toBe('212.00');
    expect(minorToDecimalString(5, 2)).toBe('0.05');
    expect(minorToDecimalString(0, 2)).toBe('0.00');
    expect(minorToDecimalString(-1050, 2)).toBe('-10.50');
    expect(minorToDecimalString(500000, 0)).toBe('500000');
    expect(minorToDecimalString(1234, 3)).toBe('1.234');
  });
  it('keeps large amounts exact', () => {
    expect(minorToDecimalString(9007199254740991, 2)).toBe('90071992547409.91');
  });
  it('refuses floats, NaN and unsafe integers', () => {
    expect(() => minorToDecimalString(10.5, 2)).toThrow(RangeError);
    expect(() => minorToDecimalString(Number.NaN, 2)).toThrow(RangeError);
    expect(() => minorToDecimalString(2 ** 53, 2)).toThrow(RangeError);
  });
});

describe('minorUnitDigits', () => {
  it('knows the minor units of the currencies we meet', () => {
    expect(minorUnitDigits('ILS')).toBe(2);
    expect(minorUnitDigits('USD')).toBe(2);
    expect(minorUnitDigits('VND')).toBe(0);
    expect(minorUnitDigits('JPY')).toBe(0);
    expect(minorUnitDigits('KWD')).toBe(3);
  });
  it('refuses anything that is not an ISO code', () => {
    expect(() => minorUnitDigits('ils')).toThrow(RangeError);
    expect(() => minorUnitDigits('shekel')).toThrow(RangeError);
    expect(() => minorUnitDigits('')).toThrow(RangeError);
  });
});

describe('formatMoney', () => {
  it('formats ILS, the charge currency', () => {
    expect(formatMoney(21200, 'ILS')).toBe('₪212.00');
    expect(formatMoney(77000, 'ILS')).toBe('₪770.00');
    expect(formatMoney(5, 'ILS')).toBe('₪0.05');
    expect(formatMoney(0, 'ILS')).toBe('₪0.00');
  });
  it('groups thousands and always shows the minor units', () => {
    expect(formatMoney(123456789, 'ILS')).toBe('₪1,234,567.89');
    expect(formatMoney(100000, 'ILS')).toBe('₪1,000.00');
  });
  it('formats the government\'s own currencies', () => {
    expect(formatMoney(15400, 'USD')).toBe('$154.00');
    expect(formatMoney(2500, 'EUR')).toBe('€25.00');
    expect(formatMoney(650000, 'VND')).toBe('₫650,000');
  });
  it('formats negative amounts (refund lines)', () => {
    expect(formatMoney(-5800, 'ILS').replace('−', '-')).toBe('-₪58.00');
  });
  it('does not lose agorot to floating point', () => {
    expect(formatMoney(1005, 'ILS')).toBe('₪10.05');
    expect(formatMoney(4035, 'ILS')).toBe('₪40.35');
    expect(formatMoney(9007199254740991, 'ILS')).toBe('₪90,071,992,547,409.91');
  });
  it('takes a locale', () => {
    const he = formatMoney(21200, 'ILS', { locale: 'he-IL' });
    expect(he).toContain('212.00');
    expect(he).toContain('₪');
  });
  it('refuses floats and bad currencies', () => {
    expect(() => formatMoney(212.5, 'ILS')).toThrow(RangeError);
    expect(() => formatMoney(100, 'NIS!')).toThrow(RangeError);
  });
});
