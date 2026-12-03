import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { ActionForm, SubmitButton, TextInput } from '@/components/forms';
import { safeNext } from '@/lib/session';
import { t } from '@/messages/en';
import { verifyRecoveryAction } from '../../actions';

export const metadata: Metadata = { title: t('recovery.title') };

export default async function RecoveryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? safeNext(sp.next) : '';
  return (
    <AuthCard title={t('recovery.title')}>
      <p className="bo-p">{t('recovery.body')}</p>
      <ActionForm action={verifyRecoveryAction}>
        <input type="hidden" name="next" value={next} />
        <TextInput name="code" label={t('recovery.label')} autoComplete="off" autoFocus required spellCheck={false} latin />
        <SubmitButton variant="primary" block>{t('code.submit')}</SubmitButton>
      </ActionForm>
      <p className="bo-p bo-muted">{t('recovery.none')}</p>
      <p className="bo-p"><Link href="/sign-in">{t('signIn.toSignIn')}</Link></p>
    </AuthCard>
  );
}
