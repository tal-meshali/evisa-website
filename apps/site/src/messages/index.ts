/**
 * The one messages module of the site. Every traveler-facing string goes through t() or rich(); all
 * formatting (money, dates, lists, plurals) lives here so a Hebrew locale changes one place.
 * Safe to import from client components: it holds copy only.
 */
import { formatMoney as uiFormatMoney } from '@evisa/ui';
import { en, type MessageKey } from './en';

export type { MessageKey };
export const LOCALE = 'en' as const;
const INTL_LOCALE = 'en-GB';
export const TIME_ZONE = 'Asia/Jerusalem';

export type Params = Record<string, string | number>;

function fill(template: string, params?: Params): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (params && name in params ? String(params[name]) : whole));
}

/** The message for a key, with {placeholders} filled. Unknown placeholders stay visible so a gap is noticed. */
export function t(key: MessageKey, params?: Params): string {
  return fill(en[key], params);
}

export function hasMessage(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(en, key);
}

/** Plural messages have `.one` and `.other` keys; `{count}` is filled in. */
export function plural(base: string, count: number, params?: Params): string {
  const rule = new Intl.PluralRules(LOCALE).select(count);
  const key = `${base}.${rule}`;
  const chosen = hasMessage(key) ? key : (`${base}.other` as MessageKey);
  return t(chosen, { ...params, count });
}

export type RichPart = string | { tag: string; text: string };

/** Splits a message with <tag>…</tag> marks into parts; the Rich component maps tags to elements. */
export function parts(key: MessageKey, params?: Params): RichPart[] {
  const text = t(key, params);
  const out: RichPart[] = [];
  const re = /<(\w+)>(.*?)<\/\1>/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ tag: m[1]!, text: m[2]! });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** The message as plain text, tags removed (page titles, aria labels). */
export function plain(key: MessageKey, params?: Params): string {
  return parts(key, params).map((p) => (typeof p === 'string' ? p : p.text)).join('');
}

export function formatMoney(amountMinor: number, currency: string): string {
  return uiFormatMoney(amountMinor, currency, { locale: 'en-IL' });
}

const isoDateRe = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Calendar date "12 May 2027" from YYYY-MM-DD. Never numeric-only. */
export function formatDate(iso: string): string {
  const m = isoDateRe.exec(iso);
  if (!m) return iso;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return new Intl.DateTimeFormat(INTL_LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

export function formatDateRange(from: string, to: string): string {
  return t('format.dateRange', { from: formatDate(from), to: formatDate(to) });
}

/** The calendar date of an instant in Israel. */
export function formatInstantDate(at: Date): string {
  return new Intl.DateTimeFormat(INTL_LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE }).format(at);
}

/** "3 May 2027, 14:02" in Israel time; wrap with format.israelTime the first time on a page. */
export function formatInstant(at: Date, withZone = false): string {
  const text = new Intl.DateTimeFormat(INTL_LOCALE, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIME_ZONE }).format(at);
  return withZone ? t('format.israelTime', { dateTime: text }) : text;
}

export function formatList(items: string[]): string {
  return new Intl.ListFormat(INTL_LOCALE, { style: 'long', type: 'conjunction' }).format(items);
}

/** "Google or Apple". */
export function formatListOr(items: string[]): string {
  return new Intl.ListFormat(INTL_LOCALE, { style: 'long', type: 'disjunction' }).format(items);
}

export function monthNames(style: 'long' | 'short' = 'long'): string[] {
  return Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(INTL_LOCALE, { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1))));
}

/** Today's calendar date in Israel, YYYY-MM-DD: the date business rules use. */
export function todayInIsrael(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function travelersCount(count: number): string {
  return plural('count.travelers', count);
}

/**
 * "{givenNames} {surname}", or "Traveler 2" when both are empty. `position` is the service layer's 0-based
 * application position; the label counts from 1.
 */
export function travelerName(answers: { givenNames?: unknown; surname?: unknown } | null | undefined, position: number): string {
  const name = [answers?.givenNames, answers?.surname].filter((v): v is string => typeof v === 'string' && v.trim() !== '').join(' ');
  return name || t('travelers.unnamed', { n: position + 1 });
}

/** Text of a config value ({ en, he }) in the current locale. */
export function loc(text: { en: string; he?: string } | undefined | null): string {
  return text?.en ?? '';
}

/** The working days of POLICY.workWeek as text, e.g. "Sunday to Thursday" (review N5). */
export function workDays(days: readonly number[]): string {
  const name = (d: number) => new Intl.DateTimeFormat(INTL_LOCALE, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + d)));
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 0) return '';
  const contiguous = sorted.every((d, i) => i === 0 || d === sorted[i - 1]! + 1);
  return contiguous && sorted.length > 2 ? `${name(sorted[0]!)} to ${name(sorted[sorted.length - 1]!)}` : sorted.map(name).join(', ');
}
