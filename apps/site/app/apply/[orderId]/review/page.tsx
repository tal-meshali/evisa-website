import type { Metadata } from 'next';
import { POLICY, effectiveAnswers, isFieldActive } from '@evisa/core';
import { publicProjection } from '@evisa/countries';
import { attempt, getDetailsConfirmation, getOrderPricingChoices } from '@evisa/db';
import type { PublicField } from '@evisa/countries/public';
import { Actions, Card, Data, DefinitionList, Heading, LinkButton, Notice, RowBetween, Stack, Text, type DefinitionItem } from '@evisa/ui';
import { AccountBlock, ApplyShell, FinishFirstNotice, NoAccess, SummaryCard } from '@/components/ApplyShell';
import { AcceptTerms } from '@/components/AcceptTerms';
import { Fees } from '@/components/Fees';
import { OccupationRow } from '@/components/OccupationRow';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { SubmitButton } from '@/components/SubmitButton';
import { UrgentChoice } from '@/components/UrgentChoice';
import { governmentTimeStatement } from '@/lib/governmentTime';
import { displayValue } from '@/lib/display';
import { gateway } from '@/lib/gateway';
import { activeServiceRule } from '@/lib/quotes';
import { db, officialUrl } from '@/lib/data';
import { applyContext, orderDocuments } from '@/lib/order';
import { requirement } from '@/lib/requirements';
import { groupFields, RESERVED_KEYS } from '@/lib/sections';
import { tripSections } from '@/lib/tripForm';
import { getMessages } from '@/messages/server';
import { todayInIsrael } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.apply', { step: t('apply.step.review'), country: '', brand: POLICY.brand.name }) };
}
type Props = { params: Promise<{ orderId: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function ReviewPage({ params, searchParams }: Props) {
  const m = await getMessages();
  const { loc, formatMoney, t, formatDateRange, travelerName, formatList, formatDate } = m;
  const { orderId } = await params;
  const query = await searchParams;
  const ctx = await applyContext(orderId, 'review');
  if (!ctx) return <NoAccess />;
  const { order, config, product, fees } = ctx;
  const base = `/apply/${order.orderId}`;
  const country = loc(config.content.name);
  const adjective = loc(config.content.adjective);
  const supportEmail = POLICY.brand.supportEmail;
  const pub = publicProjection(config);
  const documents = (await orderDocuments(ctx.actor, order.orderId)) ?? [];
  const today = todayInIsrael();
  const window = order.arrivalDate ? requirement(config, { productCode: product.code, passport: order.nationality, arrival: order.arrivalDate, today }) : null;
  const gw = gateway();
  const describe = gw?.describe();
  const total = fees ? formatMoney(fees.total.amountMinor, 'ILS') : '';
  const early = window?.kind === 'too_early' ? window : null;
  const late = window?.kind === 'too_late' ? window : null;
  const notServed = window?.kind === 'not_served';
  const official = officialUrl(config);
  const officialTags: Record<string, string> = official ? { official } : {};
  const canPay = !!fees && !!gw && ctx.countryLive && window?.kind === 'needed';
  // Government urgent track (Tal): offered only where the government has one for this visa.
  const choices = await attempt(() => getOrderPricingChoices(db(), ctx.actor, { orderId: order.orderId }));
  const track = choices.ok && choices.value.urgentOffered ? choices.value : null;
  const surcharge = track?.surcharge?.kind === 'urgent' ? track.surcharge : null;
  const per = (await activeServiceRule(config.code))?.rule.per ?? 'traveler';
  const details = await getDetailsConfirmation(db(), ctx.actor, { orderId: order.orderId });

  const rows = (fields: readonly PublicField[], answers: Record<string, unknown>, tripAnswers: Record<string, unknown>): DefinitionItem[] =>
    fields
      .filter((f) => !RESERVED_KEYS.has(f.key) && isFieldActive(f as never, { answers: answers as never, tripAnswers: tripAnswers as never }))
      .map((f) => ({ field: f, text: displayValue(m, f, answers[f.key] as never) }))
      .filter((r) => r.text !== '')
      // <bdi>: an address or a phone number keeps its own order on the Hebrew page.
      // Codes (passport number) read as data; a value with spaces (an address) stays wrappable text, because
      // dv-data never wraps and pushed long addresses out of the card at 390.
      .map((r) => ({ key: r.field.key, label: loc(r.field.label), value: <bdi>{r.text}</bdi>, data: r.field.sensitive && r.field.type !== 'date' && r.field.type !== 'select' && r.field.type !== 'country' && r.field.type !== 'boolean' && !/\s/.test(r.text) }));
  const trip = tripSections(config, { includeEmail: false });
  const tripRows: DefinitionItem[] = [
    { key: 'visa', label: t('review.visa'), value: loc(product.name) },
    ...(order.arrivalDate && order.exitDate ? [{ key: 'dates', label: t('review.dates'), value: formatDateRange(order.arrivalDate, order.exitDate) }] : []),
    ...rows(trip.fields.filter((f) => f.key !== trip.dateKeys.arrival && f.key !== trip.dateKeys.exit), order.tripAnswers, order.tripAnswers),
    { key: 'email', label: t('review.email'), value: order.email },
  ];
  const travelerFields = groupFields(pub.fields.filter((f) => f.level === 'traveler')).flatMap((s) => s.fields);
  /** Occupation is filled in from the age, not asked; shown here so that it can be corrected. */
  const occupationRow = (a: (typeof order.applications)[number], name: string): DefinitionItem[] => {
    if (!config.fields.some((f) => f.derived?.kind === 'occupationByAge')) return [];
    const value = effectiveAnswers(config.fields, 'traveler', a.answers, { arrivalDate: order.arrivalDate })['occupation'];
    return typeof value === 'string' && value ? [{ key: 'occupation', label: t('review.occupation'), value: <OccupationRow orderId={order.orderId} applicationId={a.applicationId} traveler={name} value={value} /> }] : [];
  };
  const summary = { country, product: loc(product.name), entries: product.entries, arrivalDate: order.arrivalDate, travelers: order.applications.length, fees };

  return (
    <ApplyShell
      step="review"
      orderId={order.orderId}
      done={ctx.steps}
      asideLabel={t('apply.summary.label')}
      notice={
        <>
          <FinishFirstNotice show={query.notice === 'finish-first'} />
          {query.payment === 'back' ? (
            <Notice tone="info" role="status" tabIndex={-1} autoFocus>
              {t('review.pay.back', { supportEmail })}
            </Notice>
          ) : null}
          {query.e === 'total' && fees ? (
            <Notice tone="warning" role="alert">
              {t('review.total.changed', { total })}
            </Notice>
          ) : null}
          {query.e === 'decl' ? (
            <Notice tone="danger" role="alert">
              {t('review.decl.changed')}
            </Notice>
          ) : null}
          {query.e === 'details-changed' ? (
            <Notice tone="warning" role="alert">
              {t('review.details.changed')}
            </Notice>
          ) : null}
          {query.occupation === 'failed' ? (
            <Notice tone="danger" role="alert">
              {t('review.occupation.failed')}
            </Notice>
          ) : null}
          {query.e === 'gateway' ? (
            <Notice tone="danger" role="alert">
              {t('review.pay.unavailable')}
            </Notice>
          ) : null}
        </>
      }
      aside={
        <>
          <div className="dv-only-wide">
            <SummaryCard summary={summary} />
          </div>
          <AccountBlock orderId={order.orderId} email={ctx.session.email} />
        </>
      }
    >
      <Stack gap={2}>
        <Heading level={1}>{t('review.title')}</Heading>
        <Text measure>{t('review.lead', { adjective })}</Text>
      </Stack>

      <Card as="section" aria-labelledby="review-trip">
        <RowBetween>
          <Heading level={2} look={3} id="review-trip">
            {t('review.trip.title')}
          </Heading>
          <a href={`${base}/trip`} aria-label={t('review.edit.aria', { section: t('review.trip.title') })}>
            {t('review.edit')}
          </a>
        </RowBetween>
        <DefinitionList items={tripRows} />
      </Card>

      {order.applications.map((a) => {
        const name = travelerName(a.answers, a.position);
        const docs = config.documents.filter((d) => documents.some((x) => x.applicationId === a.applicationId && x.kind === d.kind)).map((d) => loc(d.label));
        return (
          <Card as="section" key={a.applicationId} aria-labelledby={`review-${a.applicationId}`}>
            <RowBetween>
              <Heading level={2} look={3} id={`review-${a.applicationId}`}>
                {name}
              </Heading>
              <a href={`${base}/travelers?t=${a.applicationId}`} aria-label={t('review.edit.aria', { section: name })}>
                {t('review.edit')}
              </a>
            </RowBetween>
            <DefinitionList items={[...rows(travelerFields, a.answers, order.tripAnswers), ...occupationRow(a, name), ...(docs.length > 0 ? [{ key: 'documents', label: t('review.documents'), value: formatList(docs) }] : [])]} />
          </Card>
        );
      })}

      {track && !late && !notServed ? (
        <UrgentChoice
          orderId={order.orderId} urgent={track.urgent} adjective={adjective} surcharge={surcharge} per={per}
          status={query.urgent === 'saved' || query.urgent === 'failed' ? query.urgent : undefined}
          standardStated={governmentTimeStatement(m, adjective, config.products.find((p) => p.code === track.standardProductCode)?.governmentProcessing, 'standard')}
          urgentStated={track.urgentProductCode ? governmentTimeStatement(m, adjective, config.products.find((p) => p.code === track.urgentProductCode)?.governmentProcessing, 'urgent') : null}
        />
      ) : null}

      {late ? (
        <Notice tone="danger" role="alert" title={t('review.late.title', { arrival: order.arrivalDate ? formatDate(order.arrivalDate) : '' })}>
          <Rich k="review.late.body" params={{ applyBy: formatDate(late.applyBy), adjective }} tags={officialTags} />
        </Notice>
      ) : notServed ? (
        <Notice tone="danger" role="alert" title={t('check.notServed.title')}>
          <Rich k="check.notServed.body" params={{ adjective }} tags={officialTags} />
        </Notice>
      ) : early ? (
        <Notice tone="info" title={t('review.early.title', { opensOn: formatDate(early.opensOn) })}>
          {t('review.early.body', { adjective, opensOn: formatDate(early.opensOn) })}
        </Notice>
      ) : !ctx.countryLive ? (
        <Notice tone="warning">{t('review.paused', { country, supportEmail })}</Notice>
      ) : !fees ? (
        <Notice tone="danger">{t('fees.unavailable')}</Notice>
      ) : !gw ? (
        <Notice tone="danger">{t('review.pay.unavailable')}</Notice>
      ) : null}

      {canPay && fees ? (
        <form method="post" action={`${base}/pay`} className="dv-stack dv-gap-6">
          {/* dv-only-narrow sets `display: revert`, so the stack lives on an inner element. */}
          <div className="dv-only-narrow">
            <section className="dv-stack" aria-labelledby="review-fees">
              <Heading level={2} id="review-fees">
                {t('review.fees.title')}
              </Heading>
              <SummaryCard summary={summary} />
            </section>
          </div>
          <section className="dv-stack" aria-labelledby="review-pay">
            <Heading level={2} id="review-pay">
              {t('review.pay.title')}
            </Heading>
            <Notice tone="info" title={t('review.pay.notice.title')}>
              {t('review.pay.notice.body', { provider: describe?.live ? describe.displayName : t('review.pay.provider.generic') })}
            </Notice>
            {describe && !describe.live ? <Notice tone="warning">{t('review.pay.testMode')}</Notice> : null}
            <Text size="sm">
              <Rich k="review.refund" tags={LEGAL_LINKS} />
            </Text>
            <AcceptTerms declarations={config.declarations} revision={details.revision} problem={query.e === 'terms-missing' ? 'missing' : query.e === 'details-changed' ? 'changed' : null} />
            <input type="hidden" name="lang" value={m.locale} />
            <input type="hidden" name="shownTotalMinor" value={fees.total.amountMinor} />
            <Actions stack>
              <LinkButton href={`${base}/documents`} variant="secondary">
                {t('apply.back')}
              </LinkButton>
              <SubmitButton pendingLabel={t('review.pay.button.pending')}>{t('review.pay.button', { total })}</SubmitButton>
            </Actions>
            <Text size="sm" muted>
              {t('review.pay.below', { total })}
            </Text>
          </section>
        </form>
      ) : (
        <Actions stack>
          <LinkButton href={`${base}/documents`} variant="secondary">
            {t('apply.back')}
          </LinkButton>
          <span />
        </Actions>
      )}
      <Text size="sm" muted>
        {t('apply.orderNo')} <Data>{order.publicNo}</Data>
      </Text>
    </ApplyShell>
  );
}
