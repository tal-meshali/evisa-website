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

// ---------------------------------------------------------------------------------------------------------------
// Reading OCR output. An OCR engine confuses look-alike characters (O/0, I/1, S/5, B/8 ...) and sometimes drops or
// adds a filler "<". The MRZ layout says which positions hold digits and which hold letters, and the check digits
// say whether a repaired reading is right, so a reading is accepted only when every check digit matches.
// ---------------------------------------------------------------------------------------------------------------

const TO_DIGIT: Record<string, string> = { O: '0', Q: '0', D: '0', U: '0', I: '1', L: '1', T: '1', Z: '2', S: '5', G: '6', B: '8' };
const TO_LETTER: Record<string, string> = { '0': 'O', '1': 'I', '2': 'Z', '5': 'S', '6': 'G', '8': 'B' };
const OCR_LOOKALIKES: Record<string, string> = { '«': '<<', '‹': '<', '(': '<', '{': '<', '[': '<', '¢': 'C', '€': 'E', '£': 'E' };

/** Upper-cases a raw OCR line, maps look-alike symbols to MRZ characters and drops everything else. */
export function cleanMrzLine(raw: string): string {
  let out = '';
  for (const ch of raw.toUpperCase()) {
    const mapped = OCR_LOOKALIKES[ch] ?? ch;
    for (const c of mapped) if (/[A-Z0-9<]/.test(c)) out += c;
  }
  return out;
}

const digitsAt = (s: string, from: number, to: number) => s.slice(0, from) + [...s.slice(from, to)].map((c) => TO_DIGIT[c] ?? c).join('') + s.slice(to);
const lettersAt = (s: string, from: number, to: number) => s.slice(0, from) + [...s.slice(from, to)].map((c) => TO_LETTER[c] ?? c).join('') + s.slice(to);

/** Line 1: "P", type, issuing state, names. Everything after the first character is letters or "<". */
function repairLine1(l1: string): string {
  let s = l1.length > 44 ? l1.slice(0, 44) : l1.padEnd(44, '<');
  s = lettersAt(s, 0, 44);
  // A filler run read as "<K<" or "<C<": inside a run of fillers a lone K/C/L/E is noise.
  s = s.replace(/(?<=<<)[KCLE]+(?=<)/g, (m) => '<'.repeat(m.length));
  return s;
}

/** Line 2 with digit positions and letter positions forced to their kind. The passport number stays as read. */
function repairLine2(l2: string): string {
  let s = l2;
  s = digitsAt(s, 9, 10); // check digit of the number
  s = lettersAt(s, 10, 13); // nationality
  s = digitsAt(s, 13, 20); // date of birth + check digit
  s = s.slice(0, 20) + ({ '0': 'M', H: 'M', N: 'M', P: 'F', E: 'F', K: '<', X: '<' }[s[20]!] ?? s[20]!) + s.slice(21);
  s = digitsAt(s, 21, 28); // expiry + check digit
  s = digitsAt(s, 43, 44); // composite check digit
  if (s[42] !== '<') s = digitsAt(s, 42, 43);
  return s;
}

/** Passport numbers mix letters and digits: try look-alike swaps until the number's check digit matches. */
function repairNumber(l2: string): string {
  const number = l2.slice(0, 9);
  if (digitOk(number, l2[9]!)) return l2;
  const swaps: Record<string, string> = { ...TO_DIGIT, ...TO_LETTER };
  const ambiguous = [...number].map((c, i) => (swaps[c] ? i : -1)).filter((i) => i >= 0);
  // Up to 3 swaps at once (2^3 combinations per triple) keeps this small.
  const tries = Math.min(1 << ambiguous.length, 512);
  for (let mask = 1; mask < tries; mask++) {
    const chars = [...number];
    ambiguous.forEach((pos, bit) => {
      if (mask & (1 << bit)) chars[pos] = swaps[chars[pos]!]!;
    });
    const candidate = chars.join('');
    if (digitOk(candidate, l2[9]!)) return candidate + l2.slice(9);
  }
  return l2;
}

/** Line 2 readings of the wrong length: a "<" dropped or added inside a filler run (the personal number field). */
function lengthVariants(l2: string): string[] {
  if (l2.length === 44) return [l2];
  const out = new Set<string>();
  if (l2.length === 43 || l2.length === 42) {
    const missing = 44 - l2.length;
    for (let i = 28; i <= l2.length; i++) if (l2[i - 1] === '<' || l2[i] === '<') out.add(l2.slice(0, i) + '<'.repeat(missing) + l2.slice(i));
  }
  if (l2.length === 45 || l2.length === 46) {
    const extra = l2.length - 44;
    for (let i = 0; i + extra <= l2.length; i++) if (/^<+$/.test(l2.slice(i, i + extra))) out.add(l2.slice(0, i) + l2.slice(i + extra));
  }
  return [...out];
}

export interface Td3Reading {
  lines: [string, string];
  mrz: MrzTd3;
}

/**
 * Find a passport MRZ in OCR text (any number of lines, any noise around it). Returns the first pair of lines
 * that, after repair, parses with every check digit right; null when there is none.
 */
export function findTd3InText(text: string, opts: { currentYear?: number } = {}): Td3Reading | null {
  const lines = text.split(/\r?\n/).map(cleanMrzLine).filter((l) => l.length >= 30);
  for (let i = 0; i + 1 < lines.length; i++) {
    const first = lines[i]!;
    // Line 1 starts with P; OCR sometimes drops a leading character or prefixes noise.
    const start = first.search(/P[A-Z<0-9][A-Z<0-9]{3}/);
    if (start < 0 || start > 3) continue;
    const raw1 = first.slice(start);
    const l1 = repairLine1(raw1);
    // Line 1 has no check digit, so its shape is checked instead: "P", a type letter or "<", the issuing state, and
    // names that contain the "<<" between surname and given names. A heading such as "PASSPORT" fails this.
    if (raw1.length < 30 || raw1.length > 46 || !/^P[A-Z<][A-Z<]{3}[A-Z<]*<<[A-Z<]*$/.test(lettersAt(raw1, 0, raw1.length))) continue;
    for (const variant of lengthVariants(lines[i + 1]!.slice(0, 46))) {
      const l2 = repairNumber(repairLine2(variant));
      const parsed = parseMrzTd3([l1, l2], opts);
      if (parsed.ok && parsed.mrz.valid) return { lines: [l1, l2], mrz: parsed.mrz };
    }
  }
  return null;
}

/** True when the names part of line 1 is full to the last character: the passport may have cut the name short. */
export function mrzNamesMayBeTruncated(line1: string): boolean {
  return line1.length === 44 && line1[43] !== '<';
}
