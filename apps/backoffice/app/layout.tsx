import '@fontsource-variable/rubik/wght.css';
import '@fontsource-variable/frank-ruhl-libre/wght.css';
import '@evisa/ui/styles/index.css';
import './backoffice.css';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { t } from '@/messages/en';

export const metadata: Metadata = {
  title: { default: t('app.product'), template: `%s · ${t('app.product')}` },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  referrer: 'no-referrer',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Nothing in the back office is static: every route is rendered per request.
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: ReactNode }) {
  const theme = (await cookies()).get('bo_theme')?.value;
  // Light is the default; "system" leaves the attribute out so the device preference applies.
  const dataTheme = theme === 'dark' ? 'dark' : theme === 'system' ? undefined : 'light';
  return (
    <html lang="en" dir="ltr" data-product="backoffice" data-theme={dataTheme}>
      <body>{children}</body>
    </html>
  );
}
