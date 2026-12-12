import Link from 'next/link';
import { Notice } from '@evisa/ui';
import { cancelBrowserFilingAction, claimCaptchaAction, claimValidationAction, finishValidationAction, releaseValidationAction, startBrowserFilingAction } from '@/app/(app)/orders/actions';
import { autoStartOn, browserFilingMode, browserRun, type BrowserRunView } from '@/lib/browser-filing';
import type { ValidationChecklist } from '@/lib/browser-filing/validation';
import { formatInstant, formatMoney } from '@/lib/format';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, SubmitButton } from '../forms';
import { Hidden } from '../detail/Hidden';

/**
 * Automatic filing for one ready filing (Morocco), Tal 2026-12-05: the run starts on its own when the filing is
 * ready and waits on the CAPTCHA. The worker presses "Solve the CAPTCHA", solves it in the filing browser, and
 * the run fills the rest and opens the payment page. Start (or start again), follow, stop. Shows nothing when
 * the mode is off.
 *
 * Live, the run ends on the portal's file page before validation and the window stays open: "Validate & pay"
 * (lib/browser-filing/validation.ts) lets one worker take it, shows what to do in it (from the filing's step
 * labels and the order) and closes it when the steps are recorded. The card stays while that window is open,
 * even once the filing is submitted, so the worker can finish.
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
  /** "Validate & pay": what the person does in the window, when a run waits on it. */
  checklist?: ValidationChecklist | null;
}) {
  const mode = browserFilingMode();
  if (mode === 'off' || p.countryCode !== 'MA') return null;
  const run = browserRun(p.filingId);
  if (p.submitted && run?.status !== 'awaitingValidation') return null;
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
      : run.status === 'awaitingValidation' ? t('browser.status.awaitingValidation')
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
      {run?.status === 'awaitingValidation' ? <ValidatePay run={run} me={p.me} hidden={p.hidden} checklist={p.checklist ?? null} /> : null}
      <div className="bo-row">
        {claimable ? (
          <ActionForm action={claimCaptchaAction}>
            <Hidden values={p.hidden} />
            <SubmitButton size="sm" variant="primary" data-testid="browser-claim">{t(run?.captchaUnclaimed ? 'browser.claimDone' : 'browser.claim')}</SubmitButton>
          </ActionForm>
        ) : null}
        {/* Automatic start: no button until a run ended; a person can start it again (or start it when automatic start is off). */}
        {!running && run?.status !== 'awaitingValidation' && p.ready && (run || !autoStartOn()) ? (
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

/** "Validate & pay": take the window, what to do in it, then record and finish. Nothing is clicked for the person. */
export function ValidatePay(p: { run: BrowserRunView; me: string; hidden: Record<string, string | undefined>; checklist: ValidationChecklist | null }) {
  const { run, checklist: c } = p;
  const mine = run.validationBy === p.me;
  const other = !!run.validationBy && !mine;
  const fee = c?.fee && c.fee.amountMinor > 0 ? formatMoney(c.fee.amountMinor, c.fee.currency) : null;
  return (
    <div className="bo-stack" data-testid="validate-pay" data-claimed={run.validationBy ? (mine ? 'me' : 'other') : ''}>
      <h4 className="bo-h4">{t('browser.validate.title')}</h4>
      {mine ? <p className="bo-p" data-testid="validate-mine">{t('browser.validate.claimedByYou')}</p> : null}
      {other ? <p className="bo-p" data-testid="validate-other">{t('browser.validate.claimedByOther')}</p> : null}
      {run.validationUntil ? <p className="bo-p bo-small">{t('browser.validate.until', { instant: formatInstant(run.validationUntil, { year: false }) })}</p> : null}
      {c ? (
        <>
          <p className="bo-p"><strong>{t('browser.validate.inWindow')}</strong></p>
          <ol className="bo-list" data-testid="validate-steps">
            {c.review ? <li>{t('browser.validate.step.review', { label: c.review })}</li> : null}
            <li>{t('browser.validate.step.enter', { label: c.finalSubmit ?? '' })}</li>
            <li data-testid="validate-processing" data-processing={c.processing}>{t(`browser.validate.step.processing.${c.processing}`)}</li>
            <li data-testid="validate-pay-step">
              {fee ? t('browser.validate.step.pay', { label: c.payment ?? '', fee }) : t('browser.validate.step.payNoFee', { label: c.payment ?? '' })}
              {c.cards.length ? <><br /><span className="bo-small">{t('browser.validate.cards', { cards: c.cards.join(', ') })}</span></> : null}
            </li>
          </ol>
          <p className="bo-p bo-small">{t('browser.validate.unseen')}</p>
          <p className="bo-p"><strong>{t('browser.validate.thenRecord')}</strong></p>
          <ol className="bo-list">
            <li>{t('browser.validate.record.ticks')}</li>
            <li>{t('browser.validate.record.payment')}</li>
            <li>{c.reference ? <>{t('browser.validate.record.reference')} <span className="dv-data" data-testid="validate-reference">{c.reference}</span></> : t('browser.validate.record.referenceNone')}</li>
          </ol>
        </>
      ) : null}
      <div className="bo-row">
        {!run.validationBy ? (
          <ActionForm action={claimValidationAction}>
            <Hidden values={p.hidden} />
            <SubmitButton size="sm" variant="primary" data-testid="validate-claim">{t('browser.validate.claim')}</SubmitButton>
          </ActionForm>
        ) : null}
        {mine ? (
          <>
            <ActionForm action={finishValidationAction}>
              <Hidden values={p.hidden} />
              <SubmitButton size="sm" variant="primary" data-testid="validate-finish">{t('browser.validate.finish')}</SubmitButton>
            </ActionForm>
            <ActionForm action={releaseValidationAction}>
              <Hidden values={p.hidden} />
              <SubmitButton size="sm" variant="secondary" data-testid="validate-release">{t('browser.validate.release')}</SubmitButton>
            </ActionForm>
          </>
        ) : null}
        {!other ? (
          <ActionForm action={cancelBrowserFilingAction}>
            <Hidden values={p.hidden} />
            <SubmitButton size="sm" variant="ghost" data-testid="validate-close">{t('browser.validate.close')}</SubmitButton>
          </ActionForm>
        ) : null}
      </div>
    </div>
  );
}
