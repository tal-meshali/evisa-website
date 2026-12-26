import type { MetadataRoute } from 'next';
import { countryStates, indexable, listCountries } from '@/lib/data';
import { languageAddresses } from '@/i18n/alternates';
import { SITE_URL } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Home, pricing, help and the country pages that may be indexed: coming-soon pages,
 * and offered countries that are Live with a verified config (see indexable()). An unverified country is
 * never listed, even when development switched it Live.
 * Legal pages are unreviewed drafts and noindex, so they are left out until a lawyer has signed them off.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const states = await countryStates();
  const countries = listCountries().filter((c) => indexable(c, states[c.code]));
  return ['/', '/pricing', '/help', ...countries.map((c) => `/visa/${c.content.slug}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
    alternates: { languages: Object.fromEntries(Object.entries(languageAddresses(path)).map(([lang, address]) => [lang, `${SITE_URL}${address}`])) },
  }));
}
