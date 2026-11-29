/**
 * Detects passport-grade data inside free text. Used to refuse info-request messages (and usable by any
 * squad as a guard before text leaves the system). Results name the kind of match, never the matched text.
 */
import { isIsoDate } from './timing';
import type { IsoDate } from './types';

export type SensitiveMatchKind = 'known_passport_number' | 'known_date_of_birth' | 'passport_number_shape' | 'date_of_birth_shape';

export interface SensitiveMatch {
  kind: SensitiveMatchKind;
  /** Position in the text, for highlighting in the back office. */
  index: number;
  length: number;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH_RE = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';

interface FoundDate { index: number; length: number; candidates: IsoDate[]; year: number }

const iso = (y: number, m: number, d: number): IsoDate | null => {
  const s = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return isIsoDate(s) ? s : null;
};
const fullYear = (yy: number, refYear: number): number => {
  const c = Math.floor(refYear / 100) * 100 + yy;
  return c > refYear ? c - 100 : c;
};

/** Every date-looking token in the text with the calendar dates it could mean (day-first and month-first). */
function findDates(text: string, refYear: number): FoundDate[] {
  const out: FoundDate[] = [];
  const push = (m: RegExpExecArray, year: number, list: Array<IsoDate | null>) => {
    const candidates = list.filter((x): x is IsoDate => x !== null);
    if (candidates.length) out.push({ index: m.index, length: m[0].length, candidates, year });
  };
  let m: RegExpExecArray | null;
  const ymd = /(?<!\d)(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})(?!\d)/g;
  while ((m = ymd.exec(text))) push(m, +m[1]!, [iso(+m[1]!, +m[2]!, +m[3]!)]);
  const dmy = /(?<!\d)(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})(?!\d)/g;
  while ((m = dmy.exec(text))) {
    const y = m[3]!.length === 2 ? fullYear(+m[3]!, refYear) : +m[3]!;
    push(m, y, [iso(y, +m[2]!, +m[1]!), iso(y, +m[1]!, +m[2]!)]);
  }
  const dMonY = new RegExp(`(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?[\\s-]+(?:of\\s+)?${MONTH_RE},?[\\s-]+(\\d{4})(?!\\d)`, 'gi');
  while ((m = dMonY.exec(text))) push(m, +m[3]!, [iso(+m[3]!, MONTHS.indexOf(m[2]!.toLowerCase()) + 1, +m[1]!)]);
  const monDY = new RegExp(`\\b${MONTH_RE}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})(?!\\d)`, 'gi');
  while ((m = monDY.exec(text))) push(m, +m[3]!, [iso(+m[3]!, MONTHS.indexOf(m[1]!.toLowerCase()) + 1, +m[2]!)]);
  const compact = /(?<!\d)(\d{8})(?!\d)/g;
  while ((m = compact.exec(text))) {
    const s = m[1]!;
    const a = iso(+s.slice(0, 4), +s.slice(4, 6), +s.slice(6, 8));
    const b = iso(+s.slice(4, 8), +s.slice(2, 4), +s.slice(0, 2));
    const c = iso(+s.slice(4, 8), +s.slice(0, 2), +s.slice(2, 4));
    push(m, 0, [a, b, c]);
  }
  return out;
}

const PASSPORT_SHAPES = [/(?<![A-Za-z0-9-])[A-Za-z]{1,2}\d{6,8}(?![A-Za-z0-9])/g, /(?<![A-Za-z0-9-])\d{7,9}(?![A-Za-z0-9])/g];

const normalizeId = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

export interface KnownSensitive {
  passportNumbers?: ReadonlyArray<string | null | undefined>;
  datesOfBirth?: ReadonlyArray<IsoDate | null | undefined>;
}

/**
 * Find passport numbers and dates of birth in `text`.
 *  - known values (the applicant's own passport number and date of birth) are found in any spacing,
 *    case or date format;
 *  - with `shapes` on (default) anything shaped like a passport number, and any full date in a past year,
 *    is flagged too, so a different traveler's data is also caught.
 */
export function findSensitiveInText(
  text: string,
  known: KnownSensitive = {},
  opts: { shapes?: boolean; referenceYear?: number } = {},
): SensitiveMatch[] {
  const refYear = opts.referenceYear ?? new Date().getUTCFullYear();
  const shapes = opts.shapes ?? true;
  const matches: SensitiveMatch[] = [];

  // Known passport numbers: compare on letters and digits only, so "ZZ 123-4567" still matches.
  const map: number[] = [];
  let compact = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!.toUpperCase();
    if (/[A-Z0-9]/.test(ch)) { compact += ch; map.push(i); }
  }
  for (const raw of known.passportNumbers ?? []) {
    const n = raw ? normalizeId(raw) : '';
    if (n.length < 5) continue;
    let from = 0, at: number;
    while ((at = compact.indexOf(n, from)) !== -1) {
      const start = map[at]!, end = map[at + n.length - 1]!;
      matches.push({ kind: 'known_passport_number', index: start, length: end - start + 1 });
      from = at + 1;
    }
  }

  const dobs = new Set((known.datesOfBirth ?? []).filter((d): d is IsoDate => !!d));
  for (const d of findDates(text, refYear)) {
    if (d.candidates.some((c) => dobs.has(c))) matches.push({ kind: 'known_date_of_birth', index: d.index, length: d.length });
    else if (shapes && d.year !== 0 && d.year < refYear) matches.push({ kind: 'date_of_birth_shape', index: d.index, length: d.length });
  }

  if (shapes) {
    for (const re of PASSPORT_SHAPES) {
      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        const index = m.index, length = m[0].length;
        if (!matches.some((x) => index < x.index + x.length && x.index < index + length))
          matches.push({ kind: 'passport_number_shape', index, length });
      }
    }
  }
  return matches.sort((a, b) => a.index - b.index);
}

/** True when the text contains anything shaped like a passport number or a date of birth. */
export function containsPassportOrDobShape(text: string, opts: { referenceYear?: number } = {}): boolean {
  return findSensitiveInText(text, {}, { shapes: true, referenceYear: opts.referenceYear }).length > 0;
}

/** Replace every match with `[removed]`. For display of text that was already refused; not a storage filter. */
export function redactSensitive(text: string, known: KnownSensitive = {}, opts: { referenceYear?: number } = {}): string {
  let out = text;
  for (const m of findSensitiveInText(text, known, opts).sort((a, b) => b.index - a.index))
    out = out.slice(0, m.index) + '[removed]' + out.slice(m.index + m.length);
  return out;
}
