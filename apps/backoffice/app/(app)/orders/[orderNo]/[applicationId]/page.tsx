import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Badge, DialogHeader, Notice, Tabs } from '@evisa/ui';
import { openDocumentAction, previewInfoAction, recordDecisionAction, requestInfoAction, storeDecisionFileAction } from '@/app/(app)/orders/actions';
import { ActivityTab, ACTIVITY_PAGE, logFilterOf } from '@/components/detail/ActivityTab';
import { DetailsTab } from '@/components/detail/DetailsTab';
import { DocumentsTab } from '@/components/detail/DocumentsTab';
import { FilingCard } from '@/components/detail/FilingCard';
import { DecisionForm } from '@/components/dialogs/DecisionForm';
import { RequestInfoForm } from '@/components/dialogs/RequestInfoForm';
import { OverrideDialog, ReadyDialog, ReassignDialog, ReportFormDialog, SubmitConfirmDialog, ViewRequestDialog } from '@/components/dialogs/SimpleDialogs';
import { RouteDialog } from '@/components/RouteDialog';
import { BoStatusBadge } from '@/components/queue/QueueTable';
import { SubmissionTab } from '@/components/submission/SubmissionTab';
import { orderConfig } from '@/lib/countries';
import { buildDetailCtx, kindLabel, placeFields, travelerName, viewerLabels, type DetailCtx } from '@/lib/detail-context';
import { formatDate, formatIsoDate, israelDate, productWithEntries } from '@/lib/format';
import { isUuid } from '@/lib/mapping';
import { detailHref, isTab, ORDER_NO, type Tab } from '@/lib/paths';
import { activity, applicationDetail, isPaidPlace, orderAttention, staffList, type ActivityEntry } from '@/lib/services';
import { AttentionPanel } from '@/components/AttentionPanel';
import { requireStaff } from '@/lib/session';
import { t, type MessageKey } from '@/messages/en';
import { UrgentTrackBadge } from '@/components/UrgentTrackBadge';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('detail.breadcrumb') };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const DONE: Record<string, MessageKey> = {
  attention: 'attention.done', ready: 'detail.done.label', checks: 'details.checks.done', override: 'override.done', requested: 'detail.done.label', ticked: 'sub.step.done',
  unticked: 'sub.step.undone', reference: 'ref.saved', payment: 'fee.saved', submitted: 'sub.marked', reported: 'report.sent',
  approved: 'detail.done.label', rejected: 'detail.done.label', assigned: 'filing.assignMe.done', released: 'detail.done.label',
};

