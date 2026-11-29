import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { ForgotForm } from '@/components/ForgotForm';
import { t } from '@/messages/en';
import { forgotPasswordAction } from '../actions';

export const metadata: Metadata = { title: t('forgot.title') };

export default function ForgotPage() {
  return (
    <AuthCard title={t('forgot.title')}>
      <p className="bo-p">{t('forgot.body')}</p>
      <ForgotForm action={forgotPasswordAction} labels={{ email: t('signIn.email'), submit: t('forgot.submit'), sent: t('forgot.sent') }} />
      <p className="bo-p"><Link href="/sign-in">{t('signIn.toSignIn')}</Link></p>
    </AuthCard>
  );
}
