import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { PasswordLinkForm, PreferencesForm, RecoveryCodesForm } from '@/components/AccountForms';
import { auth } from '@/lib/auth';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';
import { signOutEverywhereAction } from '../../(auth)/actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('account.title') };

/** The signed-in person's own account (DESIGN.md 2.6). Staff management stays in the CLI (ASSUMPTIONS.md). */
export default async function AccountPage() {
  const s = await requireStaff('/account');
  const jar = await cookies();
  const theme = jar.get('bo_theme')?.value ?? 'light';
  // How many recovery codes are left (DESIGN section 2, rule 7). Server-only library call; the codes stay here.
  const left = await auth.api.viewBackupCodes({ body: { userId: s.userId } }).then((r) => r.backupCodes.length, () => null);
  return (
    <>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{t('account.title')}</h1>
        <span className="dv-app__meta">{s.staff.displayName} · {t(s.staff.role === 'admin' ? 'role.admin' : 'role.agent')}</span>
      </div>
      <section className="bo-card bo-card--narrow" aria-labelledby="pw-title">
        <h2 className="bo-h2" id="pw-title">{t('account.changePassword')}</h2>
        <PasswordLinkForm email={s.email} />
      </section>
      <section className="bo-card bo-card--narrow" aria-labelledby="codes-title">
        <h2 className="bo-h2" id="codes-title">{t('account.codes.title')}</h2>
        {left !== null ? <p className="bo-p" data-testid="codes-left">{t('account.codesLeft', { n: left })}</p> : null}
        <RecoveryCodesForm />
      </section>
      <section className="bo-card bo-card--narrow" aria-labelledby="prefs-title">
        <h2 className="bo-h2" id="prefs-title">{t('account.theme')}</h2>
        <PreferencesForm theme={theme} />
      </section>
      <section className="bo-card bo-card--narrow" aria-labelledby="all-title">
        <h2 className="bo-h2" id="all-title">{t('account.signOutAll')}</h2>
        <form action={signOutEverywhereAction}>
          <button type="submit" className="dv-btn dv-btn--secondary dv-btn--sm" data-testid="sign-out-all">{t('account.signOutAll')}</button>
        </form>
      </section>
    </>
  );
}
