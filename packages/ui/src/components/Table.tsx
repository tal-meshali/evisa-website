import type { ButtonHTMLAttributes, ElementType, HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cx } from '../cx';
import type { LinkComponent } from './Button';
import { Icon, type IconName } from './Icon';

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  /** Accessible name of the scrollable region around the table. */
  label: string;
  wrapClassName?: string;
}

/** A table inside a focusable, labelled scroll region, so keyboard users can scroll it sideways. */
export function Table({ label, wrapClassName, className, children, ...rest }: TableProps) {
  return (
    <div className={cx('dv-table-wrap', wrapClassName)} role="region" aria-label={label} tabIndex={0}>
      <table className={cx('dv-table', className)} {...rest}>
        {children}
      </table>
    </div>
  );
}

export function THead(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...props} />;
}
export function TBody(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} />;
}

export interface TrProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}
export function Tr({ selected, ...rest }: TrProps) {
  return <tr aria-selected={selected ? 'true' : undefined} {...rest} />;
}

export interface ThProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** Current sort of this column. Sets aria-sort. */
  sort?: 'ascending' | 'descending' | 'none';
  /** Makes the header a sort control: a link (server-rendered sorting through the URL)... */
  sortHref?: string;
  /** ...or a button (pass onClick from a client component, or name/value inside a GET form). */
  sortButton?: ButtonHTMLAttributes<HTMLButtonElement>;
  linkAs?: LinkComponent;
}

export function Th({ sort, sortHref, sortButton, linkAs, scope = 'col', children, ...rest }: ThProps) {
  const Link: ElementType = linkAs ?? 'a';
  const inner = (
    <>
      {children}
      <Icon name="sort" />
    </>
  );
  return (
    <th scope={scope} aria-sort={sort && sort !== 'none' ? sort : undefined} {...rest}>
      {sortHref ? (
        <Link className="dv-table__sort" href={sortHref}>
          {inner}
        </Link>
      ) : sortButton ? (
        <button type="button" {...sortButton} className={cx('dv-table__sort', sortButton.className)}>
          {inner}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function Td(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} />;
}

/** Secondary text inside a cell: "+1", "Unassigned". */
export function TableMuted({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('dv-table__muted', className)} {...rest} />;
}

export interface TableEmptyProps {
  /** Number of columns to span. */
  colSpan: number;
  children: ReactNode;
}

/** A body with one centred cell: "No applications match these filters." */
export function TableEmpty({ colSpan, children }: TableEmptyProps) {
  return (
    <tbody>
      <tr>
        <td colSpan={colSpan} className="dv-table__empty">
          {children}
        </td>
      </tr>
    </tbody>
  );
}

export interface DueProps extends HTMLAttributes<HTMLSpanElement> {
  /** 'overdue' and 'today' add colour and an icon; 'later' is plain text. */
  urgency?: 'overdue' | 'today' | 'later';
  children: ReactNode;
}

const dueIcon: Record<'overdue' | 'today', IconName> = { overdue: 'alert', today: 'clock' };

/** A filing deadline. */
export function Due({ urgency = 'later', className, children, ...rest }: DueProps) {
  if (urgency === 'later') return <span className={className} {...rest}>{children}</span>;
  return (
    <span className={cx('dv-due', `dv-due--${urgency}`, className)} {...rest}>
      <Icon name={dueIcon[urgency]} />
      {children}
    </span>
  );
}

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode;
  count?: ReactNode;
  icon?: IconName;
  /** Toggle state (aria-pressed) when rendered as a button. */
  pressed?: boolean;
  /** Render a link instead of a button (filters kept in the URL). `current` marks the active one. */
  href?: string;
  current?: boolean;
  linkAs?: LinkComponent;
}

/** A filter with an optional count. */
export function Chip({ children, count, icon, pressed, href, current, linkAs, className, type = 'button', ...rest }: ChipProps) {
  const inner = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {children}
      {count !== undefined ? <span className="dv-chip__count">{count}</span> : null}
    </>
  );
  if (href !== undefined) {
    const Link: ElementType = linkAs ?? 'a';
    return (
      <Link className={cx('dv-chip', className)} href={href} aria-current={current ? 'true' : undefined}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={cx('dv-chip', className)} aria-pressed={pressed === undefined ? undefined : pressed ? 'true' : 'false'} {...rest}>
      {inner}
    </button>
  );
}

export interface StatTileProps {
  label: ReactNode;
  value: ReactNode;
  tone?: 'neutral' | 'danger' | 'warning';
  className?: string;
}

/** A number above the queue: "Overdue 1", "Due today 3". */
export function StatTile({ label, value, tone = 'neutral', className }: StatTileProps) {
  return (
    <div className={cx('dv-card dv-stat', className)}>
      <p className="dv-stat__label">{label}</p>
      <p className="dv-stat__value" data-tone={tone === 'neutral' ? undefined : tone}>
        {value}
      </p>
    </div>
  );
}
