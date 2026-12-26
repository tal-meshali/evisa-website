import type { Metadata } from 'next';
import { languageAlternates } from '@/i18n/alternates';
import { POLICY } from '@evisa/core';
import { selectableProducts } from '@evisa/countries';
import { Card, Heading, Main, Stack, Text } from '@evisa/ui';
import { Fees } from '@/components/Fees';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { countryStates, listCountries, officialUrl } from '@/lib/data';
import { priceAdjustments } from '@/lib/adjustments';
import { fxRates } from '@/lib/fx';
import { activeServiceRule, marketingFees } from '@/lib/quotes';
import { PriceAdjustments } from '@/components/PriceAdjustments';
import { getMessages } from '@/messages/server';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { alternates: await languageAlternates('/pricing'), title: t('meta.pricing', { brand: POLICY.brand.name }) };
}

export default async function PricingPage() {
  const m = await getMessages();
  const { t, loc } = m;
  const states = await countryStates();
  const all = listCountries();
  const live = all.filter((c) => states[c.code] === 'live');
  const priced = await Promise.all(live.map((c) => (c.availability === 'offered' ? Promise.all(selectableProducts(c.products).map((p) => marketingFees(c, p.code, 1))) : Promise.resolve([]))));
  // What can change each country's price: government fee per visa and track, child bands, our modifiers.
  const fx = fxRates();
  const adjusted = await Promise.all(live.map(async (c) => (c.availability === 'offered' ? priceAdjustments(m, c, (await activeServiceRule(c.code).catch(() => null))?.rule ?? null, fx) : null)));
  const others = all.filter((c) => states[c.code] !== 'live');
  return (
    <Main id="main" gap={8}>
      <Stack gap={3}>
        <Heading level={1}>{t('pricing.title')}</Heading>
        <Text size="lead" measure>
          {t('pricing.lead')}
        </Text>
      </Stack>
      {live.length === 0 ? <Text>{t('pricing.empty')}</Text> : null}
      {live.map((c, ci) => {
        if (c.availability !== 'offered') return null;
        const official = officialUrl(c);
        const products = selectableProducts(c.products);
        const adjustments = adjusted[ci];
        return (
          <Stack key={c.code} as="section" gap={4} aria-labelledby={`price-${c.code}`} data-testid={`pricing-${c.code}`}>
            <Heading level={2} id={`price-${c.code}`}>
              {loc(c.content.name)}
            </Heading>
            <div className="dv-grid-auto">
              {products.map((p, pi) => {
                const fees = priced[ci]?.[pi] ?? null;
                return (
                  <Card key={p.code} as="section" gap={3} aria-label={loc(p.name)}>
                    <Heading level={3} look={4}>
                      {loc(p.name)}
                    </Heading>
                    {fees ? <Fees view={fees} /> : <Text muted>{t('fees.unavailable')}</Text>}
                  </Card>
                );
              })}
            </div>
            {adjustments ? <PriceAdjustments code={c.code} adjective={loc(c.content.adjective)} view={adjustments} placeholderNote={false} /> : null}
            <Text size="sm">
              <a href={`/visa/${c.content.slug}`}>{t('pricing.card.link', { country: loc(c.content.name) })}</a>
              {official ? (
                <>
                  {' · '}
                  <a href={official} rel="noopener noreferrer external">
                    {t('pricing.card.official', { adjective: loc(c.content.adjective) })}
                  </a>
                </>
              ) : null}
            </Text>
          </Stack>
        );
      })}
      <section className="dv-prose" aria-labelledby="rules-title">
        <Heading level={2} id="rules-title">
          {t('pricing.rules.title')}
        </Heading>
        <ul>
          <li>{t('pricing.rules.charge')}</li>
          <li>{t('pricing.rules.rate')}</li>
          <li>{t('pricing.rules.change', { pct: POLICY.refunds.absorbGovernmentFeeChangeUpToPct })}</li>
          <li>{t('pricing.rules.diy')}</li>
          <li>
            <Rich k="pricing.rules.refund" tags={LEGAL_LINKS} />
          </li>
        </ul>
        <p>
          <a href="/legal/pricing">{t('pricing.rules.title')}</a>
        </p>
      </section>
      {others.length > 0 ? (
        <Stack as="section" gap={3} aria-labelledby="soon-title">
          <Heading level={2} id="soon-title">
            {t('pricing.soon.title')}
          </Heading>
          <ul className="dv-list-bullets">
            {others.map((c) => (
              <li key={c.code}>
                <a href={`/visa/${c.content.slug}`}>{loc(c.content.name)}</a>
              </li>
            ))}
          </ul>
        </Stack>
      ) : null}
    </Main>
  );
}
