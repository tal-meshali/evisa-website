import Link from 'next/link';
import { AssistSheetError, buildAssistSheet, type AssistSheet } from '@evisa/filler';
import { Checklist, ChecklistItem, Notice, type ChecklistState } from '@evisa/ui';
import type { OfferedCountry } from '@evisa/countries';
import { markSubmittedAction, openDocumentAction, saveReferenceAction, savePaymentAction, tickStepAction } from '@/app/(app)/orders/actions';
import { browserRun } from '@/lib/browser-filing';
import { validationChecklist } from '@/lib/browser-filing/validation';
import { orderConfig } from '@/lib/countries';
import { kindLabel, travelerName, viewerLabels } from '@/lib/detail-context';
import { mailboxSteps } from '@/lib/agency-mailbox';
import { ENV } from '@/lib/env';
import { formatBytes, formatDate, formatInstant, formatMoney } from '@/lib/format';
import { assistRows, toFilingData } from '@/lib/mapping';
import { detailHref } from '@/lib/paths';
import { filingView, openFormReports, type FilingView, type OrderOverview } from '@/lib/services';
import type { StaffSession } from '@/lib/session';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, FieldError, SubmitButton, TextInput } from '../forms';
import { BoStatusBadge } from '../queue/QueueTable';
import { Hidden } from '../detail/Hidden';
import { BrowserFilingCard } from './BrowserFilingCard';
import { AssistPanel, type AssistFileView, type AssistPageView } from './AssistPanel';
import { MarkSubmittedForm } from './MarkSubmittedForm';
import { PaymentForm } from './PaymentForm';

export interface SubmissionProps {
  s: StaffSession;
  order: OrderOverview;
  /** The traveler whose page this is (the filing switcher for one-filing-per-person orders). */
  applicationId: string;
  filingId: string | null;
  popout: boolean;
  /** After filing, the sheet loads again only on request (logged). */
  showSheet: boolean;
  staffName: (id: string | null | undefined) => string;
  /** Path of this page with extra parameters (the detail tab or the pop-out). */
  selfHref: (extra: Record<string, string | undefined>) => string;
}

const HINTS: Record<string, MessageKey> = {
  dateDMY: 'assist.hint.dateDMY', dateDMYSlash: 'assist.hint.dateDMYSlash', dateMDY: 'assist.hint.dateMDY', dateYMD: 'assist.hint.dateYMD',
  upper: 'assist.hint.upper', lower: 'assist.hint.lower', digitsOnly: 'assist.hint.digitsOnly', e164: 'assist.hint.e164', map: 'assist.hint.map',
};
// Decision 1 (Tal): a by-hand step is ticked by a person in a staff session with one button; there is no
// first-person statement box any more. The traveler confirms the details before paying instead.
// Tal 2026-12-03: only the CAPTCHA and the government payment are ticked by a person. Terms, declarations,
// review and final submit come from the traveler's consent; emailed links and codes are read from the agency
// mailbox (step.mode, `@evisa/core` step-automation.ts).
const STEP_TEXT: Record<string, { help: MessageKey }> = {
  captcha: { help: 'step.captcha.help' },
  terms: { help: 'step.terms.help' },
  declaration: { help: 'step.declaration.help' },
  emailLink: { help: 'step.emailLink.help' },
  otp: { help: 'step.otp.help' },
  review: { help: 'step.review.help' },
  finalSubmit: { help: 'step.finalSubmit.help' },
  payment: { help: 'step.payment.help' },
  fill: { help: 'sub.step.help.fill' },
  upload: { help: 'sub.step.help.upload' },
  navigate: { help: 'sub.step.help.navigate' },
};

export const portalUrlOf = (config: OfferedCountry): string => ENV.portalUrlOverride || config.portal.officialUrl;

