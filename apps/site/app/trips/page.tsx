import type { Metadata } from 'next';
import { POLICY, type ApplicationStatus } from '@evisa/core';
import { attempt, getOrderCompleteness, listMyInfoRequests, listMyOrders, type MyInfoRequest, type MyOrderDetail } from '@evisa/db';
import type { OfferedCountry } from '@evisa/countries';
import { Button, Card, Icon, Data, EmptyState, Heading, LinkButton, Main, Narrow, Notice, RowBetween, StatusBadge, Text, Timeline, type TimelineItem } from '@evisa/ui';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { SubmitButton } from '@/components/SubmitButton';
import { db } from '@/lib/data';
import { knownText } from '@/lib/knownText';
import { firstIncompleteStep, isOrderNo, loadMyOrder, stepsDone } from '@/lib/order';
import { requireSession } from '@/lib/session';
import { getMessages } from '@/messages/server';
import { useMessages } from '#use-messages';
import { hasMessage, todayInIsrael, type MessageKey, type Messages } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.trips', { brand: POLICY.brand.name }) };
}

type Loaded = { order: MyOrderDetail; config: OfferedCountry };
const DAY_MS = 24 * 60 * 60 * 1000;

function statusLabel({ t }: Messages, status: ApplicationStatus, paid: boolean): string {
  if (status === 'draft') return t(paid ? 'status.checking' : 'status.unpaid');
  if (status === 'paid') return t('status.checking');
  if (status === 'needs_fixes') return t('status.needsInfo');
  if (status === 'filing') return t('status.ready');
  if (status === 'submitted') return t('status.filed');
  if (status === 'in_process') return t('status.inProcess');
  return t(status === 'approved' ? 'status.approved' : 'status.refused');
}

/** One timeline per filing: paid, checked, filed, decided. Built only from what the owner may see. */
function filingTimeline({ t, loc, formatInstant, formatDate, travelerName }: Messages, { order, config }: Loaded, filing: MyOrderDetail['filings'][number], separateFilings: boolean): TimelineItem[] {
  const adjective = loc(config.content.adjective);
  const apps = order.applications.filter((a) => filing.applicationIds.includes(a.applicationId));
  const items: TimelineItem[] = [{ key: 'paid', state: 'done', title: t('tl.paid.title'), meta: order.paidAt ? formatInstant(order.paidAt, true) : undefined }];
  const filed = !!filing.filedAt;
  if (apps.some((a) => a.status === 'needs_fixes')) {
    items.push({ key: 'check', state: 'action', title: t('tl.state.action'), meta: t(!separateFilings ? 'tl.action.meta.together' : apps.length > 1 ? 'tl.action.meta.part' : 'tl.action.meta.separate') });
  } else if (!filed && apps.some((a) => a.status === 'draft' || a.status === 'paid')) {
    items.push({ key: 'check', state: 'current', title: t('tl.checking.title'), meta: t('tl.checking.meta') });
  } else if (!filed) {
    items.push({ key: 'check', state: 'current', title: t('tl.ready.title') });
  } else {
    items.push({ key: 'check', state: 'done', title: t('tl.ready.title') });
  }
  items.push(
    filed
      ? {
          key: 'filed',
          state: 'done',
          title: t('tl.filed.title'),
          meta: filing.governmentReference ? (
            <>
              {formatInstant(filing.filedAt!, false)} · <Data>{filing.governmentReference}</Data>
            </>
          ) : (
            formatInstant(filing.filedAt!, false)
          ),
        }
      : { key: 'filed', state: 'upcoming', title: t('tl.filed.title') },
  );
  const decided = apps.map((a) => ({ app: a, decision: order.decisions.find((d) => d.applicationId === a.applicationId) }));
  for (const { app, decision } of decided) {
    if (!decision) continue;
    const approved = decision.outcome === 'approved';
    const title = t(approved ? 'tl.approved.title' : 'tl.refused.title', { adjective });
    items.push({
      key: `decision-${app.applicationId}`,
      state: approved ? 'approved' : 'rejected',
      title: apps.length > 1 ? t('trips.traveler.decision', { name: travelerName(app.answers, app.position), title }) : title,
      meta: t(approved ? 'tl.approved.meta' : 'tl.refused.meta', { date: formatDate(decision.decisionDate) }),
    });
  }
  if (decided.some((d) => !d.decision)) {
    const inProcess = filed && decided.some((d) => !d.decision && d.app.status === 'in_process');
    items.push({ key: 'decision', state: filed ? 'current' : 'upcoming', title: t(inProcess ? 'tl.inProcess.title' : 'tl.decision.title'), meta: t('tl.decision.meta', { adjective }) });
  }
  return items;
}

