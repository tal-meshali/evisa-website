/**
 * Country configs for the back office. One resolver for the service layer and the pages.
 *
 * - production: the real registry, unchanged (`canGoLive` blocks configs no real filing has confirmed).
 * - development: the real registry through `devCountries` (every offered config counts as verified, as the
 *   seed does; `devCountries` itself refuses to run in production).
 */
import 'server-only';
import { getCountry, getCountryVersion, listCountries, type CountryConfig, type OfferedCountry } from '@evisa/countries';
import { devCountries } from '@evisa/db';
import { ENV } from './env';

/** A paid order keeps the config version it was paid under; the service asks for it by number. */
const versioned = (code: string, version?: number): CountryConfig | undefined =>
  version === undefined ? getCountry(code) : getCountryVersion(code, version);
/**
 * `BO_COUNTRIES_AS_IS=1` (tests) serves the configs unchanged outside production too, so the Live switch
 * is refused for configs no real filing has confirmed, exactly as in production.
 */
const registry = ENV.isProduction || process.env.BO_COUNTRIES_AS_IS === '1' ? versioned : devCountries(versioned);

export function resolveCountry(code: string, version?: number): CountryConfig | undefined {
  return registry(code.toUpperCase(), version);
}

/** The config an order was paid under (falls back to the latest one). */
export function orderConfig(code: string, version?: number | null): OfferedCountry | undefined {
  const c = (version ? resolveCountry(code, version) : undefined) ?? resolveCountry(code);
  return c && c.availability === 'offered' ? c : undefined;
}

export function allCountries(): CountryConfig[] {
  return listCountries().map((c) => resolveCountry(c.code) ?? c);
}

export function offeredCountries(): OfferedCountry[] {
  return allCountries().filter((c): c is OfferedCountry => c.availability === 'offered');
}

export function offered(code: string): OfferedCountry | undefined {
  const c = resolveCountry(code);
  return c && c.availability === 'offered' ? c : undefined;
}

export const countryName = (code: string): string => resolveCountry(code)?.content.name.en ?? code;
