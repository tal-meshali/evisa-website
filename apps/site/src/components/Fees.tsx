import { POLICY } from '@evisa/core';
import { FeeSummary, Text } from '@evisa/ui';
import { rateFootnote, type FeeView } from '@/lib/fees';
import { t } from '@/messages';

/**
 * Every price display of the site: always a government fee row and a service fee row from a server quote
 * (ground rule 2), then the exchange-rate sentence and the VAT line. The "sample service fee" note shows
 * whenever the fee or the brand is still a placeholder, in every environment (review S8): an illustrative
 * value is never presented as a real price.
 */
export function Fees({ view, when = 'before', size, showTotal = true, placeholder, compact }: { view: FeeView; when?: 'before' | 'paid'; size?: 'md' | 'sm'; showTotal?: boolean; placeholder?: boolean; compact?: boolean }) {
  const rate = compact ? null : rateFootnote(view, when);
  return (
    <>
      <FeeSummary
        governmentFee={view.governmentFee}
        serviceFee={view.serviceFee}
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
      {placeholder || POLICY.brand.placeholder ? (
        <Text size="xs" muted>
          {t('fees.placeholder')}
        </Text>
      ) : null}
    </>
  );
}
