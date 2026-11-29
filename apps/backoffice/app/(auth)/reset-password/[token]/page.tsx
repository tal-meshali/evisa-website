import type { Metadata } from 'next';
import Link from 'next/link';
import { Notice } from '@evisa/ui';
import { AuthCard } from '@/components/AuthCard';
import { PasswordForm } from '@/components/PasswordForm';
import { tokenState } from '@/lib/staff-admin';
import { t } from '@/messages/en';

export const metadata: Metadata = { title: t('reset.title') };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const state = await tokenState(token);
  if (!state.valid)
    return (
      <AuthCard title={t('reset.title')}>
        <Notice tone="danger" role="alert">{t('reset.expired')}</Notice>
        <p className="bo-p"><Link href="/forgot-password">{t('signIn.forgot')}</Link></p>
      </AuthCard>
    );
  return (
    <AuthCard title={t('reset.title')}>
      <PasswordForm token={token} kind="reset" email={state.email} submit={t('invite.submit')} />
    </AuthCard>
  );
}
