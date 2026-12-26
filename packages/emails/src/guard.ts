/**
 * Shapes that must never appear in an email (ground rule 5).
 *
 * These patterns are a second line of defence. The first is that no free text reaches an email at all:
 * destination names and field labels come from allow-lists, links must be on an allowed origin, and
 * government references are restricted and checked (see types.ts and render.ts).
 */

/** Letters then 6 to 9 digits, a bare run of 7 to 9 digits, or an 8 to 9 character token mixing letters with 5 or more digits. */
export const PASSPORT_NUMBER_SHAPE =
  /(?<![A-Za-z0-9.])(?<!DV-)(?:[A-Za-z]{1,3}\d{6,9}|\d{7,9}|(?=(?:[A-Za-z]*\d){5})(?=\d*[A-Za-z])[A-Za-z0-9]{8,9})(?![A-Za-z0-9])/;
/** A machine-readable-zone line with `<` fillers. Test against upper-cased text. */
export const MRZ_SHAPE = /(?=[A-Z0-9<]{20,})[A-Z0-9]*<[A-Z0-9<]*|[PVIAC][A-Z<]<?[A-Z]{3}[A-Z]+<<[A-Z<]+/;
/** An MRZ fragment with no filler: 18 or more upper-case letters and digits, with at least 6 digits and 3 letters. Case-sensitive on purpose. */
export const MRZ_UNFILLED_SHAPE = /(?<![A-Z0-9])(?=[A-Z0-9]{18,}(?![A-Za-z0-9]))(?=(?:[A-Z]*\d){6})(?=(?:\d*[A-Z]){3})[A-Z0-9]{18,}/;
/** A date-of-birth label in English or Hebrew, including a bare "birth". */
export const DOB_LABEL_SHAPE = /(?:\b(?:date\s+of\s+birth|birth\s*date|birthday|birth|d\.?o\.?b\.?|born)\b|לידה|נולד)/i;
/** Anything that reads as a calendar date, with `-`, `/`, `.` or spaces between the parts. */
export const DATE_VALUE_SHAPE =
  /\b\d{4}[-/.\s]\d{1,2}[-/.\s]\d{1,2}\b|\b\d{1,2}[-/.\s]\d{1,2}[-/.\s]\d{2,4}\b|\b\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s*\d{2,4}\b|\b\d{1,2}\s*ב?(?:ינואר|פברואר|מרץ|מרס|אפריל|מאי|יוני|יולי|אוגוסט|ספטמבר|אוקטובר|נובמבר|דצמבר),?\s*\d{2,4}\b/i;
/** A date-of-birth label followed on the same line by a value. */
export const DOB_WITH_VALUE_SHAPE = new RegExp(`${DOB_LABEL_SHAPE.source}[^\\n]{0,20}?(?:[:=]|${DATE_VALUE_SHAPE.source})`, 'i');

