import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { POLICY } from '@evisa/core';
import { getCountry } from '@evisa/countries';
import { Card, Data, Heading, Icon, LinkButton, Main, Narrow, Notice, Text, Timeline } from '@evisa/ui';
import { NoAccess } from '@/components/ApplyShell';
import { Fees } from '@/components/Fees';
import { governmentTimeStatement } from '@/lib/governmentTime';
import { loadOwnedOrder, paidFees } from '@/lib/order';
import { requireSession } from '@/lib/session';
import { getMessages } from '@/messages/server';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.confirm', { brand: POLICY.brand.name }) };
}

/** Paid orders only. Nothing passport-grade is shown here: order number, email, fees and what happens next. */
export default async function ConfirmationPage({ params }: { params: Promise<{ orderId: string }> }) {
  const m = await getMessages();
  const { loc, t, formatInstant, workDays, plural } = m;
  const { orderId } = await params;
  const session = await requireSession(`/apply/${orderId}/confirmation`);
  const loaded = await loadOwnedOrder(session.actor, orderId);
  if (!loaded) return <NoAccess />;
  const { order, config } = loaded;
  if (!order.paidAt) redirect(`/apply/${order.orderId}/review`);
  const fees = paidFees(m, order, config);
  // Our filing promise is the country's own on both tracks (Tal 2026-12-01). On the urgent track the decision
  // line quotes the government's stated urgent time as its statement, never as our promise.
  const urgentTrack = order.price?.government.track === 'urgent';
  const timing = config.timing;
  const filedCode = order.price?.government.productCode ?? order.productCode;
  // From the version the order is pinned to, else the latest config (a government statement, not an order term).
  const latest = getCountry(config.code);
  const stated =
    config.products.find((p) => p.code === filedCode)?.governmentProcessing ??
    (latest?.availability === 'offered' ? latest.products.find((p) => p.code === filedCode)?.governmentProcessing : undefined);
  const urgentStated = urgentTrack ? governmentTimeStatement(m, loc(config.content.adjective), stated, 'urgent') : null;
  // Values the config marks illustrative are not stated as facts.
  const unconfirmed = new Set<string>(timing.illustrative ?? []);
  const [before, after] = t('confirm.body', { orderNo: '\u0001', email: order.email }).split('\u0001');
  return (
    <Main id="main" topLarge>
      <Narrow className="dv-screen dv-stack dv-gap-6">
        <div className="dv-stack dv-gap-3">
          <span className="site-success-mark" aria-hidden="true">
            <Icon name="check" />
          </span>
          <Heading level={1}>{t('confirm.title')}</Heading>
          <Text size="lead">
            {before}
            <Data>{order.publicNo}</Data>
            {after}
          </Text>
        </div>
        <section className="dv-stack dv-gap-3" aria-labelledby="next-title">
          <Heading level={2} id="next-title">
            {t('confirm.next.title')}
          </Heading>
          <Timeline
            items={[
              { key: 'paid', state: 'done', title: t('confirm.timeline.paid.title'), meta: formatInstant(order.paidAt, true) },
              { key: 'check', state: 'current', title: t('confirm.timeline.check.title'), meta: unconfirmed.has('filingPromiseHours') ? t('confirm.timeline.check.meta.unconfirmed', { days: workDays(POLICY.workWeek.days) }) : t('confirm.timeline.check.meta', { promise: plural('time.workingHours', timing.filingPromiseHours), days: workDays(POLICY.workWeek.days) }) },
              { key: 'filed', state: 'upcoming', title: t('confirm.timeline.filed.title'), meta: urgentTrack ? t('confirm.timeline.filed.meta.urgent') : t('confirm.timeline.filed.meta') },
              {
                key: 'decision',
                state: 'upcoming',
                title: t('confirm.timeline.decision.title'),
                meta: urgentStated
                  ? t('confirm.timeline.decision.meta.urgent.stated', { stated: urgentStated })
                  : urgentTrack
                  ? t('confirm.timeline.decision.meta.urgent', { adjective: loc(config.content.adjective) })
                  : unconfirmed.has('typicalDecisionDays')
                  ? t('confirm.timeline.decision.meta.unconfirmed', { adjective: loc(config.content.adjective) })
                  : t('confirm.timeline.decision.meta', { adjective: loc(config.content.adjective), decision: plural('time.workingDays', timing.typicalDecisionDays) }),
              },
            ]}
          />
        </section>
        {fees ? (
          <Card as="section" aria-labelledby="receipt-title" className="dv-stack dv-gap-3">
            <Heading level={2} id="receipt-title">
              {t('confirm.receipt.title')}
            </Heading>
            <Fees view={fees} when="paid" />
          </Card>
        ) : null}
        <Notice tone="info" title={t('confirm.track.title')}>
          {t('confirm.track.body', { email: order.email })}
        </Notice>
        <div>
          <LinkButton href="/trips" variant="primary">
            {t('confirm.track.button')}
          </LinkButton>
        </div>
      </Narrow>
    </Main>
  );
}
