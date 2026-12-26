import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { POLICY } from '@evisa/core';
import { Card, Heading, Main, Narrow, Notice, Text, TextField } from '@evisa/ui';
import { SsoButtons } from '@/components/SsoButtons';
import { SubmitButton } from '@/components/SubmitButton';
import { currentSession, safeNext } from '@/lib/session';
import { ssoErrorKind } from '@/lib/sso.config';
import { getMessages } from '@/messages/server';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { title: t('meta.signin', { brand: POLICY.brand.name }), robots: { index: false, follow: false } };
}

export default async function SignInPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t } = await getMessages();
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await currentSession()) redirect(next ?? '/trips');
  // `error` comes back from a provider sign-in (/sign-in/sso, the callback, /sign-in/sso/done).
  const sso = ssoErrorKind(query.error);
  const error = query.e === 'send' ? t('signin.sendFailed') : query.e === 'limit' ? t('signin.code.tooSoon') : query.e === 'email' ? t('rule.email')
    : sso === 'unverified' ? t('signin.sso.unverified') : sso === 'failed' ? t('signin.sso.failed') : null;
  return (
    <Main id="main" topLarge>
      <Narrow className="dv-screen dv-stack dv-gap-6">
        <Heading level={1}>{t('signin.title')}</Heading>
        <Text size="lead">{t('signin.lead')}</Text>
        {error && query.e !== 'email' ? (
          <Notice tone="danger" role="alert">
            {error}
          </Notice>
        ) : null}
        <Card as="form" method="post" action="/sign-in/send">
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <TextField
            id="signin-email"
            name="email"
            type="email"
            label={t('signin.email.label')}
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            autoCapitalize="none"
            required
            message={query.e === 'email' && error ? { tone: 'error', text: error } : undefined}
          />
          <div>
            <SubmitButton>{t('signin.send')}</SubmitButton>
          </div>
        </Card>
        <SsoButtons next={next} />
      </Narrow>
    </Main>
  );
}
