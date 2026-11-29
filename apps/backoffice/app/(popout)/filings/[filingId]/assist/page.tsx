import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Notice } from '@evisa/ui';
import { ReportFormDialog, SubmitConfirmDialog } from '@/components/dialogs/SimpleDialogs';
import { Refresher } from '@/components/Refresher';
import { SubmissionTab } from '@/components/submission/SubmissionTab';
import { orderConfig } from '@/lib/countries';
import { travelerName } from '@/lib/detail-context';
import { isUuid } from '@/lib/mapping';
import { detailHref } from '@/lib/paths';
import { filingView, staffList } from '@/lib/services';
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

  // The service has no lookup from a filing to its order that writes no access row, so the pop-out reads the filing
  // once and hands it to the panel (ASSUMPTIONS.md).
  const r = await filingView(s.actor, filingId);
  if (!r.ok) {
    if (r.code === 'not_found') notFound();
    throw new Error(`filing_${r.code}`);
  }
  const f = r.value;
  const order = f.order;
  const config = orderConfig(order.countryCode, order.configVersion);
  if (!config) throw new Error('config_missing');
  const first = f.travelers[0]?.applicationId ?? order.travelers[0]!.applicationId;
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
        s={s} order={order} applicationId={first} filingId={filingId} popout showSheet={one(sp.sheet) === '1'} prefetched={f}
        staffName={(id) => (id ? names.get(id) ?? '' : '')} selfHref={selfHref}
      />
      {dialog === 'report-form' ? <ReportFormDialog closeHref={self} hidden={hidden} pages={config.portal.pages ?? []} /> : null}
      {dialog === 'submit' && f.governmentReference && !f.submittedAt ? (
        <SubmitConfirmDialog closeHref={self} hidden={hidden} country={config.content.name.en}
          names={order.travelers.filter((x) => f.travelers.some((y) => y.applicationId === x.applicationId)).map(travelerName)} reference={f.governmentReference} />
      ) : null}
      <Refresher />
    </>
  );
}
