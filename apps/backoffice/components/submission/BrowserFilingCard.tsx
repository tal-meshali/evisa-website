import Link from 'next/link';
import { Notice } from '@evisa/ui';
import { cancelBrowserFilingAction, claimCaptchaAction, startBrowserFilingAction } from '@/app/(app)/orders/actions';
import { autoStartOn, browserFilingMode, browserRun } from '@/lib/browser-filing';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, SubmitButton } from '../forms';
import { Hidden } from '../detail/Hidden';

/**
 * Automatic filing for one ready filing (Morocco), Tal 2026-12-05: the run starts on its own when the filing is
 * ready and waits on the CAPTCHA. The worker presses "Solve the CAPTCHA", solves it in the filing browser, and
 * the run fills the rest and opens the payment page. Start (or start again), follow, stop. Shows nothing when
 * the mode is off.
 */
export function BrowserFilingCard(p: {
  countryCode: string;
  filingId: string;
  ready: boolean;
  submitted: boolean;
  hidden: Record<string, string | undefined>;
  refreshHref: string;
  /** The signed-in staff member. */
  me: string;
}) {
  const mode = browserFilingMode();
  if (mode === 'off' || p.countryCode !== 'MA' || p.submitted) return null;
  const run = browserRun(p.filingId);
  const running = run?.status === 'running';
  const reason = run?.reason ? t(`browser.reason.${run.reason}` as MessageKey) : null;
  const detail = [reason, run?.detail].filter(Boolean).join(': ');
  const captchaWaiting = running && run?.waitingFor?.kind === 'captcha';
  const mine = run?.claimedBy === p.me;
  const other = !!run?.claimedBy && !mine;

  let status: React.ReactNode = null;
  if (run) {
    const text =
      run.status === 'running' ? t('browser.status.running', { step: run.step ?? '' })
      : run.status === 'stopped' ? t('browser.status.stopped', { step: run.step ?? '', detail })
      : run.status === 'handedOver' ? t('browser.status.handedOver', { step: run.step ?? '', detail: run.detail ?? '' })
      : t(`browser.status.${run.status}` as MessageKey);
    const tone = run.status === 'stopped' ? 'danger' : run.status === 'running' ? undefined : 'warning';
    status = (
      <Notice tone={tone} role="status" data-testid="browser-status" data-status={run.status} data-reason={run.reason ?? ''} data-claimed={run.claimedBy ? (mine ? 'me' : 'other') : ''} data-debug-port={run.debugPort ?? undefined}>
        {text}
        {run.auto ? <><br /><span className="bo-small">{t('browser.auto')}</span></> : null}
        {run.waitingFor && running ? <><br /><strong data-testid="browser-waiting">{t('browser.waiting', { message: run.waitingFor.message })}</strong></> : null}
        {captchaWaiting && mine ? <><br /><span data-testid="browser-claimed">{t('browser.claimedByYou')}</span></> : null}
        {captchaWaiting && other ? <><br /><span data-testid="browser-claimed">{t('browser.claimedByOther')}</span></> : null}
        {run.captchaUnclaimed ? <><br /><strong data-testid="browser-unclaimed">{t('browser.unclaimed')}</strong></> : null}
        {run.reference ? <><br /><span className="dv-data">{t('browser.reference', { ref: run.reference })}</span></> : null}
      </Notice>
    );
  }

  const claimable = (captchaWaiting && !run?.claimedBy) || run?.captchaUnclaimed;
  return (
    <section className="bo-stack" aria-labelledby="browser-title" data-testid="browser-filing">
      <h3 className="bo-h3" id="browser-title">{t('browser.title')}</h3>
      <p className="bo-p bo-small">{t('browser.intro')} {t(mode === 'live' ? 'browser.mode.live' : 'browser.mode.mock')}</p>
      {process.env.BO_BROWSER_FILING_SUBMIT === '0' ? <p className="bo-p bo-small">{t('browser.dryRun')}</p> : null}
      {status}
      <div className="bo-row">
        {claimable ? (
          <ActionForm action={claimCaptchaAction}>
            <Hidden values={p.hidden} />
            <SubmitButton size="sm" variant="primary" data-testid="browser-claim">{t(run?.captchaUnclaimed ? 'browser.claimDone' : 'browser.claim')}</SubmitButton>
          </ActionForm>
        ) : null}
        {/* Tal 2026-12-12: solve it from a phone (the live picture of the filing browser); opening it takes the CAPTCHA. */}
        {captchaWaiting && !other ? (
          <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={`/filings/${p.filingId}/captcha`} data-testid="browser-phone">{t('browser.phone')}</Link>
        ) : null}
        {/* Automatic start: no button until a run ended; a person can start it again (or start it when automatic start is off). */}
        {!running && p.ready && (run || !autoStartOn()) ? (
          <ActionForm action={startBrowserFilingAction}>
            <Hidden values={p.hidden} />
            <SubmitButton size="sm" variant={run ? 'secondary' : 'primary'} data-testid="browser-start">{t(run ? 'browser.restart' : 'browser.start')}</SubmitButton>
          </ActionForm>
        ) : null}
        {running ? (
          <>
            <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={p.refreshHref} data-testid="browser-refresh">{t('browser.refresh')}</Link>
            <ActionForm action={cancelBrowserFilingAction}>
              <Hidden values={p.hidden} />
              <SubmitButton size="sm" variant="secondary" data-testid="browser-cancel">{t('browser.cancel')}</SubmitButton>
            </ActionForm>
          </>
        ) : null}
      </div>
    </section>
  );
}
