import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Notice } from '@evisa/ui';
import { ReportFormDialog, SubmitConfirmDialog } from '@/components/dialogs/SimpleDialogs';
import { SubmissionTab } from '@/components/submission/SubmissionTab';
import { orderConfig } from '@/lib/countries';
import { travelerName } from '@/lib/detail-context';
import { isUuid } from '@/lib/mapping';
import { detailHref } from '@/lib/paths';
import { filingOrder, orderOverview, staffList } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t, type MessageKey } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('sub.popout.back') };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const DONE: Record<string, MessageKey> = { ticked: 'sub.step.done', unticked: 'sub.step.undone', reference: 'ref.saved', payment: 'fee.saved', submitted: 'sub.marked', reported: 'report.sent' };

/** The form sheet in its own window, next to the government portal (DESIGN.md 7.10). Forms post back here with `popout=1`. */
export default async function AssistPopout({ params, searchParams }: { params: Promise<{ filingId: string }>; searchParams: Promise<SP> }) {
  const { filingId } = await params;
  const s = await requireStaff(isUuid(filingId) ? `/filings/${filingId}/assist` : '/applications');
  if (!isUuid(filingId)) notFound();
  const sp = await searchParams;

  // The filing's order first, with no access-log row; an unpaid order is not_found (review S3). Then the order's
  // names and statuses (no row either). The filing itself is read, and logged, by the panel only when it is open.
  const ref = await filingOrder(s.actor, filingId);
  if (!ref.ok) {
    if (ref.code === 'not_found') notFound();
    throw new Error(`filing_${ref.code}`);
  }
  const ov = await orderOverview(s.actor, ref.value.orderNo);
  if (!ov.ok) {
    if (ov.code === 'not_found') notFound();
    throw new Error(`order_${ov.code}`);
  }
  const order = ov.value;
  const config = orderConfig(order.countryCode, order.configVersion);
  if (!config) throw new Error('config_missing');
  const summary = order.filings.find((x) => x.filingId === filingId);
  if (!summary) notFound();
  const memberIds = summary.applicationIds;
  const first = [...order.travelers].sort((a, b) => a.position - b.position).find((x) => memberIds.includes(x.applicationId))?.applicationId ?? order.travelers[0]!.applicationId;
  const staff = await staffList(s.actor);
  const names = new Map(staff.map((x) => [x.staffId, x.displayName]));
  const self = `/filings/${filingId}/assist`;
  const selfHref = (extra: Record<string, string | undefined>) => {
    const q = new URLSearchParams(Object.entries(extra).filter((e): e is [string, string] => !!e[1]));
    return q.size ? `${self}?${q}` : self;
  };
  const hidden = { orderNo: order.orderNo, applicationId: first, filingId, popout: '1' };
  const done = one(sp.done);
  const dialog = one(sp.dialog);

  return (
    <>
      <div className="bo-row bo-row--between">
        <h1 className="bo-h2" tabIndex={-1} id="page-title">{t('sub.popout.title', { orderNo: order.orderNo })}</h1>
        <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={detailHref(order.orderNo, first, 'submission')} target="_blank" rel="noopener">{t('sub.popout.back')}</Link>
      </div>
      {done && DONE[done] ? <Notice tone="success" role="status" data-testid="done-notice">{t(DONE[done]!, { orderNo: order.orderNo, name: '' })}</Notice> : null}
      <SubmissionTab
        s={s} order={order} applicationId={first} filingId={filingId} popout showSheet={one(sp.sheet) === '1'}
        staffName={(id) => (id ? names.get(id) ?? '' : '')} selfHref={selfHref}
      />
      {dialog === 'report-form' ? <ReportFormDialog closeHref={self} hidden={hidden} pages={config.portal.pages ?? []} /> : null}
      {dialog === 'submit' && summary.governmentReference && !summary.submittedAt ? (
        <SubmitConfirmDialog closeHref={self} hidden={hidden} country={config.content.name.en}
          names={order.travelers.filter((x) => memberIds.includes(x.applicationId)).map(travelerName)} reference={summary.governmentReference} />
      ) : null}
      {/* No automatic refresh: every load writes access-log rows (review S7). */}
    </>
  );
}
