/** Parameters for @evisa/legal, from POLICY and the country configs. Nothing is confirmed: pending markers show. */
import 'server-only';
import { POLICY } from '@evisa/core';
import { COLLECTION_NOTICE, getLegalPage, isPublicLegalSlug, listLegalPages } from '@evisa/legal';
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
