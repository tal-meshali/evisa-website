import type { MetadataRoute } from 'next';
import { countryStates, indexable, listCountries } from '@/lib/data';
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
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/pricing` },
    { url: `${SITE_URL}/help` },
    ...countries.map((c) => ({ url: `${SITE_URL}/visa/${c.content.slug}` })),
  ];
}
