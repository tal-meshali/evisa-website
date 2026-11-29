import type { ReactNode } from 'react';
import { Card } from '@evisa/ui';
import { t } from '@/messages/en';

/** The centered card of the sign-in pages: brand line, one h1, no side navigation. */
export function AuthCard({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <main className="bo-auth" id="main">
      <Card variant="flat" className={wide ? 'bo-auth__card bo-auth__card--wide' : 'bo-auth__card'}>
        <p className="bo-auth__brand">{t('signIn.brandLine')}</p>
        <h1 className="bo-auth__title">{title}</h1>
        {children}
        <p className="bo-muted bo-small bo-p">{t('app.notGovernment')}</p>
      </Card>
    </main>
  );
}
