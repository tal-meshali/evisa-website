/**
 * The one messages module of the site. Every traveler-facing string goes through t() or rich(); all
 * formatting (money, dates, lists, plurals) lives here, bound to one language.
 *
 * Get the functions for the visitor's language, never a fixed one:
 *  - `const { t } = await getMessages()` (./server) in async server code: pages, routes, actions;
 *  - `const { t } = useMessages()` (#use-messages) in components, on the server and in the browser alike;
 *  - `messagesFor(locale)` where the language comes from data (an order's emails).
 * Pure helpers take the `Messages` object as an argument. Safe to import from client components: copy only.
 */
import { formatMoney as uiFormatMoney } from '@evisa/ui';
import { LOCALE_INFO, type Locale } from '@/i18n/locale';
import { en, type MessageKey } from './en';
import { he } from './he';

export type { Locale, MessageKey };
export const TIME_ZONE = 'Asia/Jerusalem';
const MESSAGES: Record<Locale, Record<string, string>> = { en, he };

export type Params = Record<string, string | number>;
export type RichPart = string | { tag: string; text: string };

const RTL_LETTER = /[\u0590-\u08ff]/;
/**
 * A Latin value (a name, an email, an order number, "+972 …") inside a right-to-left sentence is wrapped in Unicode
 * isolates, so its parts and the punctuation around it keep their order.
 */
function isolate(value: string): string {
  return /[A-Za-z+]/.test(value) && !RTL_LETTER.test(value) ? `\u2068${value}\u2069` : value;
}

export function hasMessage(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(en, key);
}

/** Today's calendar date in Israel, YYYY-MM-DD: the date business rules use. */
export function todayInIsrael(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

const isoDateRe = /^(\d{4})-(\d{2})-(\d{2})$/;

function createMessages(locale: Locale) {
  const messages = MESSAGES[locale];
  const { dir, intl, money } = LOCALE_INFO[locale];
  const rtl = dir === 'rtl';

  function fill(template: string, params?: Params): string {
    return template.replace(/\{(\w+)\}/g, (whole, name: string) => {
      if (!params || !(name in params)) return whole;
      const value = String(params[name]);
      return rtl ? isolate(value) : value;
    });
  }

  /** The message for a key, with {placeholders} filled. Unknown placeholders stay visible so a gap is noticed. */
  function t(key: MessageKey, params?: Params): string {
    return fill(messages[key] ?? en[key], params);
  }

  /** Plural messages have `.one` and `.other` keys, and `.two` where a language has a dual; `{count}` is filled in. */
  function plural(base: string, count: number, params?: Params): string {
    const key = `${base}.${new Intl.PluralRules(locale).select(count)}`;
    return fill(messages[key] ?? messages[`${base}.other`] ?? key, { ...params, count });
  }

  /** Splits a message with <tag>…</tag> marks into parts; the Rich component maps tags to elements. */
  function parts(key: MessageKey, params?: Params): RichPart[] {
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
  function plain(key: MessageKey, params?: Params): string {
    return parts(key, params).map((p) => (typeof p === 'string' ? p : p.text)).join('');
  }

  function formatMoney(amountMinor: number, currency: string): string {
    return uiFormatMoney(amountMinor, currency, { locale: money });
  }

  /** Calendar date "12 May 2027" from YYYY-MM-DD. Never numeric-only. */
  function formatDate(iso: string): string {
    const m = isoDateRe.exec(iso);
    if (!m) return iso;
    const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
  }

  function formatDateRange(from: string, to: string): string {
    return t('format.dateRange', { from: formatDate(from), to: formatDate(to) });
  }

  /** The calendar date of an instant in Israel. */
  function formatInstantDate(at: Date): string {
    return new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE }).format(at);
  }

  /** "3 May 2027, 14:02" in Israel time; wrap with format.israelTime the first time on a page. */
  function formatInstant(at: Date, withZone = false): string {
    const text = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIME_ZONE }).format(at);
    return withZone ? t('format.israelTime', { dateTime: text }) : text;
  }

  function formatList(items: string[]): string {
    return new Intl.ListFormat(intl, { style: 'long', type: 'conjunction' }).format(items);
  }

  /** "Google or Apple". */
  function formatListOr(items: string[]): string {
    return new Intl.ListFormat(intl, { style: 'long', type: 'disjunction' }).format(items);
  }

  function monthNames(style: 'long' | 'short' = 'long'): string[] {
    return Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(intl, { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2000, i, 1))));
  }

  function travelersCount(count: number): string {
    return plural('count.travelers', count);
  }

  /**
   * "{givenNames} {surname}", or "Traveler 2" when both are empty. `position` is the service layer's 0-based
   * application position; the label counts from 1.
   */
  function travelerName(answers: { givenNames?: unknown; surname?: unknown } | null | undefined, position: number): string {
    const name = [answers?.givenNames, answers?.surname].filter((v): v is string => typeof v === 'string' && v.trim() !== '').join(' ');
    return name || t('travelers.unnamed', { n: position + 1 });
  }

  /** Text of a config value ({ en, he }) in this language; English when it has no translation (old config versions). */
  function loc(text: { en: string; he?: string | undefined } | undefined | null): string {
    return text?.[locale] ?? text?.en ?? '';
  }

  /** The working days of POLICY.workWeek as text, e.g. "Sunday to Thursday" (review N5). */
  function workDays(days: readonly number[]): string {
    const name = (d: number) => new Intl.DateTimeFormat(intl, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + d))).replace(/^יום /, '');
    const sorted = [...days].sort((a, b) => a - b);
    if (sorted.length === 0) return '';
    const contiguous = sorted.every((d, i) => i === 0 || d === sorted[i - 1]! + 1);
    return contiguous && sorted.length > 2 ? t('format.dateRange', { from: name(sorted[0]!), to: name(sorted[sorted.length - 1]!) }) : sorted.map(name).join(', ');
  }

  return { locale, dir, t, plural, parts, plain, formatMoney, formatDate, formatDateRange, formatInstantDate, formatInstant, formatList, formatListOr, monthNames, travelersCount, travelerName, loc, workDays };
}

/** The copy and formatting functions of one language. */
export type Messages = ReturnType<typeof createMessages>;

const cache = new Map<Locale, Messages>();
export function messagesFor(locale: Locale): Messages {
  let m = cache.get(locale);
  if (!m) cache.set(locale, (m = createMessages(locale)));
  return m;
}
