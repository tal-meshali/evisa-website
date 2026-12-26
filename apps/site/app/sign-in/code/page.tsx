import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { POLICY } from '@evisa/core';
import { Card, Cluster, Heading, Main, Narrow, Notice, Text, TextField } from '@evisa/ui';
import { SsoButtons } from '@/components/SsoButtons';
import { SubmitButton } from '@/components/SubmitButton';
import { currentSession, pendingEmail, safeNext } from '@/lib/session';
import { ssoNames } from '@/lib/ssoText';
import { getMessages } from '@/messages/server';
import { type MessageKey } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { title: t('meta.signin', { brand: POLICY.brand.name }), robots: { index: false, follow: false } };
}

const ERRORS: Record<string, MessageKey> = {
  wrong: 'signin.code.wrong',
  expired: 'signin.code.expired',
  locked: 'signin.code.locked',
  format: 'signin.code.format',
  soon: 'signin.code.tooSoon',
  send: 'signin.sendFailed',
};

export default async function SignInCodePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const m = await getMessages();
  const { t } = m;
  const query = await searchParams;
  const next = safeNext(query.next);
  const email = await pendingEmail();
  if (!email) {
    if (await currentSession()) redirect(next ?? '/trips');
    redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : '/sign-in');
  }
  const fromApply = next?.startsWith('/apply/') ?? false;
  const errorKey = query.e ? ERRORS[query.e] : undefined;
  // Locked codes never block the providers (Tal's decision 6): the message offers them when they are on.
  const providers = ssoNames(m);
  const errorText = errorKey === 'signin.code.locked' && providers ? t('signin.code.locked.sso', { providers }) : errorKey ? t(errorKey) : null;
  const fieldError = query.e === 'wrong' || query.e === 'expired' || query.e === 'locked' || query.e === 'format';
  return (
    <Main id="main" topLarge>
      <Narrow className="dv-screen dv-stack dv-gap-6">
        <Heading level={1}>{t('signin.code.title')}</Heading>
        <Text size="lead">{t(fromApply ? 'signin.code.lead.apply' : 'signin.code.lead', { email })}</Text>
        {query.sent === '1' ? (
          <Notice tone="success" role="status">
            {t('signin.code.resent')}
          </Notice>
        ) : null}
        {errorText && !fieldError ? (
          <Notice tone="danger" role="alert">
            {errorText}
          </Notice>
        ) : null}
        <Card as="form" method="post" action="/sign-in/verify">
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <TextField
            id="signin-code"
            name="code"
            label={t('signin.code.label')}
            latin
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            required
            autoFocus
            message={errorText && fieldError ? { tone: 'error', text: errorText } : undefined}
          />
          <div>
            <SubmitButton>{t('signin.code.submit')}</SubmitButton>
          </div>
        </Card>
        <Cluster>
          <form method="post" action="/sign-in/send">
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <input type="hidden" name="resend" value="1" />
            <SubmitButton variant="secondary" size="sm" tap>
              {t('signin.code.resend')}
            </SubmitButton>
          </form>
          <a href={fromApply ? '/#destinations' : next ? `/sign-in?next=${encodeURIComponent(next)}&other=1` : '/sign-in?other=1'}>{t('signin.code.other')}</a>
        </Cluster>
        <SsoButtons next={next} />
      </Narrow>
    </Main>
  );
}
