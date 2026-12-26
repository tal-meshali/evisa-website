import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { POLICY } from '@evisa/core';
import { selectableProducts } from '@evisa/countries';
import { Card, DefinitionList, Faq, Heading, LinkButton, Main, Notice, Stack, Text } from '@evisa/ui';
import { Fees } from '@/components/Fees';
import { RequirementNotice, StartControls } from '@/components/RequirementNotice';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { countryStates, getCountryBySlug, indexable, officialUrl, publicProjection } from '@/lib/data';
import { absoluteUrl } from '@/lib/env';
import { priceAdjustments } from '@/lib/adjustments';
import { fxRates } from '@/lib/fx';
import { activeServiceRule, marketingFees } from '@/lib/quotes';
import { PriceAdjustments } from '@/components/PriceAdjustments';
import { productTimeStatement } from '@/lib/governmentTime';
import { asksHomeAddress } from '@/lib/sections';
import { knownText } from '@/lib/knownText';
import { languageAlternates } from '@/i18n/alternates';
import { getMessages } from '@/messages/server';
import { messagesFor, todayInIsrael, type Messages } from '@/messages';

const brand = POLICY.brand.name;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { loc, t } = await getMessages();
  const config = getCountryBySlug((await params).slug);
  if (!config) return {};
  const country = loc(config.content.name);
  const canonical = `/visa/${config.content.slug}`;
  if (config.availability !== 'offered') return { title: t('meta.country.soon', { country, brand }), alternates: await languageAlternates(canonical) };
  const state = (await countryStates())[config.code];
  const product = loc(config.products[0]!.name);
  return {
    title: t('meta.country', { country, product, brand }),
    description: t('meta.country.description', { country, product }),
    alternates: await languageAlternates(canonical),
    // A Draft or unverified country is never indexed.
    robots: indexable(config, state) ? undefined : { index: false, follow: false },
  };
}

function days({ plural }: Messages, n: number): string {
  return n % 30 === 0 && n >= 60 ? plural('time.months', n / 30) : plural('time.days', n);
}

