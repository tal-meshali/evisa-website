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
 *   e164          "+" and digits, no spaces ("+972501234567")
 *   digitsOnly    digits only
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
  /** e164: not 7 to 15 digits, or characters a phone number cannot have. */
  | 'invalidPhone'
  /** digitsOnly: no digit in the value, or a number that is not a whole number. */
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

function e164(text: string): TransformResult {
  if (!/^[+\d\s().\-/]+$/.test(text)) return fail('invalidPhone');
  let t = text.replace(/[\s().\-/]/g, '');
  if (t.startsWith('00')) t = `+${t.slice(2)}`;
  if (!t.startsWith('+')) return fail('noCountryCode');
  const digits = t.slice(1);
  if (!/^[1-9]\d{6,14}$/.test(digits)) return fail('invalidPhone');
  return ok(`+${digits}`);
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
    case 'digitsOnly': {
      if (typeof raw === 'number' && !Number.isInteger(raw)) return fail('notDigits');
      const digits = text.replace(/\D/g, '');
      return digits ? ok(digits) : fail('notDigits');
    }
    case 'map': {
      if (!map || !Object.prototype.hasOwnProperty.call(map, text)) return fail('unmappedValue');
      return ok(map[text] as string);
    }
    default: {
      const never: never = name;
      throw new Error(`Unknown transform ${String(never)}`);
    }
  }
}
