/**
 * Which language a visitor sees. Client-safe and pure; the request reading is in messages/server.ts.
 *
 * 1. `?lang=he` in the address (links from search engines, shared links).
 * 2. The visitor's own choice, or what was settled on the first visit (cookie).
 * 3. The visitor's country, when the host in front of the site tells it.
 * 4. No country known: Hebrew when the browser asks for it, and LocationLanguage.tsx then looks at the
 *    browser's time zone. The site never asks for the browser's location permission.
 *
 * To add a language: a messages file, its entry in MESSAGES (messages/index.ts), the countries it is the default
 * for here, and translations in @evisa/countries, @evisa/legal and @evisa/emails.
 */
export const LOCALES = ['en', 'he'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_INFO: Record<Locale, { dir: 'ltr' | 'rtl'; intl: string; money: string; name: string; short: string }> = {
  en: { dir: 'ltr', intl: 'en-GB', money: 'en-IL', name: 'English', short: 'EN' },
  he: { dir: 'rtl', intl: 'he-IL', money: 'he-IL', name: 'עברית', short: 'עב' },
};

/** The default language of a country (ISO alpha-2). Countries that are not here get English. */
const COUNTRY_LOCALE: Record<string, Locale> = { IL: 'he' };
/** Time zones that place a browser in one of those countries. */
const TIME_ZONE_COUNTRY: Record<string, string> = { 'Asia/Jerusalem': 'IL', 'Asia/Tel_Aviv': 'IL', Israel: 'IL' };

/** Headers in which common hosts pass the visitor's country (Vercel, Cloudflare, CloudFront, Google App Engine, generic). */
const COUNTRY_HEADERS = ['x-vercel-ip-country', 'cf-ipcountry', 'cloudfront-viewer-country', 'x-appengine-country', 'x-country-code'];

export const LANG_COOKIE = 'dv_lang';
/** A year. Not http-only: LocationLanguage.tsx reads it. */
export const LANG_COOKIE_OPTIONS = { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production' };
export const LANG_PARAM = 'lang';
/** Set by proxy.ts from `?lang=`. */
export const LANG_HEADER = 'x-dv-lang';

export function asLocale(value: unknown): Locale | undefined {
  return LOCALES.find((l) => l === value);
}

export function localeForCountry(country: string): Locale {
  return COUNTRY_LOCALE[country.toUpperCase()] ?? DEFAULT_LOCALE;
}

export function countryOfTimeZone(timeZone: string | undefined): string | undefined {
  return timeZone ? TIME_ZONE_COUNTRY[timeZone] : undefined;
}

function requestCountry(get: (name: string) => string | null): string | undefined {
  for (const name of COUNTRY_HEADERS) {
    const value = get(name)?.trim().toUpperCase();
    // XX and T1 are Cloudflare's "unknown" and "Tor".
    if (value && /^[A-Z]{2}$/.test(value) && value !== 'XX') return value;
  }
  return undefined;
}

/** The browser's most wanted language that the site has. */
function acceptedLocale(header: string | null): Locale | undefined {
  const wanted = (header ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => /^\s*q=([\d.]+)/.exec(p)?.[1]).find(Boolean);
      return { base: tag.split('-')[0] === 'iw' ? 'he' : tag.split('-')[0], q: q === undefined ? 1 : Number(q) };
    })
    .filter((w) => w.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const w of wanted) {
    const found = asLocale(w.base);
    if (found) return found;
  }
  return undefined;
}

export interface LocaleDecision {
  locale: Locale;
  /** True when nothing said where the visitor is: the browser's time zone may still correct the guess. */
  guessed: boolean;
}

export function resolveLocale(get: (name: string) => string | null, cookie: string | undefined): LocaleDecision {
  const settled = asLocale(get(LANG_HEADER)) ?? asLocale(cookie);
  if (settled) return { locale: settled, guessed: false };
  const country = requestCountry(get);
  if (country) return { locale: localeForCountry(country), guessed: false };
  return { locale: acceptedLocale(get('accept-language')) ?? DEFAULT_LOCALE, guessed: true };
}
