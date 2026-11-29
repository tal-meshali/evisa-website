/**
 * Country configs for the back office. One resolver for the service layer and the pages.
 *
 * - production: the real registry, unchanged (`canGoLive` blocks configs no real filing has confirmed).
 * - development: the real registry through `devCountries` (every offered config counts as verified, as the
 *   seed does; `devCountries` itself refuses to run in production).
 */
import 'server-only';
import { getCountry, listCountries, type CountryConfig, type OfferedCountry } from '@evisa/countries';
import { devCountries } from '@evisa/db';
import { ENV } from './env';

const registry = ENV.isProduction ? getCountry : devCountries(getCountry);

export function resolveCountry(code: string): CountryConfig | undefined {
  return registry(code.toUpperCase());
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