function ActionNotice({ request, loaded }: { request: MyInfoRequest; loaded: Loaded }) {
  const m = useMessages();
  const { travelerName, loc, t, plural } = m;
  const { order, config } = loaded;
  const app = order.applications.find((a) => a.applicationId === request.applicationId);
  const name = travelerName(app?.answers, request.position);
  const country = loc(config.content.name);
  const documents = request.items.filter((i) => i.type === 'document');
  const title =
    request.items.length === 1 && documents.length === 1
      ? t('trips.action.document.title', { document: knownText(m, documents[0]!.label).toLowerCase(), name })
      : documents.length === 0
        ? plural('trips.action.fields.title', request.items.length, { name })
        : t('trips.action.general.title', { country });
  return (
    <Notice tone="warning" role="status" title={title}>
      <Rich k="trips.action.body" params={{ country }} tags={{ fix: `/trips/${order.publicNo}/fix/${request.infoRequestId}` }} />
    </Notice>
  );
}

function DraftCard({ loaded, step, createdAt }: { loaded: Loaded; step: string; createdAt: Date }) {
  const { loc, t, formatInstantDate } = useMessages();
  const { order, config } = loaded;
  const product = config.products.find((p) => p.code === order.productCode) ?? config.products[0]!;
  const days = POLICY.retention.unpaidDraftDays;
  return (
    <Card as="article" id={order.publicNo} aria-labelledby={`${order.publicNo}-title`}>
      <RowBetween>
        <Heading level={2} look={3} id={`${order.publicNo}-title`}>
          {t('country.title', { country: loc(config.content.name), product: loc(product.name) })}
        </Heading>
        <StatusBadge status="draft" label={t('status.unpaid')} />
      </RowBetween>
      <Text muted>{t('trips.draft.line', { date: formatInstantDate(createdAt) })}</Text>
      <div>
        <LinkButton href={`/apply/${order.orderId}/${step}`} variant="primary">
          {t('trips.draft.continue')}
        </LinkButton>
      </div>
      <Text size="sm" muted>
        {t('trips.draft.expires', { days, date: formatInstantDate(new Date(createdAt.getTime() + days * DAY_MS)) })}
      </Text>
    </Card>
  );
}

function OrderCard({ loaded, download }: { loaded: Loaded; download?: string }) {
  const m = useMessages();
  const { loc, t, formatDate, travelerName } = m;
  const { order, config } = loaded;
  const product = config.products.find((p) => p.code === order.productCode) ?? config.products[0]!;
  const country = loc(config.content.name);
  const adjective = loc(config.content.adjective);
  const supportEmail = POLICY.brand.supportEmail;
  const arrived = !!order.arrivalDate && order.arrivalDate < todayInIsrael();
  const refundKey = `trips.refused.refund.${POLICY.refunds.onGovernmentRefusal}`;
  return (
    <Card as="article" id={order.publicNo} aria-labelledby={`${order.publicNo}-title`}>
      {download ? (
        <Notice tone="danger" role="alert">
          {download === 'expired' ? t('trips.download.expired') : t('trips.download.unavailable', { supportEmail, orderNo: order.publicNo })}
        </Notice>
      ) : null}
      <div className="dv-stack dv-gap-1">
        <Heading level={2} look={3} id={`${order.publicNo}-title`}>
          {t('country.title', { country, product: loc(product.name) })}
        </Heading>
        <Text muted>{order.arrivalDate ? t(arrived ? 'trips.arrived' : 'trips.order.line', { arrival: formatDate(order.arrivalDate), orderNo: order.publicNo }) : order.publicNo}</Text>
      </div>
      {order.purged ? (
        <Text>
          <Rich k="trips.purged.undated" tags={LEGAL_LINKS} />
        </Text>
      ) : null}
      <ul className="dv-list-plain dv-stack dv-gap-2" aria-label={t('trips.travelers.label')}>
        {order.applications.map((a) => (
          <li key={a.applicationId}>
            <RowBetween>
              <span>{travelerName(a.answers, a.position)}</span>
              <StatusBadge status={a.status} label={statusLabel(m, a.status, true)} />
            </RowBetween>
          </li>
        ))}
      </ul>
      {order.filings.map((filing, i) => {
        const together = order.applications.filter((a) => filing.applicationIds.includes(a.applicationId));
        return (
          <div key={filing.filingId} className="dv-stack dv-gap-2">
            {order.filings.length > 1 && order.filings.length < order.applications.length ? (
              <p>{t('trips.filing.part', { k: i + 1, n: order.filings.length, names: together.map((a) => travelerName(a.answers, a.position)).join(', ') })}</p>
            ) : null}
            <Timeline items={filingTimeline(m, loaded, filing, order.filings.length > 1)} />
          </div>
        );
      })}
      {order.decisions.map((decision) => {
        const app = order.applications.find((a) => a.applicationId === decision.applicationId);
        const name = travelerName(app?.answers, app?.position ?? 0);
        return (
          <div key={decision.decisionId} className="dv-stack dv-gap-3">
            {decision.outcome === 'rejected' ? (
              <Notice tone="danger" title={t('trips.refused.title', { adjective, name })}>
                {t('trips.refused.body', { supportEmail })} {hasMessage(refundKey) ? <Rich k={refundKey as MessageKey} tags={LEGAL_LINKS} /> : null}
              </Notice>
            ) : null}
            {decision.fileAvailable && !order.purged ? (
              <form method="post" action={`/trips/${order.publicNo}/decisions/${decision.decisionId}/download`} className="dv-stack dv-gap-2">
                <div>
                  <Button type="submit" variant={decision.outcome === 'approved' ? 'primary' : 'secondary'} aria-label={t('trips.download.aria', { name, country, product: loc(product.name) })}>
                    <Icon name="download" />
                    <span className="site-btn-text">{t('trips.download')}</span>
                  </Button>
                </div>
                <Text size="sm" muted>
                  {t('trips.download.note')}
                </Text>
              </form>
            ) : null}
          </div>
        );
      })}
    </Card>
  );
}

