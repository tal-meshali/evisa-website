import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Checkbox, Notice } from '@evisa/ui';
import { AuthCard } from '@/components/AuthCard';
import { ActionForm, FieldError, SubmitButton, TextInput } from '@/components/forms';
import { RecoveryCodes } from '@/components/RecoveryCodes';
import { pendingAuthenticator, recoveryCodes } from '@/lib/enrolment';
import { qrPath } from '@/lib/qr';
import { getSessionState } from '@/lib/session';
import { t } from '@/messages/en';
import { confirmEnrolmentAction, finishEnrolmentAction, signOutAction } from '../actions';

export const metadata: Metadata = { title: t('enrol.title') };

/**
 * Mandatory authenticator set-up. Three views in one route, chosen from what is stored, so a reload at any
 * view shows the same view: (a)+(b) scan and prove, (c) recovery codes with the required checkbox.
 * There is no "skip" and no "trust this device".
 */
export default async function EnrolPage() {
  const s = await getSessionState();
  if (s.state === 'none' || s.state === 'no_staff') redirect('/sign-in');
  if (s.state === 'ok') redirect('/applications');

  if (s.twoFactorEnabled) {
    const codes = await recoveryCodes(s.userId);
    return (
      <AuthCard title={t('enrol.codes.title')} wide>
        <p className="bo-p">{t('enrol.codes.body')}</p>
        <RecoveryCodes codes={codes} labels={{ copy: t('enrol.codes.copy'), download: t('enrol.codes.download'), copied: t('enrol.codes.copied') }} />
        <ActionForm action={finishEnrolmentAction}>
          <Checkbox name="saved" required aria-describedby="saved-error">{t('enrol.codes.saved')}</Checkbox>
          <FieldError name="saved" />
          <SubmitButton variant="primary" block>{t('enrol.done')}</SubmitButton>
        </ActionForm>
      </AuthCard>
    );
  }

  const pending = await pendingAuthenticator(s.userId, s.email);
  if (!pending)
    return (
      <AuthCard title={t('enrol.title')} wide>
        <Notice tone="warning">{t('enrol.restart')}</Notice>
        <form action={signOutAction}><button type="submit" className="dv-btn dv-btn--primary">{t('signIn.toSignIn')}</button></form>
      </AuthCard>
    );
  const qr = qrPath(pending.uri);
  return (
    <AuthCard title={t('enrol.title')} wide>
      <p className="bo-p">{t('enrol.body')}</p>
      <div className="bo-qr">
        <svg viewBox={`0 0 ${qr.size} ${qr.size}`} role="img" aria-label={t('enrol.qrAlt')} shapeRendering="crispEdges">
          <rect width={qr.size} height={qr.size} fill="#fff" />
          <path d={qr.d} fill="#000" />
        </svg>
      </div>
      <p className="bo-p bo-muted">{t('enrol.manual')}</p>
      <p className="bo-p">
        <span className="bo-muted">{t('enrol.key')}: </span>
        <span className="bo-key" data-testid="totp-key" translate="no">{pending.key}</span>
      </p>
      <ActionForm action={confirmEnrolmentAction}>
        <TextInput name="code" label={t('enrol.confirmLabel')} inputMode="numeric" autoComplete="one-time-code" autoFocus required maxLength={12} spellCheck={false} />
        <SubmitButton variant="primary" block>{t('enrol.confirm')}</SubmitButton>
      </ActionForm>
      <form action={signOutAction}><button type="submit" className="bo-linkbtn">{t('nav.signOut')}</button></form>
    </AuthCard>
  );
}
