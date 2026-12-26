import type { Metadata } from 'next';
import { languageAlternates } from '@/i18n/alternates';
import { MAX_ORDER_TRAVELERS, POLICY } from '@evisa/core';
import { Avatar, Card, Heading, Icon, Label, Main, Select, Split, SplitAside, SplitMain, Stack, Text, Tiles } from '@evisa/ui';
import { DatePartsFields } from '@/components/DatePartsFields';
import { Fees } from '@/components/Fees';
import { Gallery, type GalleryCard } from '@/components/Gallery';
import { LEGAL_LINKS } from '@/components/Rich';
import { SubmitButton } from '@/components/SubmitButton';
import { countryStates, listCountries } from '@/lib/data';
import { fxRates } from '@/lib/fx';
import { marketingFees } from '@/lib/quotes';
import { getMessages } from '@/messages/server';

const brand = POLICY.brand.name;

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: await languageAlternates('/') };
}

export default async function HomePage() {
  const { loc, t, plural, formatDate, travelersCount } = await getMessages();
  const states = await countryStates();
  const all = listCountries();
  const live = all.filter((c) => states[c.code] === 'live');
  const rateDate = fxRates()[0]?.asOf;

  const cardFees = await Promise.all(all.map((c) => (c.availability === 'offered' && states[c.code] === 'live' ? marketingFees(c, c.products[0]!.code, 1) : null)));
  const cards: GalleryCard[] = all.map((c, i) => {
    const state = states[c.code]!;
    const name = loc(c.content.name);
    const fees = cardFees[i] ?? null;
    const product = c.availability === 'offered' ? c.products[0]! : null;
    return {
      code: c.code,
      search: `${name} ${loc(c.content.adjective)}`.toLowerCase(),
      href: `/visa/${c.content.slug}`,
      body: (
        <div className="dv-gallery__body">
          <div className="site-card-head">
            <h3 className="site-card-title">{name}</h3>
          </div>
          {product && fees && c.availability === 'offered' ? (
            <>
              <Text size="sm" muted>
                {(c.timing.illustrative ?? []).includes('typicalDecisionDays')
                  ? t('home.card.facts.short', { entries: t(`product.entries.${product.entries}`), stayDays: product.stayDays })
                  : t('home.card.facts', {
                      entries: t(`product.entries.${product.entries}`),
                      stayDays: product.stayDays,
                      decision: plural('time.workingDays', c.timing.typicalDecisionDays),
                    })}
              </Text>
              <Fees view={fees} size="sm" showTotal={false} compact />
            </>
          ) : (
            <Text size="sm" muted>
              {state === 'comingSoon' ? t('home.card.comingSoon') : t('home.card.notOpen')}
            </Text>
          )}
          <span className="site-card-cta">
            {t('home.card.cta')}
            <Icon name="arrowRight" size="sm" className="dv-icon--forward" />
          </span>
        </div>
      ),
    };
  });

  const example = live[0] && live[0].availability === 'offered' ? { config: live[0], fees: await marketingFees(live[0], live[0].products[0]!.code, 2) } : null;

  return (
    <Main id="main" gap={10}>
      <Split variant="hero">
        <SplitMain gap={4}>
          <Heading level={1} look="display">
            {t('home.hero.title')}
          </Heading>
          <Text size="lead" measure>
            {t('home.hero.lead')}
          </Text>
          <Text measure>{t('home.hero.private', { brand })}</Text>
        </SplitMain>
        <SplitAside aria-label={t('home.check.title')} id="check">
          <Card as="form" floating action="/check" method="get">
            <Heading level={2} look={3}>
              {t('home.check.title')}
            </Heading>
            <div className="dv-field">
              <Label htmlFor="check-destination">{t('home.check.destination')}</Label>
              <Select id="check-destination" name="destination" required defaultValue={live[0]?.content.slug ?? all[0]?.content.slug}>
                {all
                  .filter((c) => states[c.code] !== 'comingSoon')
                  .map((c) => (
                    <option key={c.code} value={c.content.slug}>
                      {loc(c.content.name)}
                    </option>
                  ))}
                {all
                  .filter((c) => states[c.code] === 'comingSoon')
                  .map((c) => (
                    <option key={c.code} value={c.content.slug}>
                      {t('home.check.destination.soon', { country: loc(c.content.name) })}
                    </option>
                  ))}
              </Select>
            </div>
            <div className="dv-field">
              <Label htmlFor="check-passport">{t('home.check.passport')}</Label>
              <Select id="check-passport" name="passport" defaultValue="ISR">
                <option value="ISR">{t('home.check.passport.isr')}</option>
                <option value="OTHER">{t('home.check.passport.other')}</option>
              </Select>
            </div>
            <div className="dv-field" role="group" aria-labelledby="check-arrival-label">
              <span className="dv-label" id="check-arrival-label">
                {t('home.check.arrival')}
              </span>
              <DatePartsFields id="check-arrival" name="arrive" />
            </div>
            <div className="dv-field">
              <Label htmlFor="check-travelers">{t('home.check.travelers')}</Label>
              <Select id="check-travelers" name="n" defaultValue="1">
                {Array.from({ length: MAX_ORDER_TRAVELERS }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </Select>
            </div>
            <SubmitButton block>{t('home.check.submit')}</SubmitButton>
          </Card>
        </SplitAside>
      </Split>

      <Stack as="section" gap={4} id="destinations" aria-labelledby="destinations-title">
        <Heading level={2} id="destinations-title">
          {t('home.dest.title')}
        </Heading>
        <Text muted>{t('home.dest.lead')}</Text>
        {live.length > 0 && rateDate ? (
          <Text size="sm" muted>
            {t('home.card.rate', { rateDate: formatDate(rateDate) })} {t('fees.vat')}
          </Text>
        ) : null}
        <Gallery cards={cards} />
      </Stack>

      <Stack as="section" gap={4} aria-labelledby="how-title">
        <Heading level={2} id="how-title">
          {t('home.how.title')}
        </Heading>
        <Tiles min="md">
          {(
            [
              ['home.how.1.title', 'home.how.1.body.noScan'],
              ['home.how.2.title', 'home.how.2.body'],
              ['home.how.3.title', 'home.how.3.body'],
            ] as const
          ).map(([title, body], i) => (
            <Stack key={title} gap={2}>
              <Avatar tone="brand">{i + 1}</Avatar>
              <Heading level={3}>{t(title)}</Heading>
              <Text muted>{t(body)}</Text>
            </Stack>
          ))}
        </Tiles>
      </Stack>

      <Split as="section" aria-labelledby="fees-title">
        <SplitMain gap={3} screen={false}>
          <Heading level={2} id="fees-title">
            {t('home.fees.title')}
          </Heading>
          <Text measure>{t('home.fees.body1')}</Text>
          <Text measure>{t('home.fees.body2')}</Text>
          <Text>
            <a href={LEGAL_LINKS.refunds}>{t('home.fees.refunds')}</a>
          </Text>
        </SplitMain>
        <SplitAside aria-label={t('home.fees.title')}>
          {example?.fees ? (
            <Card gap={3}>
              <Text size="sm" muted>
                {t('home.fees.example', { country: loc(example.config.content.name), product: loc(example.config.products[0]!.name), travelers: travelersCount(2) })}
              </Text>
              <Fees view={example.fees} />
            </Card>
          ) : (
            <Card>
              <Text muted>{t('home.fees.noLive')}</Text>
            </Card>
          )}
        </SplitAside>
      </Split>
    </Main>
  );
}
