'use client';

import { useState, useTransition } from 'react';
import { Button, Icon, Text } from '@evisa/ui';
import { retryAll, useSaveState } from '@/client/saveStore';
import { useMessages } from '#use-messages';
import { Rich } from './Rich';

/** The one "Saved" line of a page (DESIGN 4.8). Routine saves are not announced; failures are. */
export function SaveStatus({ email, signInHref, notYet }: { email?: string; signInHref?: string; notYet?: boolean }) {
  const { t } = useMessages();
  const { phase, savedAt } = useSaveState();
  if (notYet) return <Text size="sm" muted>{t('save.notYet')}</Text>;
  const time = savedAt ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(savedAt)) : '';
  if (phase === 'failed') {
    return (
      <div className="dv-stack dv-gap-2" role="alert">
        <Text size="sm" className="dv-inline"><Icon name="alert" size="sm" />{t('save.failed')}</Text>
        <div><Button variant="secondary" size="sm" tap onClick={() => retryAll()}>{t('save.failed.retry')}</Button></div>
      </div>
    );
  }
  if (phase === 'conflict') return <Text size="sm" className="dv-inline" role="alert"><Icon name="alert" size="sm" />{t('conflict.status')}</Text>;
  if (phase === 'signedOut') {
    return (
      <Text size="sm" role="alert">
        <Rich k="save.signedOut" tags={{ signin: signInHref ?? '/sign-in' }} />
      </Text>
    );
  }
  if (phase === 'saving') return <Text size="sm" className="dv-inline"><span className="dv-spinner" aria-hidden="true" />{t('save.saving')}</Text>;
  if (phase === 'recovered') return <Text size="sm" className="dv-inline" role="status"><Icon name="check" size="sm" />{t('save.recovered')}</Text>;
  if (phase === 'saved') {
    return (
      <div className="dv-stack dv-gap-1">
        <Text size="sm" className="dv-inline"><Icon name="check" size="sm" /><span data-testid="save-status">{t('save.saved', { time })}</span></Text>
        {email ? <Text size="sm" muted>{t('save.saved.device', { email })}</Text> : null}
      </div>
    );
  }
  return <Text size="sm" className="dv-inline"><Icon name="check" size="sm" />{t('save.idle')}</Text>;
}

/** "Email me a link to continue". */
export function ResumeLinkButton({ email, send }: { email: string; send: () => Promise<'sent' | 'tooSoon' | 'failed'> }) {
  const { t } = useMessages();
  const [result, setResult] = useState<'sent' | 'tooSoon' | 'failed' | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="dv-stack dv-gap-2">
      <div>
        <Button variant="secondary" size="sm" tap busy={pending} onClick={() => start(async () => setResult(await send().catch(() => 'failed' as const)))}>
          {t('save.resume.button')}
        </Button>
      </div>
      <p role="status" className="dv-text-sm dv-muted">
        {result === 'sent' ? t('save.resume.sent', { email }) : result === 'tooSoon' ? t('save.resume.tooSoon') : result === 'failed' ? t('save.resume.failed') : ''}
      </p>
    </div>
  );
}
