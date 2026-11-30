/**
 * Formatting only. All times are Israel time, 24-hour clock, whatever the browser or server zone is.
 * Pure functions: safe to import from tests and from client components.
 */
export const TIME_ZONE = 'Asia/Jerusalem';

const part = (d: Date, opts: Intl.DateTimeFormatOptions): string => new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, ...opts }).format(d);

/** "YYYY-MM-DD" of an instant in Israel. */
export function israelDate(at: Date): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** A calendar date "2027-05-12" as "12 May 2027" (or "12 May" with `year: false`). No time zone involved. */
export function formatIsoDate(iso: string | null | undefined, opts: { year?: boolean } = {}): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return '';
  const text = `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ''}`;
  return opts.year === false ? text : `${text} ${m[1]}`;
}

/** Weekday name of a calendar date: "Tue". */
export function weekdayOfIsoDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return '';
  return WEEKDAYS[new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()] ?? '';
}

/** An instant as a date in Israel: "8 May 2027". */
export const formatDate = (at: Date, opts: { year?: boolean } = {}): string => formatIsoDate(israelDate(at), opts);

/** An instant as a time in Israel: "09:02". */
export const formatTime = (at: Date): string => part(at, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** "8 May 2027, 09:02" (or "8 May, 09:02" in dense lists). */
export const formatInstant = (at: Date, opts: { year?: boolean } = {}): string => `${formatDate(at, opts)}, ${formatTime(at)}`;

/** Days from one calendar date to another (b - a). */
export function isoDaysBetween(a: string, b: string): number {
  const ms = (s: string) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}

const ZERO_DECIMAL = new Set(['JPY', 'KRW', 'VND']);
export const minorDigits = (currency: string): number => (ZERO_DECIMAL.has(currency) ? 0 : 2);

/** Money as the back office shows it: ISO code then amount, "USD 77.00". Integer minor units in, no floats. */
export function formatMoney(amountMinor: number, currency: string): string {
  if (!Number.isInteger(amountMinor)) throw new Error('Money must be integer minor units');
  const digits = minorDigits(currency);
  const sign = amountMinor < 0 ? '-' : '';
  const abs = Math.abs(amountMinor).toString().padStart(digits + 1, '0');
  const whole = digits ? abs.slice(0, -digits) : abs;
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${currency} ${sign}${grouped}${digits ? `.${abs.slice(-digits)}` : ''}`;
}

/** "25", "25.5", "25.00" → integer minor units, or null when it is not a plain decimal amount. */
export function parseAmount(text: string, currency: string): number | null {
  const digits = minorDigits(currency);
  const m = /^(\d{1,9})(?:[.](\d{1,2}))?$/.exec(text.trim().replace(/,/g, ''));
  if (!m) return null;
  if (!digits && m[2]) return null;
  return Number(m[1]) * 10 ** digits + (digits ? Number((m[2] ?? '').padEnd(digits, '0')) : 0);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const MIME_NAMES: Record<string, string> = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/heic': 'HEIC', 'application/pdf': 'PDF' };
export const formatMime = (mime: string): string => MIME_NAMES[mime] ?? mime;
/** Same map as `fileExtensionFor` of @evisa/db (kept here because client code imports this module). */
export const extensionOf = (mime: string): string => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heic', 'image/webp': 'webp', 'application/pdf': 'pdf' })[mime] ?? 'bin';

/** "Surname, Given names" for lists; "Given Surname" for headings. Null parts are left out. */
/** "Tourist ETA · 30 days, double entry" + "double entry": the entries word only when the name does not already say it. */
export function productWithEntries(name: string, entries: string): string {
  return !entries || name.toLowerCase().includes(entries.toLowerCase()) ? name : `${name} · ${entries}`;
}

export function listName(surname: string | null, givenNames: string | null): string {
  return [surname, givenNames].filter(Boolean).join(', ');
}
export function displayName(surname: string | null, givenNames: string | null): string {
  const cap = (s: string) => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
  return [givenNames, surname].filter((x): x is string => !!x).map(cap).join(' ');
}