export default async function TripsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t } = await getMessages();
  const query = await searchParams;
  const session = await requireSession('/trips');
  const [summaries, requestsResult] = await Promise.all([listMyOrders(db(), session.actor), attempt(() => listMyInfoRequests(db(), session.actor))]);
  const requests = requestsResult.ok ? [...requestsResult.value].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()) : [];
  const entries = (
    await Promise.all(
      summaries.map(async (summary) => {
        const loaded = await loadMyOrder(session.actor, { orderId: summary.orderId });
        if (!loaded) return null;
        let step = 'trip';
        if (!loaded.order.paidAt) {
          const completeness = await attempt(() => getOrderCompleteness(db(), session.actor, { orderId: summary.orderId }));
          if (completeness.ok) step = firstIncompleteStep(stepsDone(completeness.value));
        }
        return { loaded, summary, step };
      }),
    )
  ).filter((e): e is NonNullable<typeof e> => e !== null);

  const rank = (e: (typeof entries)[number]) => {
    const { order } = e.loaded;
    if (!order.paidAt) return 2;
    if (order.applications.some((a) => a.status === 'needs_fixes')) return 0;
    return order.applications.every((a) => a.status === 'approved' || a.status === 'rejected') || order.purged ? 3 : 1;
  };
  entries.sort((a, b) => rank(a) - rank(b) || (a.loaded.order.arrivalDate ?? '9999').localeCompare(b.loaded.order.arrivalDate ?? '9999'));
  const downloadFor = query.download === 'expired' || query.download === 'unavailable' ? query.download : undefined;
  const downloadOrder = query.order && isOrderNo(query.order) ? query.order : undefined;

  return (
    <Main id="main" topLarge>
      <Narrow className="dv-screen dv-stack dv-gap-5">
        <div className="dv-stack dv-gap-3">
          <Heading level={1}>{t('trips.title')}</Heading>
          <RowBetween>
            <Text muted>{t('trips.signedInAs', { email: session.email })}</Text>
            <form method="post" action="/sign-out">
              <SubmitButton variant="secondary" size="sm" tap>
                {t('signout')}
              </SubmitButton>
            </form>
          </RowBetween>
        </div>
        {query.sent === '1' ? (
          <Notice tone="success" role="status">
            {t('trips.sent')}
          </Notice>
        ) : null}
        {downloadFor && !downloadOrder ? (
          <Notice tone="danger" role="alert">
            {t('trips.download.expired')}
          </Notice>
        ) : null}
        {requests.map((request) => {
          const entry = entries.find((e) => e.loaded.order.orderId === request.orderId);
          return entry ? <ActionNotice key={request.infoRequestId} request={request} loaded={entry.loaded} /> : null;
        })}
        {entries.length === 0 ? (
          <EmptyState title={t('trips.empty.title')} action={<LinkButton href="/#destinations" variant="primary">{t('trips.empty.cta')}</LinkButton>}>
            {t('trips.empty.body', { email: session.email })}
          </EmptyState>
        ) : (
          entries.map((e) =>
            e.loaded.order.paidAt ? (
              <OrderCard key={e.loaded.order.orderId} loaded={e.loaded} download={downloadOrder === e.loaded.order.publicNo ? downloadFor : undefined} />
            ) : (
              <DraftCard key={e.loaded.order.orderId} loaded={e.loaded} step={e.step} createdAt={e.summary.createdAt} />
            ),
          )
        )}
      </Narrow>
    </Main>
  );
}
