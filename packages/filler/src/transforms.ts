/**
 * The named transforms of the country schema (`OfficialMapping.transform`), as pure functions.
 *
 * Formats (from `packages/countries/README.md`):
 *   none          trimmed text, unchanged
 *   upper, lower  capital / small letters
 *   dateDMY       DD-MM-YYYY
 *   dateMDY       MM-DD-YYYY   (Sri Lanka)
 *   dateYMD       YYYY-MM-DD
 *   dateDMYSlash  DD/MM/YYYY   (Morocco, Vietnam)
 *   e164          "+" and digits, no spaces ("+972501234567"); a trunk 0 is dropped only as "(0)"
 *   digitsOnly    a whole number already written with digits only; nothing is stripped
 *   map           our option value -> the portal's option text; boolean keys are "true" / "false"
 *
 * A value that cannot be transformed is never passed through: the result has `problem` and an empty value.
 */
import type { OfficialMapping } from '@evisa/countries';

export type TransformName = OfficialMapping['transform'];

export const TRANSFORM_NAMES = [
  'none',
  'upper',
  'lower',
  'dateDMY',
  'dateMDY',
  'dateYMD',
  'dateDMYSlash',
  'e164',
  'digitsOnly',
  'map',
] as const satisfies readonly TransformName[];

/** An answer as the service stores it. Calendar dates are ISO `YYYY-MM-DD` strings. */
export type AnswerValue = string | number | boolean | null | undefined;

export type TransformProblem =
  /** transform "map": our value has no entry in the map (or there is no map). */
  | 'unmappedValue'
  /** A date transform got something that is not a real `YYYY-MM-DD` date. */
  | 'invalidDate'
  /** e164: the number has no country code ("+…" or "00…"). */
  | 'noCountryCode'
  /** e164: not 7 to 15 digits, characters a phone number cannot have, or a 0 right after the country code. */
  | 'invalidPhone'
  /** digitsOnly: not a whole non-negative number written with digits only (no sign, decimal, exponent, separator). */
  | 'notDigits';

export interface TransformResult {
  /** The value in the portal's format. Empty when `empty` or `problem` is set. */
  value: string;
  /** Our value was empty (null, undefined or blank text). `false` and `0` are not empty. */
  empty: boolean;
  problem?: TransformProblem;
}

export function isEmptyAnswer(raw: AnswerValue): boolean {
  return raw === null || raw === undefined || (typeof raw === 'string' && raw.trim() === '');
}

function asText(raw: Exclude<AnswerValue, null | undefined>): string {
  return typeof raw === 'string' ? raw.trim() : String(raw);
}

const fail = (problem: TransformProblem): TransformResult => ({ value: '', empty: false, problem });
const ok = (value: string): TransformResult => ({ value, empty: false });

/** Parses a strict ISO calendar date. Returns null for anything else, including 2026-02-30. */
export function parseIsoDate(text: string): { y: string; m: string; d: string } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return null;
  const [, y, mo, d] = m as unknown as [string, string, string, string];
  const date = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d)));
  if (date.getUTCFullYear() !== Number(y) || date.getUTCMonth() !== Number(mo) - 1 || date.getUTCDate() !== Number(d))
    return null;
  return { y, m: mo, d };
}

function date(text: string, format: (p: { y: string; m: string; d: string }) => string): TransformResult {
  const p = parseIsoDate(text);
  return p ? ok(format(p)) : fail('invalidDate');
}

/** Two-digit country calling codes (ITU E.164). 1 and 7 are one digit; every other assigned code has three. */
const CC2 = new Set([
  '20', '27', '30', '31', '32', '33', '34', '36', '39', '40', '41', '43', '44', '45', '46', '47', '48', '49', '51', '52',
  '53', '54', '55', '56', '57', '58', '60', '61', '62', '63', '64', '65', '66', '81', '82', '84', '86', '90', '91', '92',
  '93', '94', '95', '98',
]);

