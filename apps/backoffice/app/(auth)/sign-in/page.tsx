import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Notice } from '@evisa/ui';
import { AuthCard } from '@/components/AuthCard';
import { ActionForm, SubmitButton, TextInput } from '@/components/forms';
import { getSessionState, safeNext } from '@/lib/session';
import { t } from '@/messages/en';
import { signInAction } from '../actions';

export const metadata: Metadata = { title: t('signIn.title') };

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const s = await getSessionState();
  if (s.state === 'ok') redirect('/applications');
  if (s.state === 'enrol') redirect('/enrol');
  const next = typeof sp.next === 'string' ? safeNext(sp.next) : '';
  return (
    <AuthCard title={t('signIn.title')}>
      {sp.invited || sp.reset ? <Notice tone="success" role="status">{t('reset.done')}</Notice> : null}
      {sp.expired ? <Notice tone="warning" role="status">{t('code.expired')}</Notice> : null}
      {sp.locked ? <Notice tone="warning" role="status" data-testid="code-locked">{t('code.lockedSignedOut')}</Notice> : null}
      <ActionForm action={signInAction}>
        <input type="hidden" name="next" value={next} />
        <TextInput name="email" type="email" label={t('signIn.email')} autoComplete="username" autoFocus required spellCheck={false} />
        <TextInput name="password" type="password" label={t('signIn.password')} autoComplete="current-password" required />
        <SubmitButton variant="primary" block>{t('signIn.submit')}</SubmitButton>
      </ActionForm>
      <p className="bo-p"><Link href="/forgot-password">{t('signIn.forgot')}</Link></p>
    </AuthCard>
  );
}
