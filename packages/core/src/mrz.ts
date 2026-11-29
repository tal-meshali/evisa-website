/**
 * Machine-readable zone parser for TD3 passports (two lines of 44 characters), with ICAO 9303 check digits.
 * Pure string work; reading the image is somebody else's job.
 */
import type { IsoDate } from './types';

const WEIGHTS = [7, 3, 1] as const;

function charValue(c: string): number {
  if (c === '<') return 0;
  if (c >= '0' && c <= '9') return c.charCodeAt(0) - 48;
  if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 55;
  return NaN;
}

/** ICAO 9303 check digit of a field (weights 7, 3, 1; `<` = 0; A = 10 ... Z = 35). */
export function mrzCheckDigit(field: string): number {
  let sum = 0;
  for (let i = 0; i < field.length; i++) {
    const v = charValue(field[i]!);
    if (Number.isNaN(v)) throw new RangeError('invalid MRZ character');
    sum += v * WEIGHTS[i % 3]!;
  }
  return sum % 10;
}

export interface MrzTd3 {
  /** True only when the format is right and every check digit matches. */
  valid: boolean;
  checks: { passportNumber: boolean; dateOfBirth: boolean; expiryDate: boolean; personalNumber: boolean; composite: boolean };
  documentType: string;
  issuingState: string;
  surname: string;
  givenNames: string;
  passportNumber: string;
  nationality: string;
  dateOfBirth: IsoDate | null;
  sex: 'M' | 'F' | 'X';
  expiryDate: IsoDate | null;
  personalNumber: string;
}

export type MrzParseResult = { ok: true; mrz: MrzTd3 } | { ok: false; reason: 'wrong_line_count' | 'wrong_length' | 'invalid_characters' | 'not_a_passport' };

const digitOk = (field: string, digit: string): boolean => /^\d$/.test(digit) && mrzCheckDigit(field) === Number(digit);

function yymmdd(s: string, kind: 'birth' | 'expiry', currentYear: number): IsoDate | null {
  if (!/^\d{6}$/.test(s)) return null;
  const yy = Number(s.slice(0, 2)), mm = Number(s.slice(2, 4)), dd = Number(s.slice(4, 6));
  const century = Math.floor(currentYear / 100) * 100;
  let year = century + yy;
  // A birth date cannot be in the future; an expiry date is read within 50 years either side of today.
  if (kind === 'birth' && year > currentYear) year -= 100;
  if (kind === 'expiry' && year < currentYear - 50) year += 100;
  const d = new Date(Date.UTC(year, mm - 1, dd));
  if (d.getUTCMonth() !== mm - 1 || d.getUTCDate() !== dd) return null;
  return `${String(year).padStart(4, '0')}-${s.slice(2, 4)}-${s.slice(4, 6)}`;
}

/**
 * Parse the two MRZ lines of a passport. Accepts one string with a line break or an array of two lines.
 * Spaces are removed and letters upper-cased first.
 */
export function parseMrzTd3(input: string | readonly string[], opts: { currentYear?: number } = {}): MrzParseResult {
  const lines = (typeof input === 'string' ? input.split(/\r?\n/) : [...input])
    .map((l) => l.replace(/\s+/g, '').toUpperCase())
    .filter((l) => l.length > 0);
  if (lines.length !== 2) return { ok: false, reason: 'wrong_line_count' };
  const [l1, l2] = lines as [string, string];
  if (l1.length !== 44 || l2.length !== 44) return { ok: false, reason: 'wrong_length' };
  if (!/^[A-Z0-9<]+$/.test(l1) || !/^[A-Z0-9<]+$/.test(l2)) return { ok: false, reason: 'invalid_characters' };
  if (l1[0] !== 'P') return { ok: false, reason: 'not_a_passport' };
  const currentYear = opts.currentYear ?? new Date().getUTCFullYear();

  const names = l1.slice(5);
  const sep = names.indexOf('<<');
  const clean = (s: string) => s.replace(/</g, ' ').trim().replace(/\s+/g, ' ');
  const surname = clean(sep === -1 ? names : names.slice(0, sep));
  const givenNames = sep === -1 ? '' : clean(names.slice(sep + 2));

  const number = l2.slice(0, 9), dob = l2.slice(13, 19), exp = l2.slice(21, 27), personal = l2.slice(28, 42);
  const personalDigit = l2[42]!;
  const checks = {
    passportNumber: digitOk(number, l2[9]!),
    dateOfBirth: digitOk(dob, l2[19]!),
    expiryDate: digitOk(exp, l2[27]!),
    // An empty optional field may carry "<" instead of a digit.
    personalNumber: /^<+$/.test(personal) && personalDigit === '<' ? true : digitOk(personal, personalDigit),
    composite: digitOk(l2.slice(0, 10) + l2.slice(13, 20) + l2.slice(21, 43), l2[43]!),
  };
  const sexChar = l2[20]!;
  const dateOfBirth = yymmdd(dob, 'birth', currentYear);
  const expiryDate = yymmdd(exp, 'expiry', currentYear);
  const mrz: MrzTd3 = {
    valid: Object.values(checks).every(Boolean) && dateOfBirth !== null && expiryDate !== null,
    checks,
    documentType: l1.slice(0, 2).replace(/</g, ''),
    issuingState: l1.slice(2, 5).replace(/</g, ''),
    surname,
    givenNames,
    passportNumber: number.replace(/</g, ''),
    nationality: l2.slice(10, 13).replace(/</g, ''),
    dateOfBirth,
    sex: sexChar === 'M' || sexChar === 'F' ? sexChar : 'X',
    expiryDate,
    personalNumber: personal.replace(/</g, ''),
  };
  return { ok: true, mrz };
}
