import type { ReactNode } from 'react';
import { cx } from '../cx';
import { InlineStatus } from './Form';

export interface DefinitionItem {
  key?: string;
  label: ReactNode;
  value: ReactNode;
  /** Render the value in mono, always left to right (passport numbers, references, order numbers). */
  data?: boolean;
}

export interface DefinitionListProps {
  items: readonly DefinitionItem[];
  /** 'rows': label at the start, value at the end (review). 'facts': label above value, wrapping (country page). */
  variant?: 'rows' | 'facts';
  className?: string;
}

export function DefinitionList({ items, variant = 'rows', className }: DefinitionListProps) {
  const facts = variant === 'facts';
  return (
    <dl className={cx(facts ? 'dv-facts' : 'dv-deflist', className)}>
      {items.map((item, index) => (
        <div key={item.key ?? index} className={facts ? 'dv-facts__item' : 'dv-deflist__row'}>
          <dt>{item.label}</dt>
          <dd className={item.data ? 'dv-data' : undefined}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface KeyValueItem extends DefinitionItem {
  /** Muted second line under the value. */
  detail?: ReactNode;
  /** Result of the automatic check for this field, shown in the third column. */
  check?: { result: 'pass' | 'fail' | 'none'; text: ReactNode };
}

export interface KeyValueListProps {
  items: readonly KeyValueItem[];
  /** Two columns, no check column (the filing panel). */
  plain?: boolean;
  className?: string;
}

/** Back office: field, value and check result. A failed row is tinted and carries data-check="fail". */
export function KeyValueList({ items, plain, className }: KeyValueListProps) {
  return (
    <dl className={cx('dv-kv', plain && 'dv-kv--plain', className)}>
      {items.map((item, index) => (
        <div key={item.key ?? index} className="dv-kv__row" data-check={item.check && item.check.result !== 'none' ? item.check.result : undefined}>
          <dt>{item.label}</dt>
          <dd>
            {item.data ? <span className="dv-data">{item.value}</span> : item.value}
            {item.detail ? <span className="dv-kv__sub">{item.detail}</span> : null}
          </dd>
          {item.check ? (
            <dd className="dv-kv__check">
              <InlineStatus tone={item.check.result === 'pass' ? 'ok' : item.check.result === 'fail' ? 'error' : 'muted'}>{item.check.text}</InlineStatus>
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
