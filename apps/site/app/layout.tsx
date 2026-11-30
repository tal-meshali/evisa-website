import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import { POLICY } from '@evisa/core';
import { PageShell } from '@evisa/ui';
import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@evisa/ui/styles/index.css';
import './site.css';
import { Footer, Header } from '@/components/Chrome';
import { SITE_URL } from '@/lib/env';
import { t } from '@/messages';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: t('meta.home', { brand: POLICY.brand.name }),
  description: t('meta.home.description', { brand: POLICY.brand.name }),
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/*
 * Fonts: Rubik and Frank Ruhl Libre (SIL Open Font License) are self-hosted from the @fontsource-variable
 * packages, so no request goes to Google Fonts and the CSP keeps font-src 'self'. Each subset (Latin, Hebrew,
 * ...) downloads only when a page uses its characters.
 * Theme: light only in release 1 (DESIGN 3.9).
 */
/*
 * Every page is rendered per request: the content security policy carries a fresh nonce (proxy.ts), and Next.js
 * can put it on its scripts only when it renders the page for that request. A prerendered page would ship
 * scripts without the nonce, which the policy then blocks. Reading the request headers here opts every route
 * out of static prerendering (trade-off noted in ASSUMPTIONS.md: no CDN-cached marketing pages).
 */
export default async function RootLayout({ children }: { children: ReactNode }) {
  await headers();
  return (
    <html lang="en" dir="ltr" data-theme="light">
      <body>
        <a className="site-skip" href="#main">
          {t('skip')}
        </a>
        <PageShell>
          <Header />
          {children}
          <Footer />
        </PageShell>
      </body>
    </html>
  );
}
