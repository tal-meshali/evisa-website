import Link from 'next/link';
import type { ReactNode } from 'react';
import { BackofficeShell } from '@evisa/ui';
import { IdleGuard } from '@/components/IdleGuard';
import { LiveRegion } from '@/components/LiveRegion';
import { NotificationBell } from '@/components/NotificationBell';
import { ShellNav } from '@/components/ShellNav';
import { notificationFeed } from '@/lib/notifications';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';
import { keepAliveAction, signOutAction } from '../(auth)/actions';
import { markNotificationsReadAction } from './notification-actions';

/** The shell of every authenticated page. Each page calls `requireStaff()` again: a layout is not a gate. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const { staff, actor } = await requireStaff();
  // A failed read leaves the bell without a count; it asks again by itself.
  const notifications = await notificationFeed(actor).catch(() => null);
  // The automatic filer and the mailbox status watcher start with the server (instrumentation.ts), not here.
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
        <div className="bo-topbar"><NotificationBell initial={notifications} markRead={markNotificationsReadAction} /></div>
        <div id="main" tabIndex={-1} className="bo-main">{children}</div>
      </BackofficeShell>
      <LiveRegion />
      <IdleGuard keepAlive={keepAliveAction} signOut={signOutAction} labels={{ title: t('idle.title'), body: t('idle.body'), stay: t('idle.stay') }} />
    </>
  );
}
