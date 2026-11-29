/**
 * Development and test helper: treat every offered country config as verified, so it can be switched Live
 * on a developer machine and by the seed script. No real config is verified yet (verification needs one
 * watched real filing), which is correct for production and would otherwise leave nothing orderable locally.
 * Refuses to run when NODE_ENV is "production".
 */
import type { CountryConfig } from '@evisa/countries';
import type { CountryResolver } from './client';

export function devCountries(resolver: CountryResolver, env: Record<string, string | undefined> = process.env): CountryResolver {
  if (env.NODE_ENV === 'production') throw new Error('devCountries() must never be used in production');
  return (code, version) => {
    const c = resolver(code, version);
    if (!c || c.availability !== 'offered') return c;
    return { ...c, verification: { ...c.verification, fieldsVerified: true, notes: `${c.verification.notes ?? ''} [DEV ONLY: marked verified by devCountries()]`.trim() } } as CountryConfig;
  };
}
