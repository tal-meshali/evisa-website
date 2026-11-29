import type { ReactNode } from 'react';
import { cx } from '../cx';
import { formatMoney, type MoneyAmount } from '../money';

/**
 * Ground rule 2 of CONTRACTS.md: the government fee and the service fee are always two separate lines.
 * This component makes that structural: the two fees are two required props with different `kind`s,
 * each renders its own row, and there is no prop that takes a combined "fees" amount.
 */

interface FeeLineBase extends MoneyAmount {
  /** Row label. English default; apps pass a translated one. */
  label?: ReactNode;
  /** Muted line under the label: "Paid to the Moroccan government · 2 × ₪280.00". */
  note?: ReactNode;
}

export interface GovernmentFeeLine extends FeeLineBase {
  kind: 'government_fee';
  /**
   * What the government charges in its own currency. Shown as a sub-line under the ILS amount,
   * so the traveler sees the original price next to what we charge for it.
   */
  original?: MoneyAmount;
  /** Text after the original amount, for example "charged by the government". */
  originalNote?: ReactNode;
}

export interface ServiceFeeLine extends FeeLineBase {
  kind: 'service_fee';
}

export interface FeeTotal extends MoneyAmount {
  label?: ReactNode;
}

export interface FeeSummaryProps {
  governmentFee: GovernmentFeeLine;
  serviceFee: ServiceFeeLine;
  /** Omit on destination cards, which show the two fees without a total. */
  total?: FeeTotal;
  /** 'sm' is the compact form on destination cards. */
  size?: 'md' | 'sm';
  /** Locale for number formatting. Default 'en-IL'. */
  locale?: string;
  className?: string;
}

export class FeeSummaryError extends Error {}

function check(props: FeeSummaryProps): void {
  const { governmentFee, serviceFee, total } = props;
  if (governmentFee.kind !== 'government_fee' || serviceFee.kind !== 'service_fee') {
    throw new FeeSummaryError('FeeSummary needs governmentFee (kind "government_fee") and serviceFee (kind "service_fee") as two separate lines.');
  }
  if (governmentFee.currency !== serviceFee.currency) {
    throw new FeeSummaryError('FeeSummary: both fee lines must be in the charge currency. Put the government\'s own currency in governmentFee.original.');
  }
  if (total) {
    if (total.currency !== governmentFee.currency) {
      throw new FeeSummaryError('FeeSummary: the total must be in the same currency as the two fee lines.');
    }
    if (total.amountMinor !== governmentFee.amountMinor + serviceFee.amountMinor) {
      throw new FeeSummaryError('FeeSummary: the total does not equal government fee plus service fee. The server quote is the source of all three numbers.');
    }
  }
}

export function FeeSummary(props: FeeSummaryProps) {
  check(props);
  const { governmentFee, serviceFee, total, size = 'md', locale, className } = props;
  const money = (amount: MoneyAmount) => formatMoney(amount.amountMinor, amount.currency, { locale });
  return (
    <dl className={cx('dv-fees', size === 'sm' && 'dv-fees--sm', className)}>
      <div className="dv-fees__row" data-fee="government_fee">
        <dt>
          {governmentFee.label ?? 'Government fee'}
          {governmentFee.note ? <span className="dv-fees__sub">{governmentFee.note}</span> : null}
        </dt>
        <dd>
          <span className="dv-fees__amount">{money(governmentFee)}</span>
          {governmentFee.original ? (
            <span className="dv-fees__sub" data-fee-original="">
              <span className="dv-fees__amount">{money(governmentFee.original)}</span>
              {governmentFee.originalNote ? <> {governmentFee.originalNote}</> : null}
            </span>
          ) : null}
        </dd>
      </div>
      <div className="dv-fees__row" data-fee="service_fee">
        <dt>
          {serviceFee.label ?? 'Our service fee'}
          {serviceFee.note ? <span className="dv-fees__sub">{serviceFee.note}</span> : null}
        </dt>
        <dd>
          <span className="dv-fees__amount">{money(serviceFee)}</span>
        </dd>
      </div>
      {total ? (
        <div className="dv-fees__row dv-fees__row--total" data-fee="total">
          <dt>{total.label ?? 'Total'}</dt>
          <dd>
            <span className="dv-fees__amount">{money(total)}</span>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}
