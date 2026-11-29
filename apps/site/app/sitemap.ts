import type { MetadataRoute } from 'next';
import { countryStates, listCountries } from '@/lib/data';
import { SITE_URL } from '@/lib/env';

export const dynamic = 'force-dynamic';

/**
 * Home, pricing, help and the country pages that are Live or coming soon. An offered country that is still
 * Draft (its field list is unverified) is not listed and its page is noindex. Legal pages are drafts and
 * are noindex too, so they are left out until a lawyer has reviewed them.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const states = await countryStates();
  const countries = listCountries().filter((c) => states[c.code] === 'live' || states[c.code] === 'comingSoon');
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/pricing` },
    { url: `${SITE_URL}/help` },
    ...countries.map((c) => ({ url: `${SITE_URL}/visa/${c.content.slug}` })),
  ];
}