/** The submission panel per filing and the assist panel (DESIGN.md section 7). */
export async function SubmissionTab(p: SubmissionProps) {
  const { order } = p;
  const config = orderConfig(order.countryCode, order.configVersion);
  if (!config || !p.filingId) return <Notice>{t('sub.noFiling')}</Notice>;
  const summary = order.filings.find((f) => f.filingId === p.filingId);
  if (!summary) return <Notice>{t('sub.noFiling')}</Notice>;
  const members = order.travelers.filter((x) => summary.applicationIds.includes(x.applicationId)).sort((a, b) => a.position - b.position);
  const unit = order.filingUnit ?? config.portal.filingUnit;

  // Filing switcher for one-filing-per-person orders.
  const strip = unit === 'person' && order.filings.length > 1 ? (
    <nav aria-label={t('sub.filings.label')}>
      <ul className="bo-assist__pages">
        {order.filings.map((f) => {
          const who = order.travelers.find((x) => f.applicationIds.includes(x.applicationId));
          const ready = order.travelers.filter((x) => f.applicationIds.includes(x.applicationId)).every((x) => x.status === 'filing');
          const state = f.submittedAt ? t('sub.filing.state.filed') : ready ? t('sub.filing.state.open') : t('sub.filing.state.locked');
          return (
            <li key={f.filingId}>
              <Link className="dv-chip" aria-current={f.filingId === p.filingId ? 'page' : undefined} href={who ? detailHref(order.orderNo, who.applicationId, 'submission') : '#'}>
                {who ? travelerName(who) : ''}<span className="dv-chip__count">{state}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  ) : null;

  const subtitle = unit === 'family'
    ? t('sub.unit.family', { applicant: members[0] ? travelerName(members[0]) : '', n: Math.max(0, members.length - 1) })
    : unit === 'group'
      ? t('sub.unit.group', { n: members.length })
      : t('sub.unit.person', { i: summary.position + 1, n: order.filings.length, name: members[0] ? travelerName(members[0]) : '' });

  // Locked until everyone in the filing is Ready to submit. No passport value is loaded for a locked panel.
  const locked = !summary.submittedAt && members.some((x) => x.status !== 'filing');
  if (locked) {
    return (
      <div className="bo-stack bo-stack--lg">
        {strip}
        <section className="bo-card" aria-labelledby="sub-title">
          <h2 className="bo-h2" id="sub-title" tabIndex={-1}>{t('sub.title', { country: config.content.name.en })}</h2>
          <p className="bo-p bo-muted">{subtitle}</p>
          <Notice icon="lock" data-testid="submission-locked">{t('sub.locked')}</Notice>
          <ul className="bo-list bo-list--plain">
            {members.map((x) => (
              <li key={x.applicationId} className="bo-row">
                <span>{t('sub.locked.traveler', { name: travelerName(x), status: '' })}</span>
                <BoStatusBadge status={x.status} />
                <Link href={detailHref(order.orderNo, x.applicationId)}>{t('sub.locked.open')}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  const r = await filingView(p.s.actor, p.filingId);
  if (!r.ok) return <Notice tone="danger" icon="alert" role="alert">{t('error.generic')}</Notice>;
  const f = r.value;
  const submitted = !!f.submittedAt;
  const others = unit === 'person' && order.travelers.some((x) => !summary.applicationIds.includes(x.applicationId) && x.status !== 'filing' && !order.filings.find((y) => y.applicationIds.includes(x.applicationId))?.submittedAt);
  const lead = order.travelers.find((x) => x.isLead);
  const nameOf = (id: string) => { const x = order.travelers.find((y) => y.applicationId === id); return x ? travelerName(x) : t('activity.traveler'); };
  const place = { orderNo: order.orderNo, applicationId: p.applicationId, filingId: f.filingId, popout: p.popout ? '1' : undefined };

  // ------------------------------------------------ the checklist
  const finalStep = f.steps.find((x) => x.kind === 'finalSubmit');
  const items: React.ReactNode[] = [];
  f.travelers.forEach((x) => {
    items.push(
      <ChecklistItem key={`ready-${x.applicationId}`} state={x.readyBy ? 'done' : 'blocked'} title={t('sub.checked', { name: nameOf(x.applicationId) })}
        meta={x.readyBy ? t('sub.doneMeta', { name: p.staffName(x.readyBy.staffId), instant: formatInstant(x.readyBy.at, { year: false }) }) : undefined} />,
    );
  });

  const govDeclarations = config.declarations.filter((x) => x.source === 'government');
  const consentOf = (key: string, version: number) => f.consents.find((c) => c.key === key && c.version === version);

  // The sheet is built once (it holds passport data; the read above was logged). Its mailbox decides the
  // mailbox steps: a missing address, or one that is a traveler's own email, blocks them.
  const wantSheet = !submitted || p.showSheet;
  let sheet: AssistSheet | null = null;
  let sheetError: string | null = null;
  try {
    sheet = buildAssistSheet(config, toFilingData({
      unit, orderNo: order.orderNo, tripAnswers: f.tripAnswers, travelers: f.travelers, config, agencyMailbox: ENV.agencyMailbox,
      split: { position: summary.position, count: order.filings.length },
    }));
  } catch (e) {
    sheetError = e instanceof AssistSheetError ? e.code : 'unknown';
  }
  const mailbox = sheet ? sheet.mailbox.address : null;
  const mailboxBlocked = config.portal.needsMailbox && (!sheet || !mailbox || sheet.mailbox.missing || !!sheet.mailbox.problem);
  // Emailed links and codes: read from the agency mailbox now, completing the step they belong to.
  const mb = await mailboxSteps(p.s.actor, f, { address: mailboxBlocked ? null : mailbox, portalUrls: [config.portal.officialUrl, ENV.portalUrlOverride] });
  const steps = mb.steps;
  const doneNow = new Set(steps.filter((x) => x.done).map((x) => x.stepKey));
  const filingLine = sheet && sheet.filing.count > 1 && unit !== 'person' ? t('sub.filing.of', { k: sheet.filing.position + 1, n: sheet.filing.count }) : null;
  const applicantRef = sheet?.filing.applicantRef ?? null;

  const lastDone = [...steps].reverse().find((x) => x.done && (x.mode === 'person' || x.mode === 'mailbox'));
  steps.forEach((step, i) => {
    const text = STEP_TEXT[step.kind] ?? STEP_TEXT.navigate!;
    const mode = step.mode;
    let state: ChecklistState = step.done ? 'done' : step.current && !submitted ? 'current' : 'upcoming';
    let blockedText: string | null = null;
    if (!step.done && step.kind === 'declaration' && govDeclarations.some((x) => !consentOf(x.key, x.version))) { state = step.current ? 'blocked' : state; blockedText = t('step.declaration.missing'); }
    if (!step.done && (step.kind === 'emailLink' || step.kind === 'otp') && mode !== 'withPayment' && mailboxBlocked) { state = step.current ? 'blocked' : state; blockedText = t('step.mailbox.missing'); }
    const meta = !step.done ? undefined
      : mode === 'consent' ? t('step.auto.consentMeta', { instant: formatInstant(step.doneAt!, { year: false }) })
      : mode === 'mailbox' && step.doneByKind === 'system' ? t('step.auto.mailboxMeta', { instant: formatInstant(mb.found[step.stepKey]?.receivedAt ?? step.doneAt!, { year: false }) })
      : t('sub.doneMeta', { name: step.doneByName ?? t('activity.someone'), instant: formatInstant(step.doneAt!, { year: false }) });
    const canUndo = !submitted && step.done && mode === 'person' && lastDone?.stepKey === step.stepKey && step.doneByStaffId === p.s.actor.id && step.kind !== 'payment';

    let body: React.ReactNode = <p className="bo-step__help">{t(text.help)}</p>;
    if (mode === 'consent') body = <p className="bo-step__help">{t(`step.auto.consent.${step.kind}` as MessageKey)}</p>;
    if (mode === 'guide') body = <p className="bo-step__help">{t(text.help)}</p>;
    if (mode === 'reference') body = <p className="bo-step__help">{t('step.auto.reference')}</p>;
    if (mode === 'withPayment') body = <p className="bo-step__help">{t('step.auto.withPayment')}</p>;
    if (step.kind === 'declaration')
      body = (
        <>
          {body}
          <ul className="bo-list bo-small">
            {govDeclarations.map((decl) => {
              const c = consentOf(decl.key, decl.version);
              return (
                <li key={decl.key}>
                  {decl.text.en}{' '}
                  {c ? <span className="bo-muted">{t('step.declaration.accepted', { name: lead ? travelerName(lead) : '', instant: formatInstant(c.acceptedAt), version: c.version })}</span>
                    : <span className="dv-msg dv-msg--error">{t('step.declaration.missing')}</span>}
                </li>
              );
            })}
          </ul>
        </>
      );
    if (mode === 'mailbox' || (mode === 'person' && (step.kind === 'emailLink' || step.kind === 'otp'))) {
      const hit = mb.found[step.stepKey];
      body = (
        <>
          {mode === 'mailbox' ? null : body}
          {mode === 'mailbox' && !step.done ? (
            <p className="bo-step__help" data-testid={`mailbox-wait-${step.stepKey}`}>
              {mb.reader === 'off' ? t('step.auto.mailboxOff') : mb.readFailed ? t('step.auto.mailboxFailed') : t(step.kind === 'otp' ? 'step.auto.waitCode' : 'step.auto.waitLink')}
            </p>
          ) : null}
          {hit?.code && !submitted ? (
            <p className="bo-p">{t('step.auto.code')}: <span className="dv-data bo-ref" data-testid={`mailbox-code-${step.stepKey}`}>{hit.code}</span></p>
          ) : null}
          {hit?.link && !submitted ? (
            <p className="bo-p">
              <a className="dv-btn dv-btn--secondary dv-btn--sm" href={hit.link} target="_blank" rel="noopener noreferrer" data-testid={`mailbox-link-${step.stepKey}`}>{t('step.auto.openLink')}</a>
            </p>
          ) : null}
          {mode === 'mailbox' && step.done && !hit && !submitted ? <p className="bo-step__help">{t('step.auto.mailboxGone')}</p> : null}
          {mailbox ? <p className="bo-p bo-small">{t('step.mailbox')}: <span className="dv-data">{mailbox}</span></p> : null}
          {mode === 'mailbox' && !step.done && step.current && mb.reader !== 'off' ? <p className="bo-p bo-small"><Link href={p.selfHref({})} data-testid="mailbox-recheck">{t('step.auto.recheck')}</Link></p> : null}
        </>
      );
    }

    let control: React.ReactNode = null;
    if (state === 'current' && step.kind === 'payment') {
      const due = f.feeDue.original[0] ?? { currency: config.fees.government[0]?.currency ?? 'USD', amountMinor: 0 };
      const per = config.fees.government.find((g) => g.product === order.productCode)?.per ?? 'filing';
      const dueAmount = due.amountMinor === 0
        ? t('fee.none', { zero: formatMoney(0, due.currency) })
        : per === 'traveler' && f.feeDue.travelers > 1 && due.amountMinor % f.feeDue.travelers === 0
          ? t('fee.duePerTraveler', { amount: formatMoney(due.amountMinor / f.feeDue.travelers, due.currency), n: f.feeDue.travelers, total: formatMoney(due.amountMinor, due.currency) })
          : t('fee.duePerFiling', { total: formatMoney(due.amountMinor, due.currency) });
      // On the urgent track the agent pays the government's urgent fee (frozen with the price).
      const dueText = order.urgentTrack && due.amountMinor > 0 ? t('fee.urgentTrack', { due: dueAmount }) : dueAmount;
      control = (
        <PaymentForm
          action={savePaymentAction} hidden={place} dueText={dueText} paidText={t('fee.travelerPaid', { amountIls: formatMoney(f.feeDue.chargedIlsMinor, 'ILS') })}
          dueMinor={due.amountMinor} currency={due.currency} cards={ENV.govFeeCardLabels}
          currencies={[...new Set(config.fees.government.map((g) => g.currency).concat(due.currency))]}
        />
      );
    } else if (state === 'current' && (mode === 'person' || (mode === 'mailbox' && (mb.reader === 'off' || mb.readFailed)))) {
      // A mailbox step is ticked by a person only when the mailbox cannot be read here.
      control = (
        <ActionForm action={tickStepAction}>
          <Hidden values={{ ...place, stepKey: step.stepKey }} />
          <SubmitButton size="sm" variant="primary" data-testid={`tick-${step.stepKey}`}>{t('sub.step.tickButton')}</SubmitButton>
        </ActionForm>
      );
    }
    if (step.kind === 'payment' && step.done && f.feePayments.length) {
      const pay = f.feePayments[f.feePayments.length - 1]!;
      body = <p className="bo-step__help">{t('fee.doneMeta', { amount: formatMoney(pay.amountMinor, pay.currency), card: pay.cardLabel, name: pay.recordedByName ?? '', instant: formatInstant(pay.paidAt, { year: false }) })}</p>;
    }

    items.push(
      <ChecklistItem key={step.stepKey} index={i + 1} state={state} title={step.label} byHand={mode === 'person'} byHandLabel={t('sub.byHand')} meta={meta}>
        <div className="bo-step" data-step={step.stepKey}>
          {state !== 'done' || mode === 'mailbox' || mode === 'consent' || (mode === 'person' && (step.kind === 'emailLink' || step.kind === 'otp')) || step.kind === 'payment' ? body : null}
          {blockedText && !step.done ? <p className="dv-msg dv-msg--error">{blockedText}</p> : null}
          {blockedText && state === 'blocked' ? null : control}
          {canUndo ? (
            <ActionForm action={tickStepAction}>
              <Hidden values={{ ...place, stepKey: step.stepKey, undo: '1' }} />
              <SubmitButton size="sm" variant="ghost">{t('sub.undo')}</SubmitButton>
            </ActionForm>
          ) : null}
        </div>
      </ChecklistItem>,
    );
  });

  // The built-in reference item (7.6). A filing window waiting on "Validate & pay" offers the reference the run
  // read on the file page, for the person to confirm or correct.
  const run = browserRun(f.filingId);
  const runRef = run?.status === 'awaitingValidation' ? run.reference : null;
  const refEnabled = !finalStep || finalStep.done;
  const refState: ChecklistState = f.governmentReference ? 'done' : refEnabled && !submitted ? 'current' : 'upcoming';
  const missing = f.missing.filter((m) => !(m.code === 'step_not_ticked' && m.stepKey && doneNow.has(m.stepKey)));
  items.push(
    <ChecklistItem key="reference" index={steps.length + 1} state={refState} title={t('ref.title')} meta={t('ref.meta')}>
      <div className="bo-step">
        {f.governmentReference ? (
          <>
            <p className="bo-p"><span className="dv-data bo-ref" data-testid="saved-reference">{f.governmentReference}</span></p>
            <p className="bo-step__help">{t('ref.check')}</p>
          </>
        ) : !refEnabled ? <p className="bo-step__help">{t('ref.waiting')}</p> : null}
        {refEnabled && !submitted ? (
          <ActionForm action={saveReferenceAction}>
            <Hidden values={place} />
            <TextInput name="reference" label={f.governmentReference ? t('ref.change') : t('ref.label')} size="sm" latin autoComplete="off" spellCheck={false}
              defaultValue={f.governmentReference ?? runRef ?? ''} autoFocus={!f.governmentReference && (lastDone?.kind === 'payment' || lastDone?.kind === 'finalSubmit')} data-testid="reference-input" />
            <SubmitButton size="sm" variant="secondary">{t('ref.save')}</SubmitButton>
          </ActionForm>
        ) : null}
      </div>
    </ChecklistItem>,
  );

  const missingText = missing.map((m) => {
    if (m.code === 'reference_missing') return t('sub.missing.reference');
    if (m.code === 'gov_fee_not_recorded') return t('sub.missing.fee');
    if (m.code === 'special_category_consent_missing') return t('sub.missing.sensitiveConsent', { name: nameOf(m.applicationId ?? '') });
    if (m.code === 'not_ready' || m.code === 'checks_stale') return t('sub.missing.ready', { name: nameOf(m.applicationId ?? '') });
    return steps.find((x) => x.stepKey === m.stepKey)?.label ?? m.stepKey ?? '';
  }).filter((x, i, all) => x && all.indexOf(x) === i);

  const card = (
    <section className="bo-card bo-submission__card" aria-labelledby="sub-title" data-testid="submission-card">
      <h2 className="bo-h2" id="sub-title" tabIndex={-1}>{t('sub.title', { country: config.content.name.en })}</h2>
      <p className="bo-p bo-muted">{subtitle}</p>
      {filingLine ? <p className="bo-p" data-testid="filing-of">{filingLine}</p> : null}
      {applicantRef && unit === 'family' ? <p className="bo-p bo-small">{t('sub.applicant', { name: nameOf(applicantRef) })}</p> : null}
      {sheet?.mailbox.problem ? <Notice tone="danger">{t('step.mailbox.travelerEmail')}</Notice> : null}
      <p className="bo-row">
        <a className="dv-btn dv-btn--secondary dv-btn--sm" href={portalUrlOf(config)} target="_blank" rel="noopener noreferrer" data-testid="portal-link">{t('sub.portal')}</a>
        <span className="bo-small bo-muted">{t('sub.formVersion', { n: order.configVersion })}</span>
      </p>
      {order.urgentTrack ? (
        <Notice icon="clock" title={t('urgent.notice.title')} data-testid="urgent-track-notice">
          {t('urgent.notice.body', { product: config.products.find((x) => x.code === order.productCode)?.name.en ?? '' })}
        </Notice>
      ) : null}
      {others ? <Notice tone="warning">{t('sub.othersNotReady')}</Notice> : null}
      <BrowserFilingCard countryCode={order.countryCode} filingId={f.filingId} ready={!mailboxBlocked && !sheetError} submitted={submitted} hidden={place} refreshHref={p.selfHref({})} me={p.s.actor.id}
        checklist={run?.status === 'awaitingValidation' ? validationChecklist({ steps, urgentTrack: order.urgentTrack, productCode: order.productCode, feeDue: f.feeDue.original, cards: ENV.govFeeCardLabels, reference: f.governmentReference ?? run.reference }) : null} />
      {submitted ? <Notice tone="success" data-testid="filed-notice">{t('sub.filedBy', { instant: formatInstant(f.submittedAt!), name: p.staffName([...steps].reverse().find((x) => x.doneByStaffId)?.doneByStaffId) })}</Notice> : null}
      <Checklist>{items}</Checklist>
      {submitted ? (
        <div className="bo-stack">
          <h3 className="bo-h3">{t('sub.decisions.title')}</h3>
          <ul className="bo-list bo-list--plain">
            {f.travelers.map((x) => (
              <li key={x.applicationId} className="bo-row">
                <span>{nameOf(x.applicationId)}</span>
                <BoStatusBadge status={x.status} />
                {x.status === 'submitted' || x.status === 'in_process' ? <Link className="dv-btn dv-btn--primary dv-btn--sm" href={detailHref(order.orderNo, x.applicationId, 'submission', { dialog: 'record-decision' })}>{t('sub.decision.open', { name: nameOf(x.applicationId) })}</Link> : null}
              </li>
            ))}
          </ul>
          {unit === 'person' ? (() => {
            const next = order.filings.find((y) => !y.submittedAt && y.filingId !== f.filingId);
            const who = next ? order.travelers.find((x) => next.applicationIds.includes(x.applicationId)) : null;
            return who ? <Link href={detailHref(order.orderNo, who.applicationId, 'submission')} data-testid="next-filing">{t('sub.next', { name: travelerName(who) })}</Link> : null;
          })() : null}
        </div>
      ) : (
        <MarkSubmittedForm
          action={markSubmittedAction} hidden={place} missing={missingText.length ? t('sub.stillNeeded', { items: missingText.join(', ') }) : null}
          confirmHref={p.selfHref({ dialog: 'submit' })} label={t('sub.mark')}
        />
      )}
      <p className="bo-p"><a href={p.selfHref({ dialog: 'report-form' })}>{t('report.button')}</a></p>
    </section>
  );

  // ------------------------------------------------ the assist panel
  let assist: React.ReactNode;
  if (submitted && !p.showSheet) {
    assist = (
      <section className="bo-card">
        <p className="bo-p">{t('assist.hidden')}</p>
        <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={p.selfHref({ sheet: '1' })}>{t('assist.show')}</Link>
      </section>
    );
  } else if (wantSheet) {
    const reports = await openFormReports(p.s.actor, order.countryCode).catch(() => []);
    assist = sheet ? <AssistPanel {...assistProps(sheet, f, config, order.orderNo, p, reports.filter((x) => !x.resolvedAt).map((x) => `${x.reportedByName ?? ''} · ${formatDate(x.createdAt, { year: false })}: ${x.portalPage ?? t('report.page.whole')}`))} />
      : (
        <Notice tone="danger" icon="alert" role="alert" action={<Link className="dv-btn dv-btn--secondary dv-btn--sm" href={p.selfHref({})}>{t('common.tryAgain')}</Link>}>
          {sheetError === 'travelerEmailMapped' ? t('assist.error.travelerEmail') : sheetError === 'tooManyTravelers' ? t('assist.error.tooMany') : t('assist.error')}
        </Notice>
      );
  }

  return (
    <div className="bo-stack bo-stack--lg">
      {strip}
      <div className={p.popout ? 'bo-stack bo-stack--lg' : 'bo-submission'}>
        {p.popout ? <>{assist}{card}</> : <>{card}{assist}</>}
      </div>
    </div>
  );
}

function assistProps(sheet: AssistSheet, f: FilingView, config: OfferedCountry, orderNo: string, p: SubmissionProps, reports: string[]) {
  const flat = assistRows(sheet);
  const pages: AssistPageView[] = sheet.pages.map((page, pi) => ({
    id: `portal-page-${pi + 1}`,
    name: page.name,
    sections: page.sections.map((sec, si) => {
      const tr = sec.traveler;
      const heading = !tr || sheet.filingUnit === 'person' ? (page.repeat === 'once' && !tr ? null : null)
        : page.repeat === 'perTraveler'
          ? sheet.filingUnit === 'group' ? t('assist.groupMember', { i: tr.index + 1, name: tr.displayName })
            : tr.index === 0 ? t('assist.applicant', { name: tr.displayName }) : t('assist.familyMember', { i: tr.index, name: tr.displayName })
          : t('assist.lead', { name: tr.displayName });
      return {
        key: `s${si}`,
        heading,
        rows: flat.filter((r) => r.id.startsWith(`p${pi}s${si}e`)).map((r) => ({
          id: r.id, officialName: r.officialName, value: r.value, state: r.state, again: r.again, optionText: r.optionText,
          hint: HINTS[r.transform] ? t(HINTS[r.transform]!) : null,
        })),
      };
    }),
  }));
  const files: AssistFileView[] = sheet.files.flatMap((tf) => tf.files.map((file) => {
    const doc = file.documentId ? f.travelers.flatMap((x) => x.documents).find((x) => x.documentId === file.documentId) : undefined;
    const tooBig = doc && file.maxBytes && doc.bytes > file.maxBytes;
    return {
      key: `${tf.traveler.ref}-${file.kind}`,
      title: t('assist.files.row', { kind: file.label, name: tf.traveler.displayName }),
      facts: [file.format?.toUpperCase(), file.photo ? t('assist.files.photo', { width: file.photo.widthPx, height: file.photo.heightPx, background: file.photo.background }) : null, doc ? formatBytes(doc.bytes) : null, t('assist.files.max', { max: formatBytes(file.maxBytes) })].filter(Boolean).join(' · '),
      problem: tooBig ? t('assist.files.fails', { reason: t('assist.files.max', { max: formatBytes(file.maxBytes) }) }) : null,
      missing: file.missing,
      documentId: file.documentId,
      kind: file.kind,
      n: tf.traveler.index + 1,
      downloadName: file.fileName ?? file.label,
      viewer: viewerLabels(kindLabel(file.kind, config), tf.traveler.displayName),
    };
  }));
  return {
    title: t('assist.title', { product: config.products.find((x) => x.code === f.order.productCode)?.name.en ?? config.content.name.en }),
    verified: sheet.fieldsVerified && sheet.verifiedAt ? { ok: true, text: t('assist.verified', { date: sheet.verifiedAt }) } : { ok: false, text: t('assist.unverified') },
    portalUrl: portalUrlOf(config),
    popoutHref: p.popout ? null : `/filings/${f.filingId}/assist`,
    reportHref: p.selfHref({ dialog: 'report-form' }),
    reports,
    pages,
    files,
    mailbox: sheet.mailbox.address ? { address: sheet.mailbox.address, note: t('assist.mailbox.pending') } : null,
    warnings: sheet.warnings,
    urgentTrack: f.order.urgentTrack ? t('urgent.assist', { product: config.products.find((x) => x.code === f.order.productCode)?.name.en ?? '' }) : null,
    orderNo,
    openAction: openDocumentAction,
  };
}
