import { Heading, Stack, Text } from '@evisa/ui';
import type { AdjustmentRow, PriceAdjustmentsView } from '@/lib/adjustments';
import { useMessages } from '#use-messages';

function FeeTable({ id, caption, rows, kind }: { id: string; caption: string; rows: AdjustmentRow[]; kind: 'government_fee' | 'service_fee' }) {
  const { t } = useMessages();
  return (
    <table className="site-price-table" data-fee-table={kind}>
      <caption id={id}>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{t('adjust.col.what')}</th>
          <th scope="col">{t('adjust.col.amount')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} data-adjust={r.key}>
            <th scope="row">
              {r.label}
              {r.stated ? <span className="dv-fees__sub" data-testid="gov-stated">{r.stated}</span> : null}
            </th>
            <td>
              <span className="dv-fees__amount">{r.value}</span>
              {r.ils ? <span className="dv-fees__sub">{t('adjust.about', { amount: r.ils })}</span> : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * "What can change the price" for one country (pricing and country pages): the government fee per visa and
 * track with any government child bands, then our service fee with its modifiers in plain words. Two
 * separate tables (ground rule 2). The sample-fee note shows while the fee or the brand is a placeholder.
 */
export function PriceAdjustments({ code, adjective, view, headingLevel = 3, placeholderNote = true }: {
  code: string; adjective: string; view: PriceAdjustmentsView; headingLevel?: 2 | 3;
  /** False where a fee block right above already shows the sample-fee note. */
  placeholderNote?: boolean;
}) {
  const { t } = useMessages();
  const base = `adjust-${code.toLowerCase()}`;
  return (
    <Stack as="section" gap={3} aria-labelledby={`${base}-title`} data-testid={`adjustments-${code}`}>
      <Heading level={headingLevel} look={4} id={`${base}-title`}>
        {t('adjust.title')}
      </Heading>
      <FeeTable id={`${base}-gov`} caption={t('adjust.gov.caption', { adjective })} rows={view.government} kind="government_fee" />
      {view.service.length ? <FeeTable id={`${base}-service`} caption={t('adjust.service.caption')} rows={view.service} kind="service_fee" /> : null}
      {view.urgentTrack ? (
        <Text size="sm" muted>
          {t('adjust.urgent.note')}
        </Text>
      ) : null}
      {view.stated ? (
        <Text size="sm" muted>
          {t('adjust.stated.note', { adjective })}
        </Text>
      ) : null}
      {view.government.some((r) => r.key.includes(':under')) ? (
        <Text size="sm" muted>
          {t('adjust.age.note')}
        </Text>
      ) : null}
      {placeholderNote && view.placeholder ? (
        <Text size="xs" muted>
          {t('fees.placeholder')}
        </Text>
      ) : null}
    </Stack>
  );
}
