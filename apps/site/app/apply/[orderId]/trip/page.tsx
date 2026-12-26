import type { Metadata } from 'next';
import { POLICY } from '@evisa/core';
import { selectableProducts, standardProductOf } from '@evisa/countries';
import { Actions, Card, Heading, Stack, Text } from '@evisa/ui';
import { loadAnswersAction, saveAnswersAction, updateProductAction } from '@/actions/apply';
import { AccountBlock, ApplyShell, FinishFirstNotice, NoAccess, SummaryCard } from '@/components/ApplyShell';
import { ErrorSummary } from '@/components/ErrorSummary';
import { FlushForm, FlushSubmit } from '@/components/FlushForm';
import { FormRenderer } from '@/components/FormRenderer';
import { ProductSelect } from '@/components/ProductSelect';
import { DestinationField, ReadOnlyField } from '@/components/TripLead';
import { countryOptions } from '@/lib/countryNames';
import { fieldId, validateFields } from '@/lib/issues';
import { applyContext } from '@/lib/order';
import { tripSections } from '@/lib/tripForm';
import { getMessages } from '@/messages/server';
import { todayInIsrael } from '@/messages';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.apply', { step: t('apply.step.trip'), country: '', brand: POLICY.brand.name }) };
}
type Props = { params: Promise<{ orderId: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function TripPage({ params, searchParams }: Props) {
  const m = await getMessages();
  const { loc, t } = m;
  const { orderId } = await params;
  const query = await searchParams;
  const ctx = await applyContext(orderId, 'trip');
  if (!ctx) return <NoAccess />;
  const { order, config, product } = ctx;
  const { sections, fields, allFields, dateKeys } = tripSections(config, { includeEmail: false });
  const today = todayInIsrael();
  const showErrors = query.errors === '1';
  const errors = showErrors
    ? validateFields(m, allFields, fields, { today, answers: order.tripAnswers, tripAnswers: order.tripAnswers, arrivalDate: order.arrivalDate ?? undefined, exitDate: order.exitDate ?? undefined }, { supportEmail: POLICY.brand.supportEmail })
    : [];
  const dateField = (key: string) => fields.find((f) => f.key === key)?.type === 'date';
  const country = loc(config.content.name);
  // The select lists standard-track products; an urgent order shows its standard product there (urgent is on Review).
  const choices = selectableProducts(config.products);
  const chosen = standardProductOf(config.products, product.code) ?? product;

  return (
    <ApplyShell
      step="trip"
      orderId={order.orderId}
      done={ctx.steps}
      asideLabel={t('apply.summary.label')}
      notice={<FinishFirstNotice show={query.notice === 'finish-first'} />}
      aside={
        <>
          <SummaryCard summary={{ country, product: loc(product.name), entries: product.entries, arrivalDate: order.arrivalDate, travelers: order.applications.length, fees: ctx.fees }} />
          <AccountBlock orderId={order.orderId} email={ctx.session.email} />
        </>
      }
    >
      <Stack gap={2}>
        <Heading level={1}>{t('trip.title')}</Heading>
        <Text measure>{t('trip.lead')}</Text>
      </Stack>
      <ErrorSummary
        items={errors.map((e) => ({ targetId: dateField(e.key) ? `${fieldId('trip', e.key)}-day` : fieldId('trip', e.key), label: e.label, message: e.message }))}
        plainItems={showErrors && errors.length === 0 && ctx.completeness.trip.applyWindow === 'too_late' ? [t('review.late.title', { arrival: order.arrivalDate ?? '' })] : undefined}
      />
      <Card>
        <FormRenderer
          scope="trip"
          sections={sections}
          allFields={allFields}
          initialAnswers={order.tripAnswers}
          initialVersion={order.tripAnswersVersion}
          today={today}
          countryOptions={countryOptions(m.locale)}
          headingLevel={2}
          showAllErrors={showErrors}
          save={saveAnswersAction.bind(null, order.orderId, null)}
          reload={loadAnswersAction.bind(null, order.orderId, null)}
          trip={{ dateKeys, timing: config.timing, stayDays: product.stayDays }}
          supportEmail={POLICY.brand.supportEmail}
          lead={
            <>
              <ReadOnlyField label={t('trip.email.label')} note={t('trip.email.fixed')} wide>
                {order.email}
              </ReadOnlyField>
              <DestinationField country={country} />
              {choices.length > 1 ? (
                <div className="dv-field">
                  <label className="dv-label" htmlFor="trip-product">
                    {t('trip.product')}
                  </label>
                  <ProductSelect id="trip-product" value={chosen.code} options={choices.map((p) => ({ code: p.code, label: loc(p.name) }))} update={updateProductAction.bind(null, order.orderId)} />
                </div>
              ) : (
                <ReadOnlyField label={t('trip.product')}>{loc(product.name)}</ReadOnlyField>
              )}
            </>
          }
        />
      </Card>
      <FlushForm action={`/apply/${order.orderId}/trip/continue`}>
        <Actions stack>
          <span />
          <FlushSubmit>{t('apply.continue')}</FlushSubmit>
        </Actions>
      </FlushForm>
    </ApplyShell>
  );
}
