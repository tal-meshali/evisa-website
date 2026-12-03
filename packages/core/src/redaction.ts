/**
 * Detects passport-grade data inside free text. Used to refuse every free-text field staff can type (and
 * usable by any squad as a guard before text leaves the system). It is a filter for mistakes, not a proof:
 * someone who wants to hide a number in prose can. Results name the kind of match, never the matched text.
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
// Hebrew month names (the agents write Hebrew), with the usual one-letter prefixes.
const HE_MONTHS = ['ינואר', 'פברואר', 'מרץ|מרס|מארס', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const HE_MONTH_RE = `[בלמו]?-?(${HE_MONTHS.join('|')})`;
const heMonth = (name: string): number => HE_MONTHS.findIndex((m) => m.split('|').includes(name)) + 1;
/** Separator between the parts of a numeric date: dash, slash, dot, backslash, comma or spaces. */
const SEP = '(?:\\s*[-/.\\\\,]\\s*|\\s+)';

const isDigit = (cp: number): boolean => /\p{Nd}/u.test(String.fromCodePoint(cp));

/**
 * Text as the matchers see it: compatibility forms folded (full-width letters and digits), every Unicode
 * decimal digit as 0-9, every dash as "-". `map[i]` is the position in the original text of normalised
 * character `i`, so matches are reported against what the user typed.
 */
export function normalizeForMatching(text: string): { text: string; map: number[] } {
  let out = '';
  const map: number[] = [];
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i)!;
    const raw = String.fromCodePoint(cp);
    let ch = raw.normalize('NFKC');
    if (/\p{Nd}/u.test(ch) && !/[0-9]/.test(ch)) {
      // Unicode digits come in runs of ten starting at zero.
      const c = ch.codePointAt(0)!;
      let v = 0;
      while (v < 60 && isDigit(c - v - 1)) v++;
      ch = String(v % 10);
    } else if (/[\p{Pd}−]/u.test(ch)) ch = '-';
    for (const c of ch) for (let k = 0; k < c.length; k++) { out += c[k]; map.push(i); }
    i += raw.length;
  }
  return { text: out, map };
}

interface FoundDate { index: number; length: number; candidates: IsoDate[]; year: number }

const iso = (y: number, m: number, d: number): IsoDate | null => {
  const s = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return isIsoDate(s) ? s : null;
};
const fullYear = (yy: number, refYear: number): number => {
  const c = Math.floor(refYear / 100) * 100 + yy;
  return c > refYear ? c - 100 : c;
};
const year = (s: string, refYear: number): number => (s.length === 2 ? fullYear(+s, refYear) : +s);

/**
 * Every date-looking token in the (normalised) text with the calendar dates it could mean. `year` 0 marks a
 * token that is only a date when it equals a known date of birth (bare digit runs, month and year).
 */
