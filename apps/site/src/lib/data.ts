/**
 * Server-only data access: the one Db handle of the process, the country resolver and the country states.
 * Nothing here may be imported from a client component (the import of 'server-only' enforces it).
 */
import 'server-only';
import { getCountry, getCountryBySlug, listCountries, publicProjection, type CountryConfig, type OfferedCountry } from '@evisa/countries';
import { createDbFromEnv, devCountries, getCountryStates, versionedCountries, type CountryResolver, type Db } from '@evisa/db';
import { IS_PRODUCTION, SITE_URL } from './env';

/**
 * The version-aware registry resolver (paid orders are read with exactly `orders.config_version`). In
 * production it is used as it is (unverified configs cannot go Live). Anywhere else every offered config
 * counts as verified, otherwise nothing could be ordered locally (see @evisa/db README, "Changes after review" 3).
 */
export const countries: CountryResolver = IS_PRODUCTION ? versionedCountries : devCountries(versionedCountries);

type SiteDb = ReturnType<typeof createDbFromEnv>;
const globalRef = globalThis as unknown as { __evisaSiteDb?: SiteDb };

/** One pool per process (kept on globalThis so the dev server's hot reload does not open a new one). */
export function db(): SiteDb {
  globalRef.__evisaSiteDb ??= createDbFromEnv({ countries, fileBaseUrl: `${SITE_URL}/files` });
  return globalRef.__evisaSiteDb;
}
export type { Db };

export { getCountryBySlug, listCountries, publicProjection };

export function offeredCountry(code: string): OfferedCountry | undefined {
  const c = countries(code);
  return c && c.availability === 'offered' ? c : undefined;
}

export type CountryState = 'live' | 'draft' | 'comingSoon';

/** Live or Draft for offered countries (from the database), comingSoon otherwise. A failed read means Draft. */
export async function countryStates(): Promise<Record<string, CountryState>> {
  let states: Record<string, 'draft' | 'live'> = {};
  try {
    states = await getCountryStates(db(), { kind: 'system', id: 'site' }, {});
  } catch (error) {
    console.error('country state read failed', error instanceof Error ? error.name : 'error');
  }
  const out: Record<string, CountryState> = {};
  for (const c of listCountries()) out[c.code] = c.availability === 'offered' ? (states[c.code] === 'live' ? 'live' : 'draft') : 'comingSoon';
  return out;
}

/**
 * Whether search engines may index a country page: coming-soon pages always; an offered country only when it
 * is Live and its registry config is verified (`verification.fieldsVerified`). The check reads the registry
 * itself, not the development resolver, so a country that is Live only because of devCountries() is never
 * listed in the sitemap.
 */
export function indexable(config: CountryConfig, state: CountryState | undefined): boolean {
  if (config.availability !== 'offered') return true;
  const registry = getCountry(config.code);
  const verified = registry?.availability === 'offered' && registry.verification.fieldsVerified === true;
  return state === 'live' && verified;
}

/** The official government link, or undefined when the config says it is a stand-in (show no link). */
export function officialUrl(config: CountryConfig): string | undefined {
  if (config.availability === 'offered') return config.portal.officialUrl;
  return config.officialUrlPlaceholder ? undefined : config.officialUrl;
}