export default async function CountryPage({ params, searchParams }: Props) {
  const m = await getMessages();
  const { loc, t, plain, plural } = m;
  const config = getCountryBySlug((await params).slug);
  if (!config) notFound();
  const query = await searchParams;
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const country = loc(config.content.name);
  const adjective = loc(config.content.adjective);
  const official = officialUrl(config);
  const pub = publicProjection(config);
  // The site writes its own answers to these three (with links); a config that repeats one is not shown twice.
  const siteQuestions = new Set((['faq.official.q', 'faq.refusal.q', 'faq.data.q'] as const).map((key) => messagesFor('en').t(key)));
  const faqs = config.content.faqs.filter((f) => !siteQuestions.has(f.q.en));
  const crumb = (
    <nav aria-label={t('country.breadcrumb.label')} className="site-crumb">
      <a href="/#destinations">{t('country.breadcrumb.root')}</a> / {country}
    </nav>
  );
  const jsonLd = (product?: string) => {
    const officialAnswer = plain(config.availability === 'offered' ? 'faq.official.a' : 'faq.official.a.soon', { brand, adjective, country, product: product ?? '' });
    const data = [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [{ q: t('faq.official.q'), a: officialAnswer }, ...faqs.map((f) => ({ q: loc(f.q), a: loc(f.a) }))].map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('country.breadcrumb.root'), item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: country, item: absoluteUrl(`/visa/${config.content.slug}`) },
        ],
      },
    ];
    return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
  };

  if (config.availability !== 'offered') {
    return (
      <Main id="main" gap={8}>
        <div className="dv-narrow dv-narrow--lg">{crumb}</div>
        <Stack gap={6} className="dv-screen dv-narrow dv-narrow--lg">
          <Stack gap={3}>
            <Heading level={1}>{t('country.soon.title', { country })}</Heading>
            <Text size="lead" measure>
              {loc(config.content.summary)}
            </Text>
          </Stack>
          <Notice tone="info" title={t('country.soon.notice.title', { country })}>
            {t('country.soon.notice.body', { adjective })}
          </Notice>
          {official ? (
            <div>
              <LinkButton href={official} variant="secondary" rel="noopener noreferrer external">
                {t('country.soon.official', { adjective })}
              </LinkButton>
            </div>
          ) : null}
          <Stack as="section" gap={3} aria-labelledby="faq-title">
            <Heading level={2} id="faq-title">
              {t('country.faq.title')}
            </Heading>
            <Faq question={t('faq.official.q')} open>
              {official ? <Rich k="faq.official.a.soon" params={{ brand, adjective, country }} tags={{ official }} /> : plain('faq.official.a.soon', { brand, adjective, country })}
            </Faq>
            {faqs.map((f) => (
              <Faq key={loc(f.q)} question={loc(f.q)}>
                {loc(f.a)}
              </Faq>
            ))}
          </Stack>
          <Text>
            <a href="/#destinations">{t('country.soon.back')}</a>
          </Text>
        </Stack>
        {jsonLd()}
      </Main>
    );
  }

  const state = (await countryStates())[config.code];
  const live = state === 'live';
  const requestedProduct = typeof query.product === 'string' ? query.product : undefined;
  const choices = selectableProducts(config.products);
  const product = choices.find((p) => p.code === requestedProduct) ?? choices[0]!;
  const fees = await marketingFees(config, product.code, 1);
  const adjustments = priceAdjustments(m, config, (await activeServiceRule(config.code).catch(() => null))?.rule ?? null, fxRates());
  const timing = config.timing;
  const illustrative = new Set<string>(timing.illustrative ?? []);
  const today = todayInIsrael();
  const projection = { timing: pub.availability === 'offered' ? pub.timing : timing, products: config.products, content: pub.content };
  const photo = config.documents.find((d) => d.kind === 'photo');
  const passportPage = config.documents.find((d) => d.kind === 'passportPage');

  const facts = [
    { label: t('country.facts.entries'), value: t(`product.entries.${product.entries}`) },
    { label: t('country.facts.validity'), value: t('country.facts.validity.value', { days: product.validityDays }) },
    { label: t('country.facts.stay'), value: t('country.facts.stay.value', { days: product.stayDays }) },
    // An unconfirmed (illustrative) decision time is not stated as a fact.
    ...(illustrative.has('typicalDecisionDays') ? [] : [{ label: t('country.facts.decision'), value: t('country.facts.decision.value', { workingDays: plural('time.workingDays', timing.typicalDecisionDays) }) }]),
  ];
  // The government's stated processing time (its statement, never our promise; Tal 2026-12-01).
  const stated = productTimeStatement(m, adjective, config.products, product.code);
  const needs: string[] = [];
  if (timing.passportValidDays > 0 && !illustrative.has('passportValidDays')) {
    needs.push(t(timing.passportValidFrom === 'arrival' ? 'country.need.passport.arrival' : 'country.need.passport.exit', { period: days(m, timing.passportValidDays), country }));
  }
  if (photo) needs.push(photo.photo?.background ? t('country.need.photo', { background: knownText(m, photo.photo.background) }) : t('country.need.photo.plain'));
  if (passportPage) needs.push(t(passportPage.sentToGovernment ? 'country.need.passportPage.gov' : 'country.need.passportPage.checkOnly'));
  needs.push(t(asksHomeAddress(config.fields) ? 'country.need.answers' : 'country.need.answers.noAddress'));

  return (
    <Main id="main" gap={8}>
      {crumb}
      <div className="dv-country">
        <Stack gap={6} className="dv-screen">
          <Suspense fallback={null}>
            <RequirementNotice country={projection} today={today} officialUrl={official} />
          </Suspense>
          {query.start === 'unavailable' ? (
            <Notice tone="warning" role="status">
              {t('country.start.unavailable', { country })}
            </Notice>
          ) : null}
          <Stack gap={3}>
            <Heading level={1}>{t('country.title', { country, product: loc(product.name).replace(/ · /g, '\u00a0· ') })}</Heading>
            <Text size="lead" measure>
              {loc(config.content.summary)}
            </Text>
            <Text measure>{t('country.private', { brand, adjective })}</Text>
          </Stack>
          <DefinitionList variant="facts" items={facts} />
          {stated ? (
            <Text size="sm" muted measure data-testid="gov-time">
              {stated}
            </Text>
          ) : null}
        </Stack>

        <Stack as="aside" gap={4} className="dv-sticky" aria-label={t('fees.title.one')}>
          <Card gap={4}>
            <Heading level={2} look={3}>
              {t('fees.title.one')}
            </Heading>
            {fees ? <Fees view={fees} /> : <Text muted>{t('fees.unavailable')}</Text>}
            {live ? (
              <Suspense fallback={null}>
                <StartControls country={projection} today={today} code={config.code} canStart={fees !== null} />
              </Suspense>
            ) : (
              <Notice tone="neutral" title={t('country.draft.title')}>
                <Rich k="country.draft.body" params={{ country, adjective }} tags={official ? { official } : {}} />
              </Notice>
            )}
          </Card>
          {live && official ? (
            <Notice tone="neutral" icon="external">
              <Rich k="country.official.notice" params={{ adjective }} tags={{ official }} />
            </Notice>
          ) : null}
        </Stack>

        <Stack gap={8}>
          <Stack as="section" gap={3} aria-labelledby="who-title">
            <Heading level={2} id="who-title">
              {t('country.who.title')}
            </Heading>
            <Text muted measure>
              <Rich k="country.who.body" params={{ country, product: loc(product.name) }} tags={{ change: '/#check' }} />
            </Text>
          </Stack>
          <Stack as="section" gap={3} aria-labelledby="need-title">
            <Heading level={2} id="need-title">
              {t('country.need.title')}
            </Heading>
            <ul className="dv-list-bullets">
              {needs.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Stack>
          {adjustments ? <PriceAdjustments code={config.code} adjective={adjective} view={adjustments} headingLevel={2} /> : null}
          <Stack as="section" gap={3} aria-labelledby="faq-title">
            <Heading level={2} id="faq-title">
              {t('country.faq.title')}
            </Heading>
            <Faq question={t('faq.official.q')} open>
              <Rich k="faq.official.a" params={{ brand, adjective, product: loc(product.name) }} tags={official ? { official } : {}} />
            </Faq>
            {faqs.map((f) => (
              <Faq key={loc(f.q)} question={loc(f.q)}>
                {loc(f.a)}
              </Faq>
            ))}
            <Faq question={t('faq.refusal.q')}>
              <Rich k="faq.refusal.a" tags={LEGAL_LINKS} />
            </Faq>
            <Faq question={t('faq.data.q')}>{t('faq.data.a', { days: POLICY.retention.afterTripEndDays, supportEmail: POLICY.brand.supportEmail })}</Faq>
          </Stack>
        </Stack>
      </div>
      {jsonLd(loc(product.name))}
    </Main>
  );
}
