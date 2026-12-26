import { describe, expect, it } from 'vitest';
import { countryOfTimeZone, localeForCountry, resolveLocale } from './locale';

const ask = (headers: Record<string, string>, cookie?: string) => resolveLocale((name) => headers[name] ?? null, cookie);

describe('which language a visitor sees (Tal, 2026-12-26)', () => {
  it('Hebrew in Israel and English everywhere else, whatever the browser asks for', () => {
    expect(ask({ 'x-vercel-ip-country': 'IL', 'accept-language': 'en-US,en;q=0.9' })).toEqual({ locale: 'he', guessed: false });
    expect(ask({ 'cf-ipcountry': 'il' }).locale).toBe('he');
    for (const country of ['US', 'FR', 'MA']) expect(ask({ 'cf-ipcountry': country, 'accept-language': 'he' }), country).toEqual({ locale: 'en', guessed: false });
  });

  it("the visitor's own choice wins over the country, and ?lang= over both", () => {
    expect(ask({ 'cf-ipcountry': 'IL' }, 'en')).toEqual({ locale: 'en', guessed: false });
    expect(ask({ 'cf-ipcountry': 'US' }, 'he').locale).toBe('he');
    expect(ask({ 'cf-ipcountry': 'US', 'x-dv-lang': 'he' }, 'en').locale).toBe('he');
  });

  it('with no country known, follows the browser language and leaves the time zone a say', () => {
    expect(ask({ 'accept-language': 'he-IL,he;q=0.9,en;q=0.8' })).toEqual({ locale: 'he', guessed: true });
    expect(ask({ 'accept-language': 'iw' }).locale).toBe('he');
    expect(ask({ 'accept-language': 'en-US,he;q=0.5' }).locale).toBe('en');
    expect(ask({ 'accept-language': 'fr-FR,he;q=0.4,en;q=0.7' }).locale).toBe('en');
    expect(ask({ 'accept-language': 'he;q=0' }).locale).toBe('en');
    for (const unknown of ['XX', 'T1']) expect(ask({ 'cf-ipcountry': unknown })).toEqual({ locale: 'en', guessed: true });
    expect(ask({})).toEqual({ locale: 'en', guessed: true });
  });

  it('ignores values it does not know', () => {
    expect(ask({ 'x-dv-lang': 'xx' }, '<script>')).toEqual({ locale: 'en', guessed: true });
    expect(ask({ 'cf-ipcountry': 'Israel' }).guessed).toBe(true);
  });

  it('places the Israeli time zones, and no other', () => {
    for (const zone of ['Asia/Jerusalem', 'Asia/Tel_Aviv', 'Israel']) expect(localeForCountry(countryOfTimeZone(zone)!)).toBe('he');
    for (const zone of ['Europe/Paris', 'UTC', undefined]) expect(countryOfTimeZone(zone)).toBeUndefined();
  });
});
