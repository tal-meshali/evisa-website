import Link from 'next/link';
import type { ReactNode } from 'react';
import { BackofficeShell } from '@evisa/ui';
import { IdleGuard } from '@/components/IdleGuard';
import { LiveRegion } from '@/components/LiveRegion';
import { ShellNav } from '@/components/ShellNav';
import { ensureAutoFiler } from '@/lib/browser-filing';
import { requireStaff } from '@/lib/session';
import { ensureStatusWatcher } from '@/lib/status-watcher';
import { t } from '@/messages/en';
import { keepAliveAction, signOutAction } from '../(auth)/actions';

/** The shell of every authenticated page. Each page calls `requireStaff()` again: a layout is not a gate. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { staff } = await requireStaff();
  // Automatic filing (Tal 2026-12-05): ready Morocco filings start on their own in this server process.
  ensureAutoFiler();
  // The mailbox status watcher (Tal 2026-12-05): government emails move filed requests on, on a schedule.
  ensureStatusWatcher();
  const user = (
    <span className="bo-nav-user">
      <Link href="/account">{t('nav.account', { name: staff.displayName, role: t(staff.role === 'admin' ? 'role.admin' : 'role.agent') })}</Link>
      <span className="bo-small">{t('common.israelTime')}</span>
      <button type="submit" form="sign-out-form" className="dv-btn dv-btn--ghost dv-btn--sm">{t('nav.signOut')}</button>
    </span>
  );
  return (
    <>
      <a className="bo-skip" href="#main">{t('nav.skip')}</a>
      <form id="sign-out-form" action={signOutAction} hidden />
      <BackofficeShell
        nav={<ShellNav user={user} labels={{ brand: t('app.brand'), product: t('app.product'), applications: t('nav.applications'), countries: t('nav.countries'), pricing: t('nav.pricing'), nav: t('nav.label') }} />}
      >
        <div id="main" tabIndex={-1} className="bo-main">{children}</div>
      </BackofficeShell>
      <LiveRegion />
      <IdleGuard keepAlive={keepAliveAction} signOut={signOutAction} labels={{ title: t('idle.title'), body: t('idle.body'), stay: t('idle.stay') }} />
    </>
  );
}
