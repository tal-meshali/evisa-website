import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Notice, Table } from '@evisa/ui';
import { RefundForm } from '@/components/RefundForm';
import { travelerName } from '@/lib/detail-context';
import { formatDate, formatIsoDate, formatMoney, israelDate } from '@/lib/format';
import { REFUND_REASONS, refundReasonKeyOf } from '@/lib/mapping';
import { detailHref, ORDER_NO } from '@/lib/paths';
import { isPaidPlace, orderMoney, orderOverview } from '@/lib/services';
import { requireAdmin } from '@/lib/session';
import { t, type MessageKey } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('refund.submit') };

type SP = Record<string, string | string[] | undefined>;

/** Record a refund (admin only, DESIGN.md 10). This page never moves money. */
export default async function RefundPage({ params, searchParams }: { params: Promise<{ orderNo: string }>; searchParams: Promise<SP> }) {
  const { orderNo } = await params;
  const valid = ORDER_NO.test(orderNo);
  const s = await requireAdmin(valid ? `/orders/${orderNo}/refunds/new` : '/applications');
  if (!valid) notFound();
  const sp = await searchParams;
  // Staff see paid orders only (review S3).
  if (!(await isPaidPlace([{ orderNo }]))) notFound();
  const [o, m] = await Promise.all([orderOverview(s.actor, orderNo), orderMoney(s.actor, orderNo)]);
  if (!o.ok) { if (o.code === 'not_found') notFound(); throw new Error(`order_${o.code}`); }
  const order = o.value;
  const travelers = [...order.travelers].sort((a, b) => a.position - b.position);
  const nameOf = (id: string) => { const x = travelers.find((y) => y.applicationId === id); return x ? t('refund.traveler.n', { n: x.position + 1, name: travelerName(x) }) : id; };
  const lead = travelers.find((x) => x.isLead) ?? travelers[0];

  const header = (
    <>
      <nav aria-label={t('detail.breadcrumb')} className="bo-breadcrumb">
        <Link href="/applications">{t('detail.breadcrumb')}</Link>
        <span aria-hidden="true"> / </span>
        {lead ? <Link href={detailHref(orderNo, lead.applicationId)} className="dv-data">{orderNo}</Link> : <span className="dv-data">{orderNo}</span>}
      </nav>
      <div className="dv-app__header"><h1 className="dv-app__title" tabIndex={-1} id="page-title">{t('refund.title', { orderNo })}</h1></div>
      <Notice>{t('refund.notice')}</Notice>
    </>
  );
  if (!m.ok) {
    return <>{header}<Notice tone={m.code === 'mfa_required' ? 'warning' : 'danger'}>{m.code === 'mfa_required' ? t('error.stepUp.required') : t('error.generic')}</Notice></>;
  }
  const money = m.value;
  const lineName = (kind: string) => t(kind === 'government_fee' ? 'refund.line.gov' : 'refund.line.service');
  const byLine = new Map(money.lines.map((l) => [l.orderLineId, l]));

  return (
    <>
      {header}
      {sp.done === '1' ? (
        <Notice tone="success" role="status" data-testid="done-notice">{t('refund.done')}</Notice>
      ) : null}
      <section className="bo-stack" aria-labelledby="paid-title">
        <h2 className="bo-h2" id="paid-title">{t('refund.paid.title')}</h2>
        <Table label={t('refund.table.label')} data-testid="refund-lines">
          <thead>
            <tr>
              <th scope="col">{t('refund.col.traveler')}</th>
              <th scope="col">{t('refund.col.line')}</th>
              <th scope="col">{t('refund.col.paid')}</th>
              <th scope="col">{t('refund.col.refunded')}</th>
              <th scope="col">{t('refund.col.left')}</th>
            </tr>
          </thead>
          <tbody>
            {money.lines.map((l) => (
              <tr key={l.orderLineId}>
                <th scope="row">{nameOf(l.travelerRef)}</th>
                <td>{lineName(l.kind)}</td>
                <td>
                  {formatMoney(l.amountMinor, 'ILS')}
                  {l.original.currency !== 'ILS' ? <span className="bo-due-sub">{t('refund.original', { amount: formatMoney(l.original.amountMinor, l.original.currency) })}</span> : null}
                </td>
                <td>{formatMoney(l.refundedMinor, 'ILS')}</td>
                <td>{formatMoney(l.refundableMinor, 'ILS')}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
      {!money.paidAt ? <Notice tone="warning">{t('refund.unpaid')}</Notice> : (
        <section className="bo-card bo-card--narrow" aria-labelledby="new-title">
          <h2 className="bo-h2" id="new-title">{t('refund.submit')}</h2>
          <RefundForm
            orderNo={orderNo} today={israelDate(new Date())} reasons={Object.keys(REFUND_REASONS)}
            travelers={travelers.map((x) => ({ value: x.applicationId, label: t('refund.traveler.n', { n: x.position + 1, name: travelerName(x) }) }))}
          />
        </section>
      )}
      <section className="bo-stack" aria-labelledby="recorded-title">
        <h2 className="bo-h2" id="recorded-title">{t('refund.recorded.title')}</h2>
        {money.refunds.length === 0 ? <p className="bo-p bo-muted">{t('refund.recorded.none')}</p> : (
          <ul className="bo-list bo-list--plain" data-testid="refunds-recorded">
            {money.refunds.map((r) => {
              const l = byLine.get(r.orderLineId);
              return (
                <li key={r.id}>
                  {r.refundedOn ? formatIsoDate(r.refundedOn) : formatDate(r.createdAt)} · {l ? `${nameOf(l.travelerRef)} · ${lineName(l.kind)}` : ''} · {formatMoney(r.amountMinor, 'ILS')} · {t(`refund.reason.${refundReasonKeyOf(r.reasonCode)}` as MessageKey)}
                  {r.providerRef ? <> · <span className="dv-data">{r.providerRef}</span></> : null}
                  {r.note ? <span className="bo-due-sub">{r.note}</span> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