export default async function DetailPage({ params, searchParams }: { params: Promise<{ orderNo: string; applicationId: string }>; searchParams: Promise<SP> }) {
  const { orderNo, applicationId } = await params;
  const valid = ORDER_NO.test(orderNo) && isUuid(applicationId);
  const s = await requireStaff(valid ? `/orders/${orderNo}/${applicationId}` : '/applications');
  if (!valid) notFound();
  const sp = await searchParams;
  const tab: Tab = isTab(one(sp.tab)) ? (one(sp.tab) as Tab) : 'details';
  const dialog = one(sp.dialog);

  // Review S3: unpaid orders (and an application id that is not part of this order) answer 404 before the
  // logged read, so a refused request writes no access-log row.
  if (!(await isPaidPlace([{ orderNo }, { applicationId }]))) notFound();
  const r = await applicationDetail(s.actor, { orderNo, applicationId });
  if (!r.ok) {
    if (r.code === 'not_found') notFound();
    throw new Error(`detail_${r.code}`);
  }
  const d = r.value;
  const config = orderConfig(d.order.countryCode, d.order.configVersion);
  if (!config) throw new Error('config_missing');
  const staff = await staffList(s.actor);
  const c = buildDetailCtx(s, d, config, orderNo, tab, new Date(), new Map(staff.map((x) => [x.staffId, x.displayName])));
  const attention = await orderAttention(s.actor, d.order.orderId).catch(() => []);
  const returnQuery = (await cookies()).get('bo_queue_return')?.value ?? '';

  // Activity: entry count for the tab label and the page of entries.
  const filter = logFilterOf(one(sp.log));
  const before = one(sp.before);
  let entries: ActivityEntry[] | null = null;
  try {
    entries = await activity(s.actor, {
      orderId: d.order.orderId, applicationId, filter: filter === 'changes' ? 'activity' : filter === 'views' ? 'access' : 'all',
      before: tab === 'activity' && before && !Number.isNaN(Date.parse(before)) ? new Date(before) : undefined, limit: tab === 'activity' ? ACTIVITY_PAGE + 1 : 500,
    });
  } catch { entries = null; }

  const product = config.products.find((x) => x.code === d.order.productCode);
  const failures = d.checks?.failuresWithoutOverride ?? 0;
  const filing = d.filing;
  const subCount = !filing ? undefined : filing.submittedAt ? t('detail.tab.filed') : d.order.travelers.filter((x) => filing.applicationIds.includes(x.applicationId)).every((x) => x.status === 'filing') ? t('sub.filing.state.open') : t('detail.tab.locked');
  const tabs = [
    { key: 'details', label: t('detail.tab.details'), href: c.href('details'), count: failures > 0 ? <span className="bo-danger">{failures}</span> : undefined },
    { key: 'documents', label: t('detail.tab.documents'), href: c.href('documents'), count: d.documents.length },
    { key: 'submission', label: t('detail.tab.submission'), href: c.href('submission'), count: subCount },
    { key: 'activity', label: t('detail.tab.activity'), href: c.href('activity'), count: entries ? (entries.length >= 500 ? '500+' : entries.length) : undefined },
  ];
  const done = one(sp.done);
  const doneKey = done ? DONE[done] : undefined;
  const travelers = [...d.order.travelers].sort((a, b) => a.position - b.position);

  let body: React.ReactNode;
  if (tab === 'submission' || tab === 'activity') {
    body = tab === 'submission' ? (
      <SubmissionTab
        s={s} order={d.order} applicationId={applicationId} filingId={filing?.filingId ?? null} popout={false} showSheet={one(sp.sheet) === '1'}
        staffName={c.staffName} selfHref={(extra) => c.href('submission', extra)}
      />
    ) : (
      <ActivityTab c={c} filter={filter} entries={entries ? entries.slice(0, ACTIVITY_PAGE) : null} hasOlder={!!entries && entries.length > ACTIVITY_PAGE}
        olderHref={entries && entries.length > ACTIVITY_PAGE ? c.href('activity', { log: filter === 'all' ? undefined : filter, before: entries[ACTIVITY_PAGE - 1]!.at.toISOString() }) : null} />
    );
  } else {
    body = (
      <div className="bo-detail">
        <div className="bo-detail__main">
          <p className="bo-p bo-small bo-muted">{t('common.logged')}</p>
          {tab === 'details' ? <DetailsTab c={c} /> : <DocumentsTab c={c} />}
        </div>
        <aside className="bo-detail__aside" aria-label={t('filing.title')}><FilingCard c={c} /></aside>
      </div>
    );
  }

  return (
    <>
      <nav aria-label={t('detail.breadcrumb')} className="bo-breadcrumb">
        <Link href={`/applications${returnQuery.startsWith('?') ? returnQuery : ''}`}>{t('detail.breadcrumb')}</Link>
        <span aria-hidden="true"> / </span>
        <span className="dv-data">{orderNo}</span>
      </nav>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{c.name}</h1>
        <BoStatusBadge status={d.status} />
        {/* Tal's decision A: religion / health answers are collected only with the traveler's recorded consent. */}
        {d.specialCategory.consent ? (
          <Badge tone="ready" icon="check" data-testid="special-category-badge">{t('detail.sensitive.consent', { date: formatDate(d.specialCategory.consent.acceptedAt, { year: true }) })}</Badge>
        ) : d.specialCategory.answeredWithoutConsent ? (
          <Badge tone="rejected" icon="alert" data-testid="special-category-badge">{t('detail.sensitive.noConsent')}</Badge>
        ) : null}
        {d.order.urgentTrack ? <UrgentTrackBadge stated={d.order.governmentProcessing} /> : null}
        <span className="dv-app__meta">
          {t('detail.subtitle', { product: productWithEntries(product?.name.en ?? config.content.name.en, t(`detail.entries.${product?.entries ?? 'single'}` as MessageKey)), date: formatIsoDate(d.order.arrivalDate) })}
        </span>
      </div>
      {done && doneKey ? <Notice tone="success" role="status" data-testid="done-notice">{t(doneKey, { orderNo, name: c.name })}</Notice> : null}
      {travelers.length > 1 ? (
        <section aria-label={t('detail.travelers')} className="bo-person-switcher">
          {travelers.map((x) => (
            <Link key={x.applicationId} className="bo-person" href={detailHref(orderNo, x.applicationId, tab)} aria-current={x.applicationId === applicationId ? 'true' : undefined}>
              <span>
                <span className="bo-person__name">{travelerName(x)}</span>
                <span className="bo-person__role">{x.isLead ? t('detail.role.lead') : t('detail.noName', { n: x.position + 1 })}</span>
              </span>
              <BoStatusBadge status={x.status} />
            </Link>
          ))}
        </section>
      ) : null}
      <AttentionPanel flags={attention} hidden={{ orderNo, applicationId, tab }} />
      <Tabs label={t('detail.tabs')} items={tabs} current={tab} linkAs={Link} />
      {body}
      {renderDialog(c, dialog, sp, staff, filing?.filingId ?? null)}
      {/* No automatic refresh here: every load of this page is an access-log row (review S7). */}
    </>
  );
}