const URL_SHAPE = /https?:\/\/[^\s<>"']+/gi;

/**
 * Makes disguised digits comparable: Unicode compatibility forms (full-width digits) become ASCII, and
 * spaces or hyphens between digits are removed ("12 34 56 78", "N-12-34-56-7").
 */
export function normaliseForScan(text: string): string {
  let out = text.normalize('NFKC');
  let previous: string;
  do {
    previous = out;
    out = out.replace(/(\d)[  \-‐-―]+(?=\d)/g, '$1');
  } while (out !== previous);
  return out;
}

export interface PassportDataFinding {
  kind: 'passport_number' | 'mrz' | 'date_of_birth';
  /** Where it was found. The matched text itself is deliberately not included, so it cannot reach a log. */
  where: string;
}

/**
 * Scans text for passport-number, MRZ and date-of-birth-with-value shapes. Web addresses are skipped:
 * a random sign-in token can look like anything, and links are checked separately against an origin
 * allow-list. Order numbers (`DV-` prefix) and decimals such as exchange rates are not findings.
 */
export function findPassportData(text: string, where: string): PassportDataFinding[] {
  const withoutUrls = text.normalize('NFKC').replace(URL_SHAPE, ' ');
  const joined = normaliseForScan(withoutUrls);
  const findings: PassportDataFinding[] = [];
  if (PASSPORT_NUMBER_SHAPE.test(joined)) findings.push({ kind: 'passport_number', where });
  if (MRZ_SHAPE.test(withoutUrls.toUpperCase()) || MRZ_UNFILLED_SHAPE.test(withoutUrls)) findings.push({ kind: 'mrz', where });
  if (DOB_WITH_VALUE_SHAPE.test(withoutUrls)) findings.push({ kind: 'date_of_birth', where });
  return findings;
}

/**
 * Why a government reference may not go into an email, or `null` when it may. A reference is refused when
 * it has spaces or is longer than 40 characters, or has a passport-number, MRZ or date shape. Letters
 * glued to digits ("DOB12.08.1974") are split before the date check.
 */
export function governmentReferenceFinding(reference: string): PassportDataFinding['kind'] | 'format' | null {
  if (!/^[A-Za-z0-9][A-Za-z0-9./_-]{0,39}$/.test(reference)) return 'format';
  const found = findPassportData(reference, 'reference')[0];
  if (found) return found.kind;
  const split = reference.replace(/([A-Za-z])(?=\d)|(\d)(?=[A-Za-z])/g, '$1$2 ');
  for (const candidate of [reference, split, normaliseForScan(reference)]) {
    if (DATE_VALUE_SHAPE.test(candidate) || DOB_LABEL_SHAPE.test(candidate)) return 'date_of_birth';
  }
  const splitFound = findPassportData(split, 'reference')[0];
  return splitFound ? splitFound.kind : null;
}

/**
 * True when a government reference may be put in an email. A reference that fails stays out of the
 * email; the traveler sees it after signing in.
 */
export function isEmailSafeGovernmentReference(reference: string): boolean {
  return governmentReferenceFinding(reference) === null;
}

export class PassportDataInEmailError extends Error {
  readonly findings: PassportDataFinding[];
  constructor(findings: PassportDataFinding[]) {
    super(`Email payload refused: ${findings.map((f) => `${f.kind} shape in ${f.where}`).join('; ')}`);
    this.name = 'PassportDataInEmailError';
    this.findings = findings;
  }
}

/** Thrown when a link, a destination name or a field label is not one the caller allowed. Never echoes the value. */
export class EmailContentNotAllowedError extends Error {
  readonly where: string;
  readonly reason: string;
  constructor(where: string, reason: string) {
    super(`Email payload refused: ${where}: ${reason}`);
    this.name = 'EmailContentNotAllowedError';
    this.where = where;
    this.reason = reason;
  }
}

const SENSITIVE_QUERY_KEY = /passport|birth|dob|mrz|surname|name|nationality|gender|sex/i;

function isLocalHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

/** Normalises one allowed origin. Throws when it is not `https://host[:port]` or `http://localhost[:port]`. */
export function parseAllowedOrigin(origin: string): string {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new Error('allowedOrigins must be origins such as "https://example.test"');
  }
  const secure = url.protocol === 'https:' || (url.protocol === 'http:' && isLocalHost(url.hostname));
  if (!secure || url.username || url.password || (url.pathname !== '/' && url.pathname !== '') || url.search || url.hash) {
    throw new Error('allowedOrigins must be https origins (or http://localhost in development) with no path, query or user');
  }
  return url.origin;
}

/**
 * Checks a link that goes into an email: https (http only for localhost), no user or password part, on
 * one of the allowed origins, and nothing in the query or fragment that looks like personal data.
 * Returns the reason it is refused, or `null` when it is fine.
 */
export function linkProblem(link: string, allowedOrigins: readonly string[]): string | null {
  if (/[\s\u0000-\u001f\u007f<>"'`\\]/.test(link)) return 'link contains spaces, quotes or control characters';
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return 'link is not a URL';
  }
  if (url.username || url.password || /^[a-z]+:\/\/[^/?#]*@/i.test(link)) return 'link has a user or password part';
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && isLocalHost(url.hostname))) return 'link must be https (http is allowed for localhost only)';
  if (!allowedOrigins.includes(url.origin)) return 'link is not on an allowed origin';
  for (const [key, value] of url.searchParams) {
    if (SENSITIVE_QUERY_KEY.test(key)) return 'link has a query parameter named like personal data';
    if (DATE_VALUE_SHAPE.test(value) || /^[A-Za-z]{0,3}\d{6,9}$/.test(normaliseForScan(value))) return 'link has a query value shaped like personal data';
  }
  const fragment = decodeURIComponent(url.hash.replace(/\+/g, ' '));
  if (DATE_VALUE_SHAPE.test(fragment) || SENSITIVE_QUERY_KEY.test(fragment)) return 'link has a fragment shaped like personal data';
  return null;
}
