'use client';

import { POLICY } from '@evisa/core';
import '@evisa/ui/styles/index.css';
import { asLocale, DEFAULT_LOCALE, LOCALE_INFO, type Locale } from '@/i18n/locale';
import { ErrorScreen } from '@/components/ErrorScreen';

/** The layout is gone when this renders, but its language still stands on the document. */
function documentLocale(): Locale {
  return (typeof document === 'undefined' ? undefined : asLocale(document.documentElement.lang)) ?? DEFAULT_LOCALE;
}

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const locale = documentLocale();
  return (
    <html lang={locale} dir={LOCALE_INFO[locale].dir} data-theme="light">
      <body>
        <div className="dv-page dv-shell">
          <ErrorScreen reset={reset} supportEmail={POLICY.brand.supportEmail} />
        </div>
      </body>
    </html>
  );
}
