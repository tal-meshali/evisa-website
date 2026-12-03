import type { Metadata } from 'next';
import Link from 'next/link';
import { Notice } from '@evisa/ui';
import { AuthCard } from '@/components/AuthCard';
import { PasswordForm } from '@/components/PasswordForm';
import { tokenState } from '@/lib/staff-admin';
import { t } from '@/messages/en';

export const metadata: Metadata = { title: t('invite.title') };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const state = await tokenState(token);
  if (!state.valid)
    return (
      <AuthCard title={t('invite.title')}>
        <Notice tone="danger" role="alert">{t('invite.expired')}</Notice>
        <p className="bo-p"><Link href="/sign-in">{t('signIn.toSignIn')}</Link></p>
      </AuthCard>
    );
  return (
    <AuthCard title={t('invite.title')}>
      <p className="bo-p">{t('invite.body', { role: t(state.role === 'admin' ? 'role.admin' : 'role.agent') })}</p>
      <PasswordForm token={token} kind="invite" email={state.email} submit={t('invite.submit')} />
    </AuthCard>
  );
}
