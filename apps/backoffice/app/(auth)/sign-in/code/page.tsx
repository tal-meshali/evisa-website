import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/AuthCard';
import { ActionForm, SubmitButton, TextInput } from '@/components/forms';
import { safeNext } from '@/lib/session';
import { t } from '@/messages/en';
import { verifyCodeAction } from '../../actions';

export const metadata: Metadata = { title: t('code.title') };

export default async function CodePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === 'string' ? safeNext(sp.next) : '';
  return (
    <AuthCard title={t('code.title')}>
      <p className="bo-p">{t('code.body')}</p>
      <ActionForm action={verifyCodeAction}>
        <input type="hidden" name="next" value={next} />
        <TextInput name="code" label={t('code.label')} inputMode="numeric" autoComplete="one-time-code" autoFocus required maxLength={12} spellCheck={false} />
        <SubmitButton variant="primary" block>{t('code.submit')}</SubmitButton>
      </ActionForm>
      <p className="bo-p"><Link href={`/sign-in/recovery-code${next ? `?next=${encodeURIComponent(next)}` : ''}`}>{t('code.useRecovery')}</Link></p>
      <p className="bo-p"><Link href="/sign-in">{t('signIn.toSignIn')}</Link></p>
    </AuthCard>
  );
}
