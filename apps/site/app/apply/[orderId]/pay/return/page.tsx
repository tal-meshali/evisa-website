import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { POLICY } from '@evisa/core';
import { Data, Heading, LinkButton, Main, Narrow, Text } from '@evisa/ui';
import { NoAccess } from '@/components/ApplyShell';
import { loadOwnedOrder } from '@/lib/order';
import { requireSession } from '@/lib/session';
import { getMessages } from '@/messages/server';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.payreturn', { brand: POLICY.brand.name }) };
}
const MAX_CHECKS = 10;

/** The gateway sends the browser back here. The webhook, not this page, marks the order paid. */
export default async function PayReturnPage({ params, searchParams }: { params: Promise<{ orderId: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { t } = await getMessages();
  const { orderId } = await params;
  const query = await searchParams;
  const base = `/apply/${orderId}`;
  const session = await requireSession(`${base}/pay/return`);
  const loaded = await loadOwnedOrder(session.actor, orderId);
  if (!loaded) return <NoAccess />;
  if (loaded.order.paidAt) redirect(`${base}/confirmation`);
  // `back` is the gateway's cancel URL: an untrusted hint, used only to pick the copy on review.
  if (query.back === '1') redirect(`${base}/review?payment=back`);
  const n = Math.max(0, Math.min(MAX_CHECKS, Number(query.n) || 0));
  const slow = n >= MAX_CHECKS;
  const again = `${base}/pay/return?n=${slow ? 0 : n + 1}`;
  return (
    <Main id="main" topLarge>
      {slow ? null : <meta httpEquiv="refresh" content={`4;url=${again}`} />}
      <Narrow className="dv-screen dv-stack dv-gap-4">
        <Heading level={1}>{t(slow ? 'payreturn.slow.title' : 'payreturn.pending.title')}</Heading>
        {slow ? (
          <Text size="lead">{t('payreturn.slow.body', { supportEmail: POLICY.brand.supportEmail, orderNo: loaded.order.publicNo })}</Text>
        ) : (
          <Text size="lead" className="dv-inline" role="status">
            <span className="dv-spinner" aria-hidden="true" />
            {t('payreturn.pending.body')}
          </Text>
        )}
        <Text muted>
          <Data>{loaded.order.publicNo}</Data>
        </Text>
        <div>
          <LinkButton href={again} variant={slow ? 'primary' : 'secondary'}>
            {t(slow ? 'payreturn.slow.check' : 'payreturn.pending.check')}
          </LinkButton>
        </div>
      </Narrow>
    </Main>
  );
}
