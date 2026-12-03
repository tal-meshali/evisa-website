/**
 * Money formatting. Amounts are integer minor units plus an ISO 4217 currency (CONTRACTS.md); no floats are
 * used anywhere: the integer is turned into a decimal string and handed to Intl as a string.
 */

export interface MoneyAmount {
  /** Integer minor units (agorot, cents). */
  amountMinor: number;
  /** ISO 4217 code, upper case: 'ILS', 'USD'. */
  currency: string;
}

export interface FormatMoneyOptions {
  /** BCP 47 locale. Default 'en-IL'. */
  locale?: string;
}

const DEFAULT_LOCALE = 'en-IL';

function assertCurrency(currency: string): void {
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new RangeError(`Currency must be a three-letter upper-case ISO 4217 code, got "${currency}"`);
  }
}

const digitsCache = new Map<string, number>();
const formatterCache = new Map<string, Intl.NumberFormat>();

/** Number of minor-unit digits for a currency (ILS and USD: 2, JPY and VND: 0, KWD: 3). */
export function minorUnitDigits(currency: string): number {
  assertCurrency(currency);
  let digits = digitsCache.get(currency);
  if (digits === undefined) {
    digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
    digitsCache.set(currency, digits);
  }
  return digits;
}

/** 21200 with 2 digits becomes "212.00". Pure integer and string work. */
export function minorToDecimalString(amountMinor: number, digits: number): string {
  if (!Number.isSafeInteger(amountMinor)) {
    throw new RangeError(`amountMinor must be a safe integer of minor units, got ${String(amountMinor)}`);
  }
  const negative = amountMinor < 0;
  const abs = String(Math.abs(amountMinor));
  if (digits === 0) return (negative ? '-' : '') + abs;
  const padded = abs.padStart(digits + 1, '0');
  const whole = padded.slice(0, padded.length - digits);
  const fraction = padded.slice(padded.length - digits);
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

/** formatMoney(21200, 'ILS') gives "₪212.00"; formatMoney(15400, 'USD') gives "$154.00". */
export function formatMoney(amountMinor: number, currency: string, options: FormatMoneyOptions = {}): string {
  const digits = minorUnitDigits(currency);
  const decimal = minorToDecimalString(amountMinor, digits);
  const locale = options.locale ?? DEFAULT_LOCALE;
  const cacheKey = `${locale}|${currency}`;
  let formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    formatterCache.set(cacheKey, formatter);
  }
  // Intl accepts a decimal string and formats it exactly; the cast covers older lib typings.
  return formatter.format(decimal as unknown as number);
}
