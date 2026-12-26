import { POLICY } from '@evisa/core';
import { FeeSummary, Text } from '@evisa/ui';
import { rateFootnote, type FeeView } from '@/lib/fees';
import { useMessages } from '#use-messages';

/**
 * Every price display of the site: always a government fee row and a service fee row from a server quote
 * (ground rule 2), then the exchange-rate sentence and the VAT line. The "sample service fee" note shows
 * whenever the fee or the brand is still a placeholder, in every environment (review S8): an illustrative
 * value is never presented as a real price. The fee is a placeholder while the country's pricing rule was never
 * saved by an admin (`view.placeholder`, from the server quote); `placeholder` can only add the note.
 * The service fee row lists its explained sub-lines (urgent track, child, group) from the server's rule; the
 * government fee row lists its own lines when a government child band applied ("Government fee, child under 12").
 */
export function Fees({ view, when = 'before', size, showTotal = true, placeholder, compact }: { view: FeeView; when?: 'before' | 'paid'; size?: 'md' | 'sm'; showTotal?: boolean; placeholder?: boolean; compact?: boolean }) {
  const m = useMessages();
  const { t, formatMoney } = m;
  const rate = compact ? null : rateFootnote(m, view, when);
  const subLines = compact ? [] : view.serviceSubLines;
  const govLines = compact ? [] : view.governmentSubLines;
  const governmentFee = govLines.length
    ? {
        ...view.governmentFee,
        note: (
          <>
            {view.governmentFee.note}
            <span className="dv-fees__sub" data-testid="government-sub-lines">
              <span className="dv-visually-hidden">{t('fees.gov.sub.label')}: </span>
              {govLines.map((s) => (
                <span key={s.key} className="dv-fees__sub" data-fee-sub={s.key}>
                  {s.label}: {formatMoney(s.amountMinor, 'ILS')}
                </span>
              ))}
            </span>
          </>
        ),
      }
    : view.governmentFee;
  const serviceFee = subLines.length
    ? {
        ...view.serviceFee,
        note: (
          <>
            {view.serviceFee.note}
            <span className="dv-fees__sub" data-testid="service-sub-lines">
              <span className="dv-visually-hidden">{t('fees.sub.label')}: </span>
              {subLines.map((s) => (
                <span key={s.key} className="dv-fees__sub" data-fee-sub={s.key.split(':')[0]}>
                  {s.label}: {s.amountMinor < 0 ? '−' : ''}{formatMoney(Math.abs(s.amountMinor), 'ILS')}
                </span>
              ))}
            </span>
          </>
        ),
      }
    : view.serviceFee;
  return (
    <>
      <FeeSummary
        governmentFee={governmentFee}
        serviceFee={serviceFee}
        total={showTotal ? view.total : undefined}
        size={size}
        footnote={
          compact ? undefined : (
            <>
              {rate ? <span>{rate} </span> : null}
              <span>{t('fees.vat')}</span>
            </>
          )
        }
      />
      {placeholder || view.placeholder || POLICY.brand.placeholder ? (
        <Text size="xs" muted>
          {t('fees.placeholder')}
        </Text>
      ) : null}
    </>
  );
}