function findDates(text: string, refYear: number): FoundDate[] {
  const out: FoundDate[] = [];
  const push = (m: RegExpExecArray, y: number, list: Array<IsoDate | null>) => {
    const candidates = list.filter((x): x is IsoDate => x !== null);
    if (candidates.length) out.push({ index: m.index, length: m[0].length, candidates, year: y });
  };
  const each = (re: RegExp, fn: (m: RegExpExecArray) => void) => { let m: RegExpExecArray | null; while ((m = re.exec(text))) fn(m); };

  each(new RegExp(`(?<!\\d)(\\d{4})${SEP}(\\d{1,2})${SEP}(\\d{1,2})(?!\\d)`, 'g'), (m) => push(m, +m[1]!, [iso(+m[1]!, +m[2]!, +m[3]!)]));
  each(new RegExp(`(?<!\\d)(\\d{1,2})${SEP}(\\d{1,2})${SEP}(\\d{4}|\\d{2})(?!\\d)`, 'g'), (m) => {
    const y = year(m[3]!, refYear);
    push(m, y, [iso(y, +m[2]!, +m[1]!), iso(y, +m[1]!, +m[2]!)]);
  });
  // 23 July 1985, 23-Jul-85, 23jul1985
  each(new RegExp(`(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-./,]*(?:of\\s+)?${MONTH_RE}[\\s\\-./,]*(\\d{4}|\\d{2})(?!\\d)`, 'gi'), (m) => {
    const y = year(m[3]!, refYear);
    push(m, y, [iso(y, MONTHS.indexOf(m[2]!.toLowerCase()) + 1, +m[1]!)]);
  });
  each(new RegExp(`(?<![a-z])${MONTH_RE}[\\s\\-./]*(\\d{1,2})(?:st|nd|rd|th)?[\\s,\\-./]+(\\d{4})(?!\\d)`, 'gi'), (m) => push(m, +m[3]!, [iso(+m[3]!, MONTHS.indexOf(m[1]!.toLowerCase()) + 1, +m[2]!)]));
  // 23 ביולי 1985
  each(new RegExp(`(?<!\\d)(\\d{1,2})[\\s\\-./,]*${HE_MONTH_RE}[\\s\\-./,]*(\\d{4}|\\d{2})(?!\\d)`, 'g'), (m) => {
    const y = year(m[3]!, refYear);
    push(m, y, [iso(y, heMonth(m[2]!), +m[1]!)]);
  });
  // Month and year only ("born July 1985"): a date only when it is a known date of birth's month.
  const monthYear = (m: RegExpExecArray, month: number, y: number) =>
    push(m, 0, Array.from({ length: 31 }, (_, d) => iso(y, month, d + 1)));
  each(new RegExp(`(?<![a-z])${MONTH_RE}[\\s\\-./,]*(?:of\\s+)?(\\d{4})(?!\\d)`, 'gi'), (m) => monthYear(m, MONTHS.indexOf(m[1]!.toLowerCase()) + 1, +m[2]!));
  each(new RegExp(`${HE_MONTH_RE}[\\s\\-./,]*(\\d{4})(?!\\d)`, 'g'), (m) => monthYear(m, heMonth(m[1]!), +m[2]!));
  each(/(?<!\d)(\d{8})(?!\d)/g, (m) => {
    const s = m[1]!;
    push(m, 0, [iso(+s.slice(0, 4), +s.slice(4, 6), +s.slice(6, 8)), iso(+s.slice(4, 8), +s.slice(2, 4), +s.slice(0, 2)), iso(+s.slice(4, 8), +s.slice(0, 2), +s.slice(2, 4))]);
  });
  // yymmdd (the passport's machine-readable form), ddmmyy, mmddyy
  each(/(?<!\d)(\d{6})(?!\d)/g, (m) => {
    const s = m[1]!;
    const a = +s.slice(0, 2), b = +s.slice(2, 4), c = +s.slice(4, 6);
    push(m, 0, [iso(fullYear(a, refYear), b, c), iso(fullYear(c, refYear), b, a), iso(fullYear(c, refYear), a, b)]);
  });
  return out;
}

/**
 * Shapes of a passport number that is not known to us: one to three letters and 6 to 9 digits (a space or
 * dash may sit between them), or 7 or more digits, alone or in groups split by single spaces or dashes.
 */
const PASSPORT_SHAPES = [
  /(?<![A-Za-z0-9])[A-Za-z]{1,3}[ -]?\d{6,9}(?![A-Za-z0-9])/g,
  /(?<![A-Za-z0-9])\d(?:[ -]?\d){6,}(?![A-Za-z0-9])/g,
];
/** How much of a known passport number is enough to refuse ("passport ending 654321"). */
const KNOWN_FRAGMENT = 5;

const normalizeId = (s: string): string => normalizeForMatching(s).text.toUpperCase().replace(/[^A-Z0-9]/g, '');

export interface KnownSensitive {
  passportNumbers?: ReadonlyArray<string | null | undefined>;
  datesOfBirth?: ReadonlyArray<IsoDate | null | undefined>;
}

