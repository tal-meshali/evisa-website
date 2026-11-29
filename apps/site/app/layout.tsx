import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { POLICY } from '@evisa/core';
import { PageShell } from '@evisa/ui';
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
 * Fonts: the design asks for Rubik and Frank Ruhl Libre through next/font. This build environment may not
 * contact Google Fonts, so no font is downloaded and the --font-sans / --font-serif variables of @evisa/ui
 * fall back to their system stacks. To switch the real fonts on, see README ("Fonts").
 * Theme: light only in release 1 (DESIGN 3.9).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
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
