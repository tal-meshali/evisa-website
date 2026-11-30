/** Parameters for @evisa/legal, from POLICY and the country configs. Nothing is confirmed: pending markers show. */
import 'server-only';
import { POLICY } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { COLLECTION_NOTICE, getLegalPage, isPublicLegalSlug, listLegalPages, SPECIAL_CATEGORY_NOTICE, type SpecialCategoryNotice } from '@evisa/legal';
import { countryStates, listCountries, officialUrl } from './data';
import { absoluteUrl } from './env';

/** Date of the last change to the legal drafts as wired into the site. */
const LEGAL_LAST_UPDATED = '2026-11-29';

export async function legalParams() {
  const states = await countryStates();
  const countries = listCountries()
    .filter((c) => states[c.code] === 'live')
    .map((c) => ({ name: c.content.name.en, officialUrl: officialUrl(c) ?? '' }))
    .filter((c) => c.officialUrl);
  return {
    brand: POLICY.brand,
    retention: POLICY.retention,
    refunds: POLICY.refunds,
    vat: POLICY.vat,
    chargeCurrency: POLICY.chargeCurrency,
    lastUpdated: LEGAL_LAST_UPDATED,
    countries,
    privacyPolicyUrl: absoluteUrl('/legal/privacy'),
    // Open decisions stay open: no group is confirmed, so every plan default prints with its pending marker.
    confirmed: { retention: false, refunds: false, vat: false, marketsServed: false },
  };
}

export async function legalPage(slug: string) {
  if (!isPublicLegalSlug(slug)) return null;
  return getLegalPage(slug, (await legalParams()) as never);
}

export async function collectionNotice() {
  return COLLECTION_NOTICE((await legalParams()) as never);
}

export function publicLegalPages() {
  return listLegalPages('public');
}

/**
 * The religion / health notice for a country (Tal's decision A), or null when its form asks neither.
 * Built on the server from the order's own config: the hash stored with the consent is of this exact text,
 * never of anything the browser sent.
 */
export async function specialCategoryNotice(config: OfferedCountry): Promise<SpecialCategoryNotice | null> {
  const categories = [...new Set(config.fields.filter((f) => f.specialCategory && f.level === 'traveler').map((f) => f.specialCategory!.category))];
  if (categories.length === 0) return null;
  return SPECIAL_CATEGORY_NOTICE((await legalParams()) as never, { countryName: config.content.name.en, categories });
}