/**
 * Find passport numbers and dates of birth in `text`.
 *  - known values (the applicant's own passport number and date of birth) are found in any spacing, case,
 *    script of digits or date format (numeric, month names in English or Hebrew, yymmdd, month and year),
 *    and a fragment of five or more characters of the passport number counts;
 *  - with `shapes` on (default) anything shaped like a passport number, and any full date in a past year,
 *    is flagged too, so a different traveler's data is also caught.
 */
export function findSensitiveInText(
  original: string,
  known: KnownSensitive = {},
  opts: { shapes?: boolean; referenceYear?: number } = {},
): SensitiveMatch[] {
  const refYear = opts.referenceYear ?? new Date().getUTCFullYear();
  const shapes = opts.shapes ?? true;
  const { text, map: pos } = normalizeForMatching(original);
  const found: SensitiveMatch[] = [];
  const overlaps = (index: number, length: number, list: Array<{ index: number; length: number }>) =>
    list.some((x) => index < x.index + x.length && x.index < index + length);

  // Known passport numbers: compare on letters and digits only, so "ZZ 123-4567" still matches, and a
  // fragment of five or more characters is enough.
  const map: number[] = [];
  let compact = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!.toUpperCase();
    if (/[A-Z0-9]/.test(ch)) { compact += ch; map.push(i); }
  }
  for (const raw of known.passportNumbers ?? []) {
    const n = raw ? normalizeId(raw) : '';
    if (n.length < KNOWN_FRAGMENT) continue;
    const hit = new Array<boolean>(compact.length).fill(false);
    for (let i = 0; i + KNOWN_FRAGMENT <= n.length; i++) {
      const frag = n.slice(i, i + KNOWN_FRAGMENT);
      if (!/\d/.test(frag)) continue;
      let from = 0, at: number;
      while ((at = compact.indexOf(frag, from)) !== -1) {
        for (let k = 0; k < KNOWN_FRAGMENT; k++) hit[at + k] = true;
        from = at + 1;
      }
    }
    for (let i = 0; i < hit.length; i++) {
      if (!hit[i]) continue;
      let j = i;
      while (j + 1 < hit.length && hit[j + 1]) j++;
      found.push({ kind: 'known_passport_number', index: map[i]!, length: map[j]! - map[i]! + 1 });
      i = j;
    }
  }

  const dobs = new Set((known.datesOfBirth ?? []).filter((d): d is IsoDate => !!d));
  const dates = findDates(text, refYear);
  for (const d of dates) {
    if (overlaps(d.index, d.length, found)) continue;
    if (d.candidates.some((c) => dobs.has(c))) found.push({ kind: 'known_date_of_birth', index: d.index, length: d.length });
    else if (shapes && d.year !== 0 && d.year < refYear) found.push({ kind: 'date_of_birth_shape', index: d.index, length: d.length });
  }

  if (shapes) {
    // A full date (this year or later: an arrival date, a deadline), an order number and a phone number
    // written with its + prefix are not passport numbers.
    const notPassport = [...dates.filter((d) => d.year !== 0), ...[...text.matchAll(/(?<![A-Za-z0-9])DV-\d{5,9}(?![A-Za-z0-9])|\+\d[\d ()-]{6,}\d/gi)].map((m) => ({ index: m.index!, length: m[0].length }))];
    for (const re of PASSPORT_SHAPES) {
      re.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        const index = m.index, length = m[0].length;
        if (!overlaps(index, length, found) && !overlaps(index, length, notPassport)) found.push({ kind: 'passport_number_shape', index, length });
      }
    }
  }
  // Report against the text as typed.
  return found
    .map((m) => {
      const start = pos[m.index]!, last = pos[m.index + m.length - 1]!;
      const lastLen = String.fromCodePoint(original.codePointAt(last)!).length;
      return { kind: m.kind, index: start, length: last + lastLen - start };
    })
    .sort((a, b) => a.index - b.index);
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
