import Link from 'next/link';
import { KeyValueList, Notice } from '@evisa/ui';
import { assignAction, openDocumentAction } from '@/app/(app)/orders/actions';
import { kindLabel, placeFields, viewerLabels, type DetailCtx } from '@/lib/detail-context';
import { formatInstant, formatIsoDate, formatMoney } from '@/lib/format';
import { t, tn } from '@/messages/en';
import { ActionForm, SubmitButton } from '../forms';
import { BoStatusBadge, DeadlineCell } from '../queue/QueueTable';
import { DocumentOpen } from './DocumentOpen';
import { Hidden } from './Hidden';

/** The aside of the Details and Documents tabs (DESIGN.md 5.2). */
export function FilingCard({ c }: { c: DetailCtx }) {
  const { d } = c;
  const mine = d.order.assignedTo === c.s.actor.id;
  const failures = d.checks?.failuresWithoutOverride ?? 0;
  const firstFailure = d.checks?.results.find((r) => r.result === 'fail' && !r.override);
  const firstLabel = firstFailure ? (c.config.fields.find((f) => f.key === firstFailure.fieldKey)?.label.en ?? kindLabel(firstFailure.fieldKey?.replace(/^document\./, '') ?? '', c.config)) : '';
  const unit = d.order.filingUnit;
  const assign = (to: string, label: string, variant: 'ghost' | 'secondary' = 'ghost') => (
    <ActionForm action={assignAction} className="bo-inline-form">
      <Hidden values={{ ...placeFields(c), orderId: d.order.orderId, to, tab: c.tab }} />
      <SubmitButton size="sm" variant={variant} tight>{label}</SubmitButton>
    </ActionForm>
  );

  const agent = (
    <div className="bo-stack bo-stack--sm">
      <span>{d.order.assignedToName ?? <span className="bo-muted">{t('queue.unassigned')}</span>}</span>
      <div className="bo-row bo-row--flush">
        {!d.order.assignedTo ? assign('me', t('queue.assign')) : null}
        {mine && !c.isAdmin ? assign('none', t('filing.release')) : null}
        {c.isAdmin ? <Link className="dv-btn dv-btn--ghost dv-btn--sm dv-btn--tight" href={c.dialogHref('reassign')}>{t('filing.reassign')}</Link> : null}
      </div>
    </div>
  );

  const items = [
    { key: 'status', label: t('filing.status'), value: <BoStatusBadge status={d.status} /> },
    { key: 'fileBy', label: t('filing.fileBy'), value: <DeadlineCell view={c.deadline} /> },
    { key: 'arrival', label: t('filing.arrival'), value: formatIsoDate(d.order.arrivalDate) || '–' },
    { key: 'agent', label: t('filing.agent'), value: agent },
    {
      key: 'paid', label: t('filing.paid'),
      value: d.order.paidAt && d.money
        ? t('filing.paidLine', { instant: formatInstant(d.order.paidAt), govAmount: formatMoney(d.money.governmentFeeMinor, 'ILS'), serviceAmount: formatMoney(d.money.serviceFeeMinor, 'ILS') })
        : t('filing.unpaid'),
    },
    {
      // Decision 1 (Tal): the traveler confirmed before paying that every detail matches the passport.
      key: 'details', label: t('filing.details'),
      value: (
        <span data-testid="details-confirmed">
          {d.detailsConfirmation.confirmedAt
            ? t(d.detailsConfirmation.confirmed ? 'filing.details.confirmed' : 'filing.details.changed', { instant: formatInstant(d.detailsConfirmation.confirmedAt) })
            : t('filing.details.none')}
        </span>
      ),
    },
  ];

  let state: React.ReactNode = null;
  const requestInfo = (primary: boolean) => (
    <Link className={`dv-btn dv-btn--${primary ? 'primary' : 'secondary'} dv-btn--sm`} href={c.dialogHref('request-info')} data-testid="open-request-info">{t('filing.requestInfo')}</Link>
  );
  switch (d.status) {
    case 'draft':
    case 'paid':
      state = failures > 0 ? (
        <>
          <Notice tone="danger" icon="alert" title={tn('filing.failed', failures)}>{firstLabel}</Notice>
          <div className="bo-row">
            {requestInfo(true)}
            <span className="dv-btn dv-btn--secondary dv-btn--sm" aria-disabled="true" aria-describedby="ready-blocked">{t('filing.markReady')}</span>
          </div>
          <p className="dv-msg" id="ready-blocked">{t('filing.markReady.blocked')}</p>
        </>
      ) : (
        <div className="bo-row">
          <Link className="dv-btn dv-btn--primary dv-btn--sm" href={c.dialogHref('ready')} data-testid="open-mark-ready">{t('filing.markReady')}</Link>
          {requestInfo(false)}
        </div>
      );
      break;
    case 'needs_fixes':
      state = d.openInfoRequest ? (
        <>
          <Notice tone="warning" title={t('filing.waiting', { name: c.leadName, instant: formatInstant(d.openInfoRequest.createdAt) })}>
            {t('ri.open.items', { items: d.openInfoRequest.items.map((i) => (i.type === 'document' ? kindLabel(i.key, c.config) : c.config.fields.find((f) => f.key === i.key)?.label.en ?? i.key)).join(', ') })}
          </Notice>
          <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={c.dialogHref('view-request')}>{t('filing.viewRequest')}</Link>
        </>
      ) : null;
      break;
    case 'filing':
      state = (
        <>
          <Notice tone="success">{t('filing.ready')}</Notice>
          <div className="bo-row">
            <Link className="dv-btn dv-btn--primary dv-btn--sm" href={c.href('submission')}>{t('filing.goSubmission')}</Link>
            {requestInfo(false)}
          </div>
        </>
      );
      break;
    case 'submitted':
    case 'in_process':
      state = (
        <>
          <Notice>{d.filing?.submittedAt ? t('filing.filed', { instant: formatInstant(d.filing.submittedAt), reference: d.filing.governmentReference ?? '' }) : t('filing.notFiledYet')}</Notice>
          <Link className="dv-btn dv-btn--primary dv-btn--sm" href={c.href(c.tab, { dialog: 'record-decision' })} data-testid="open-record-decision">{t('filing.recordDecision')}</Link>
        </>
      );
      break;
    case 'approved':
    case 'rejected':
      state = d.decision ? (
        <>
          <Notice tone={d.status === 'approved' ? 'success' : 'danger'} title={t('filing.decision.line', { outcome: t(`status.${d.status}`), reference: d.decision.governmentReference, date: formatIsoDate(d.decision.decisionDate) })}>
            {t('filing.decision.by', { name: c.staffName(d.decision.recordedBy) })}
          </Notice>
          <DocumentOpen documentId={d.decision.documentId} action={openDocumentAction} labels={{ ...viewerLabels(kindLabel('decision'), c.name), open: t('filing.openDecision') }} />
        </>
      ) : null;
      break;
  }

  return (
    <section className="bo-card" aria-labelledby="filing-card-title">
      <h2 className="bo-h2" id="filing-card-title">{t('filing.title')}</h2>
      <KeyValueList plain items={items} />
      {state}
      {d.order.travelers.length > 1 ? <p className="bo-small bo-muted bo-p">
          {unit === 'person' ? t('filing.separately', { orderNo: c.orderNo })
            : d.order.filings.length > 1 && d.filing ? t('filing.inParts', { orderNo: c.orderNo, n: d.order.filings.length, k: d.filing.position + 1 })
            : t('filing.together', { orderNo: c.orderNo })}
        </p> : null}
      {c.isAdmin && d.order.paidAt ? <p className="bo-p"><Link href={`/orders/${c.orderNo}/refunds/new`}>{t('filing.recordRefund')}</Link></p> : null}
    </section>
  );
}
