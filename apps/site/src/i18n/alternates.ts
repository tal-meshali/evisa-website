/** hreflang links: the same address with `?lang=` always answers in that language (proxy.ts), so both can be found by search. */
import 'server-only';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { LANG_HEADER, LANG_PARAM, LOCALES } from './locale';

/** Relative addresses per language, and the one without a language, which follows the visitor's location. */
export function languageAddresses(path: string): Record<string, string> {
  return { ...Object.fromEntries(LOCALES.map((l) => [l, `${path}?${LANG_PARAM}=${l}`])), 'x-default': path };
}

export async function languageAlternates(path: string): Promise<Metadata['alternates']> {
  const asked = (await headers()).get(LANG_HEADER);
  return { canonical: asked ? `${path}?${LANG_PARAM}=${asked}` : path, languages: languageAddresses(path) };
}