/** Length of the country calling code at the start of `digits`. The codes are prefix-free, so this is exact. */
export function countryCodeLength(digits: string): number {
  if (digits.startsWith('1') || digits.startsWith('7')) return 1;
  return CC2.has(digits.slice(0, 2)) ? 2 : 3;
}

/**
 * E.164. Never produces a number that differs from what the traveler meant:
 *  - only digits, spaces, `-`, `.`, parentheses and one leading `+` (or `00`) are accepted; anything
 *    else (`/1`, `ext`, letters) is `invalidPhone`;
 *  - a literal `(0)` after the country code is the trunk prefix ("omit from abroad") and is dropped;
 *  - any other 0 right after the country code (`+972 055…`) is `invalidPhone`: whether it is a trunk
 *    prefix or part of the number differs by country, so it is not guessed.
 */
function e164(text: string): TransformResult {
  if (!/^\+?[\d\s().-]+$/.test(text)) return fail('invalidPhone');
  let t = text.trim();
  const international = t.startsWith('+') || t.startsWith('00');
  if (!international) return /\d/.test(t) ? fail('noCountryCode') : fail('invalidPhone');
  t = t.startsWith('+') ? t.slice(1) : t.slice(2);
  // the trunk marker "(0)", with optional spaces inside the parentheses
  t = t.replace(/\(\s*0\s*\)/g, ' ');
  if (/[()]/.test(t) && !/^[^()]*\(\d+\)[^()]*$/.test(t)) return fail('invalidPhone'); // one plain "(55)" group at most
  const digits = t.replace(/[\s().-]/g, '');
  if (!/^[1-9]\d{6,14}$/.test(digits)) return fail('invalidPhone');
  if (digits.charAt(countryCodeLength(digits)) === '0') return fail('invalidPhone');
  return ok(`+${digits}`);
}

/** digitsOnly: a whole, non-negative number written with digits only. Nothing is stripped or rounded. */
function digitsOnly(raw: Exclude<AnswerValue, null | undefined>, text: string): TransformResult {
  if (typeof raw === 'number') return Number.isSafeInteger(raw) && raw >= 0 ? ok(String(raw)) : fail('notDigits');
  if (typeof raw === 'boolean') return fail('notDigits');
  return /^\d+$/.test(text) ? ok(text) : fail('notDigits');
}

/**
 * Applies one named transform. `map` is used only by transform "map".
 * Pure: same input, same output; no locale, clock or environment involved.
 */
export function applyTransform(
  name: TransformName,
  raw: AnswerValue,
  map?: Readonly<Record<string, string>>,
): TransformResult {
  if (isEmptyAnswer(raw)) return { value: '', empty: true };
  const text = asText(raw as Exclude<AnswerValue, null | undefined>);
  switch (name) {
    case 'none':
      return ok(text);
    case 'upper':
      return ok(text.toUpperCase());
    case 'lower':
      return ok(text.toLowerCase());
    case 'dateDMY':
      return date(text, (p) => `${p.d}-${p.m}-${p.y}`);
    case 'dateMDY':
      return date(text, (p) => `${p.m}-${p.d}-${p.y}`);
    case 'dateYMD':
      return date(text, (p) => `${p.y}-${p.m}-${p.d}`);
    case 'dateDMYSlash':
      return date(text, (p) => `${p.d}/${p.m}/${p.y}`);
    case 'e164':
      return e164(text);
    case 'digitsOnly':
      return digitsOnly(raw as Exclude<AnswerValue, null | undefined>, text);
    case 'map': {
      if (!map || !Object.prototype.hasOwnProperty.call(map, text)) return fail('unmappedValue');
      const option = map[text];
      // A blank option text would show as an ordinary, empty-looking row: treat it as unmapped.
      if (typeof option !== 'string' || option.trim() === '') return fail('unmappedValue');
      return ok(option);
    }
    default: {
      const never: never = name;
      throw new Error(`Unknown transform ${String(never)}`);
    }
  }
}
