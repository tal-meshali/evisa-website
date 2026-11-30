import type { Metadata } from 'next';
import { POLICY } from '@evisa/core';
import { Card, Heading, Main, Stack, Text } from '@evisa/ui';
import { Fees } from '@/components/Fees';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { countryStates, listCountries, officialUrl } from '@/lib/data';
import { marketingFees } from '@/lib/quotes';
import { t } from '@/messages';

export const metadata: Metadata = { title: t('meta.pricing', { brand: POLICY.brand.name }) };

export default async function PricingPage() {
  const states = await countryStates();
  const all = listCountries();
  const live = all.filter((c) => states[c.code] === 'live');
  const priced = await Promise.all(live.map((c) => (c.availability === 'offered' ? Promise.all(c.products.map((p) => marketingFees(c, p.code, 1))) : Promise.resolve([]))));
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
      <div className="dv-grid-auto">
        {live.map((c, ci) => {
          if (c.availability !== 'offered') return null;
          const official = officialUrl(c);
          return c.products.map((p) => {
            const fees = priced[ci]?.[c.products.indexOf(p)] ?? null;
            return (
              <Card key={`${c.code}-${p.code}`} as="section" gap={3}>
                <Heading level={2} look={3}>
                  {c.content.name.en}
                </Heading>
                <Text size="sm" muted>
                  {p.name.en}
                </Text>
                {fees ? <Fees view={fees} /> : <Text muted>{t('fees.unavailable')}</Text>}
                <Text size="sm">
                  <a href={`/visa/${c.content.slug}`}>{t('pricing.card.link', { country: c.content.name.en })}</a>
                </Text>
                {official ? (
                  <Text size="sm">
                    <a href={official} rel="noopener noreferrer external">
                      {t('pricing.card.official', { adjective: c.content.adjective.en })}
                    </a>
                  </Text>
                ) : null}
              </Card>
            );
          });
        })}
      </div>
      <Stack as="section" gap={3} className="dv-prose" aria-labelledby="rules-title">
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
      </Stack>
      {others.length > 0 ? (
        <Stack as="section" gap={3} aria-labelledby="soon-title">
          <Heading level={2} id="soon-title">
            {t('pricing.soon.title')}
          </Heading>
          <ul className="dv-list-bullets">
            {others.map((c) => (
              <li key={c.code}>
                <a href={`/visa/${c.content.slug}`}>{c.content.name.en}</a>
              </li>
            ))}
          </ul>
        </Stack>
      ) : null}
    </Main>
  );
}
