'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { countryOfTimeZone, LANG_COOKIE, localeForCountry, type Locale } from '@/i18n/locale';

/**
 * Rendered only when the request did not say where the visitor is. The browser's time zone tells the country
 * without asking for the location permission. Settled for this visit only (session cookie), and never over a choice.
 */
export function LocationLanguage({ shown }: { shown: Locale }) {
  const router = useRouter();
  useEffect(() => {
    const country = countryOfTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (!country || localeForCountry(country) === shown) return;
    if (document.cookie.split('; ').some((c) => c.startsWith(`${LANG_COOKIE}=`))) return;
    document.cookie = `${LANG_COOKIE}=${localeForCountry(country)}; path=/; samesite=lax`;
    router.refresh();
  }, [router, shown]);
  return null;
}