function renderDialog(c: DetailCtx, dialog: string | undefined, sp: SP, staff: Awaited<ReturnType<typeof staffList>>, filingId: string | null) {
  const { d } = c;
  switch (dialog) {
    case 'ready':
      return d.status === 'paid' && (d.checks?.failuresWithoutOverride ?? 1) === 0 ? <ReadyDialog c={c} /> : null;
    case 'override': {
      const check = one(sp.check);
      return c.isAdmin && check && isUuid(check) ? <OverrideDialog c={c} checkId={check} /> : null;
    }
    case 'reassign':
      return c.isAdmin ? <ReassignDialog c={c} staff={staff} /> : null;
    case 'view-request':
      return <ViewRequestDialog c={c} />;
    case 'report-form':
      return filingId ? <ReportFormDialog closeHref={c.closeHref} hidden={{ ...placeFields(c), filingId }} pages={c.config.portal.pages ?? []} /> : null;
    case 'submit': {
      if (!filingId || !d.filing?.governmentReference) return null;
      const names = d.order.travelers.filter((x) => d.filing!.applicationIds.includes(x.applicationId)).map(travelerName);
      return <SubmitConfirmDialog closeHref={c.closeHref} hidden={{ ...placeFields(c), filingId }} country={c.config.content.name.en} names={names} reference={d.filing.governmentReference} />;
    }
    case 'request-info': {
      if (d.status !== 'paid' && d.status !== 'filing' && d.status !== 'submitted' && d.status !== 'in_process') {
        return (
          <RouteDialog titleId="ri-title" closeHref={c.closeHref}>
            <DialogHeader titleId="ri-title" title={t('ri.title', { name: c.name })} closeLabel={t('common.close')} />
            <div className="dv-dialog__body"><Notice tone="warning">{t(d.openInfoRequest ? 'ri.refused.open' : 'ri.unavailable')}</Notice></div>
          </RouteDialog>
        );
      }
      const item = one(sp.item);
      const labelOf = (key: string) => c.config.fields.find((f) => f.key === key)?.label.en ?? key;
      const failed = (d.checks?.results ?? []).filter((x) => x.result === 'fail' && !x.override && x.fieldKey)
        .map((x) => (x.fieldKey!.startsWith('document.') ? { value: `document:${x.fieldKey!.slice(9)}`, label: kindLabel(x.fieldKey!.slice(9), c.config) } : { value: `field:${x.fieldKey}`, label: labelOf(x.fieldKey!) }))
        .filter((x, i, all) => all.findIndex((y) => y.value === x.value) === i && (x.value.startsWith('document:') || c.config.fields.some((f) => `field:${f.key}` === x.value && f.level === 'traveler' && !f.derived)));
      const firstName = String(d.answers.givenNames ?? '').split(/\s+/)[0] ?? '';
      const templateKey = item ? item.split(':').slice(1).join(':') : null;
      const steps = filingId ? d.order.filings.find((f) => f.filingId === filingId) : null;
      return (
        <RouteDialog titleId="ri-title" closeHref={c.closeHref} wide testId="request-info-dialog">
          <DialogHeader titleId="ri-title" title={t('ri.title', { name: c.name })} closeLabel={t('common.close')} />
          <RequestInfoForm
            hidden={placeFields(c)}
            templates={c.config.content.infoRequestTemplates.map((x) => ({ key: x.key, label: x.label.en, body: x.body.en }))}
            failed={failed}
            documents={c.config.documents.map((x) => ({ value: `document:${x.kind}`, label: x.label.en })).filter((x) => !failed.some((f) => f.value === x.value))}
            other={c.config.fields.filter((f) => f.level === 'traveler' && !f.derived).map((f) => ({ value: `field:${f.key}`, label: f.label.en })).filter((x) => !failed.some((f) => f.value === x.value))}
            preselected={item && /^(field|document):[A-Za-z][A-Za-z0-9.]*$/.test(item) ? item : null}
            preselectedTemplate={templateKey && c.config.content.infoRequestTemplates.some((x) => x.key === templateKey) ? templateKey : null}
            firstName={firstName.charAt(0) + firstName.slice(1).toLowerCase()}
            leadName={c.leadName}
            lastSafeDate={d.order.lastSafeFilingAt ? formatIsoDate(israelDate(d.order.lastSafeFilingAt)) : null}
            filingStarted={!!steps && d.status === 'filing'}
            closeHref={c.closeHref}
            send={requestInfoAction}
            preview={previewInfoAction}
          />
        </RouteDialog>
      );
    }
    case 'record-decision': {
      if (d.status !== 'submitted' && d.status !== 'in_process') {
        return (
          <RouteDialog titleId="rd-title" closeHref={c.closeHref}>
            <DialogHeader titleId="rd-title" title={t('rd.title')} closeLabel={t('common.close')} />
            <div className="dv-dialog__body"><Notice tone="warning">{t(d.decision ? 'rd.already' : 'rd.notSubmitted')}</Notice></div>
          </RouteDialog>
        );
      }
      const product = c.config.products.find((x) => x.code === d.order.productCode);
      return (
        <RouteDialog titleId="rd-title" closeHref={c.closeHref} testId="decision-dialog">
          <DialogHeader titleId="rd-title" title={t('rd.title')} closeLabel={t('common.close')} />
          <DecisionForm
            hidden={placeFields(c)} name={c.name} context={t('rd.context', { name: c.name, product: product?.name.en ?? '', orderNo: c.orderNo })}
            defaultReference={d.filing?.governmentReference ?? ''}
            minDate={d.filing?.submittedAt ? israelDate(d.filing.submittedAt) : d.order.paidAt ? israelDate(d.order.paidAt) : ''}
            today={israelDate(new Date())} closeHref={c.closeHref}
            store={storeDecisionFileAction} record={recordDecisionAction} open={openDocumentAction}
            viewer={viewerLabels(kindLabel('decision'), c.name)}
          />
        </RouteDialog>
      );
    }
    default:
      return null;
  }
}
