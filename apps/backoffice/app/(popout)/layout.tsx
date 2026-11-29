import type { ReactNode } from 'react';
import { IdleGuard } from '@/components/IdleGuard';
import { LiveRegion } from '@/components/LiveRegion';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';
import { keepAliveAction, signOutAction } from '../(auth)/actions';

/** The pop-out window (DESIGN.md 7.10): no navigation, same session rules. Each page calls `requireStaff()` again. */
export default async function PopoutLayout({ children }: { children: ReactNode }) {
  await requireStaff();
  return (
    <>
      <main id="main" tabIndex={-1} className="bo-popout">{children}</main>
      <LiveRegion />
      <IdleGuard keepAlive={keepAliveAction} signOut={signOutAction} labels={{ title: t('idle.title'), body: t('idle.body'), stay: t('idle.stay') }} />
    </>
  );
}
