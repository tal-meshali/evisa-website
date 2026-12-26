import type { Metadata } from 'next';
import { languageAlternates } from '@/i18n/alternates';
import { POLICY } from '@evisa/core';
import { Heading, Main, Narrow } from '@evisa/ui';
import { LEGAL_LINKS, Rich } from '@/components/Rich';
import { getMessages } from '@/messages/server';
import { useMessages } from '#use-messages';

const { brand, workWeek } = POLICY;
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getMessages();
  return { alternates: await languageAlternates('/help'), title: t('meta.help', { brand: brand.name }) };
}

export default function HelpPage() {
  const { t, workDays } = useMessages();
  const mail = (text: string) => {
    const [before, after] = text.split(brand.supportEmail);
    return after === undefined ? text : (
      <>
        {before}
        <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>
        {after}
      </>
    );
  };
  return (
    <Main id="main">
      <Narrow className="dv-prose">
        <Heading level={1}>{t('help.title')}</Heading>
        <Heading level={2}>{t('help.contact.title')}</Heading>
        <p>{mail(t('help.contact.body', { supportEmail: brand.supportEmail, start: String(workWeek.startHour).padStart(2, '0'), end: workWeek.cutoffHour, days: workDays(workWeek.days) }))}</p>
        <Heading level={2}>{t('help.private.title')}</Heading>
        <p>{t('help.private.body', { brand: brand.name })}</p>
        <Heading level={2}>{t('help.q.title')}</Heading>
        <Heading level={3}>{t('help.q.resume.q')}</Heading>
        <p>{t('help.q.resume.a')}</p>
        <Heading level={3}>{t('help.q.code.q')}</Heading>
        <p>{t('help.q.code.a')}</p>
        <Heading level={3}>{t('help.q.mistake.q')}</Heading>
        <p>{t('help.q.mistake.a')}</p>
        <Heading level={3}>{t('help.q.refund.q')}</Heading>
        <p>
          <Rich k="help.q.refund.a" tags={LEGAL_LINKS} />
        </p>
        <Heading level={2}>{t('help.data.title')}</Heading>
        <p>
          <Rich k="help.data.body" params={{ supportEmail: brand.supportEmail }} tags={LEGAL_LINKS} />
        </p>
      </Narrow>
    </Main>
  );
}
