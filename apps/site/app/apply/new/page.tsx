import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { POLICY, isIsoDate, orderTravelerCount } from '@evisa/core';
import { selectableProducts } from '@evisa/countries';
import { Heading, Notice, Stack, Text } from '@evisa/ui';
import { ApplyShell, SummaryCard } from '@/components/ApplyShell';
import { NewTripForm } from '@/components/NewTripForm';
import { ProductSelect } from '@/components/ProductSelect';
import { SaveStatus } from '@/components/SaveStatus';
import { DestinationField, EmailHint, ReadOnlyField } from '@/components/TripLead';
import { countryOptions } from '@/lib/countryNames';
import { countryStates, offeredCountry } from '@/lib/data';
import { marketingFees } from '@/lib/quotes';
import { currentSession } from '@/lib/session';
import { tripSections } from '@/lib/tripForm';
import { getMessages } from '@/messages/server';
import { todayInIsrael } from '@/messages';
import { startApplication } from '@/actions/start';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { robots: { index: false, follow: false }, title: t('meta.apply', { step: t('apply.step.trip'), country: '', brand: POLICY.brand.name }) };
}

export default async function NewApplicationPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const m = await getMessages();
  const { loc, t } = m;
  const query = await searchParams;
  const code = (query.country ?? '').toUpperCase();
  const config = offeredCountry(code);
  if (!config) redirect('/#destinations');
  if ((await countryStates())[code] !== 'live') redirect(`/visa/${config.content.slug}?start=unavailable`);
  const session = await currentSession();
  // The traveler picks a standard-track product; the government's urgent track is a choice on Review.
  const choices = selectableProducts(config.products);
  const product = choices.find((p) => p.code === query.product) ?? choices[0]!;
  const n = Number(query.n);
  const travelers = orderTravelerCount(n);
  const arrive = query.arrive && isIsoDate(query.arrive) ? query.arrive : null;
  const { sections, allFields, dateKeys } = tripSections(config, { includeEmail: !session });
  const country = loc(config.content.name);
  const fees = await marketingFees(config, product.code, travelers, arrive);
  // The email hint carries the privacy link (review S10); it replaces the config's own hint on this step.
  const withHint = sections.map((s) => ({ ...s, fields: s.fields.map((f) => (f.key === 'email' ? { ...f, label: { en: t('trip.email.label') } } : f)) }));

  return (
    <ApplyShell
      step="trip"
      orderId={null}
      asideLabel={t('apply.summary.label')}
      aside={
        <>
          <SummaryCard summary={{ country, product: loc(product.name), entries: product.entries, arrivalDate: arrive, travelers, fees }} />
          <SaveStatus notYet />
        </>
      }
    >
      <Stack gap={2}>
        <Heading level={1}>{t('trip.title')}</Heading>
        <Text measure>{t('trip.lead')}</Text>
      </Stack>
      {query.e === 'start' ? (
        <Notice tone="danger" role="alert">
          {t('trip.start.failed', { country })}
        </Notice>
      ) : null}
      <NewTripForm
        action={startApplication}
        initial={{ attempt: 0, values: arrive ? { [dateKeys.arrival]: arrive } : {}, errors: {}, formError: null }}
        hidden={{ country: config.code, n: String(travelers) }}
        lead={
          <>
            {session ? (
              <ReadOnlyField label={t('trip.email.label')} note={t('trip.email.signedIn')} wide>
                {session.email}
              </ReadOnlyField>
            ) : null}
            <DestinationField country={country} />
            {choices.length > 1 ? (
              <div className="dv-field">
                <label className="dv-label" htmlFor="trip-product">
                  {t('trip.product')}
                </label>
                <ProductSelect id="trip-product" value={product.code} options={choices.map((p) => ({ code: p.code, label: loc(p.name) }))} />
              </div>
            ) : (
              <>
                <input type="hidden" name="product" value={product.code} />
                <ReadOnlyField label={t('trip.product')}>{loc(product.name)}</ReadOnlyField>
              </>
            )}
          </>
        }
        renderer={{
          scope: 'trip',
          sections: withHint,
          allFields,
          today: todayInIsrael(),
          countryOptions: countryOptions(m.locale),
          headingLevel: 2,
          trip: { dateKeys, timing: config.timing, stayDays: product.stayDays },
          supportEmail: POLICY.brand.supportEmail,
          richHints: { email: <EmailHint /> },
        }}
      />
    </ApplyShell>
  );
}
