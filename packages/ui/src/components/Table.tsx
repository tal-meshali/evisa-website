import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ElementType, HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs, type LinkExtraProps } from '../props';
import type { LinkComponent } from './Button';
import { Icon, type IconName } from './Icon';

export interface TableProps extends Attrs<HTMLAttributes<HTMLTableElement>> {
  /** Accessible name of the scrollable region around the table. */
  label: string;
  wrapClassName?: string;
}

/** A table inside a focusable, labelled scroll region, so keyboard users can scroll it sideways. */
export function Table({ label, wrapClassName, className, children, ...rest }: TableProps) {
  return (
    <div className={cx('dv-table-wrap', wrapClassName)} role="region" aria-label={label} tabIndex={0}>
      <table className={cx('dv-table', className)} {...noStyle(rest)}>
        {children}
      </table>
    </div>
  );
}

export function THead(props: Attrs<HTMLAttributes<HTMLTableSectionElement>>) {
  return <thead {...noStyle(props)} />;
}
export function TBody(props: Attrs<HTMLAttributes<HTMLTableSectionElement>>) {
  return <tbody {...noStyle(props)} />;
}

export interface TrProps extends Attrs<HTMLAttributes<HTMLTableRowElement>> {
  selected?: boolean;
}
export function Tr({ selected, ...rest }: TrProps) {
  return <tr aria-selected={selected ? 'true' : undefined} {...noStyle(rest)} />;
}

export interface ThProps extends Attrs<ThHTMLAttributes<HTMLTableCellElement>> {
  /** Current sort of this column. Sets aria-sort. */
  sort?: 'ascending' | 'descending' | 'none';
  /** Makes the header a sort control: a link (server-rendered sorting through the URL)... */
  sortHref?: string;
  /** ...or a button (pass onClick from a client component, or name/value inside a GET form). */
  sortButton?: Attrs<ButtonHTMLAttributes<HTMLButtonElement>>;
  linkAs?: LinkComponent;
  linkProps?: LinkExtraProps;
}

export function Th({ sort, sortHref, sortButton, linkAs, linkProps, scope = 'col', children, ...rest }: ThProps) {
  const Link: ElementType = linkAs ?? 'a';
  const inner = (
    <>
      {children}
      <Icon name="sort" />
    </>
  );
  return (
    <th scope={scope} aria-sort={sort && sort !== 'none' ? sort : undefined} {...noStyle(rest)}>
      {sortHref ? (
        <Link className="dv-table__sort" href={sortHref} {...noStyle(linkProps)}>
          {inner}
        </Link>
      ) : sortButton ? (
        <button type="button" {...noStyle(sortButton)} className={cx('dv-table__sort', sortButton.className)}>
          {inner}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function Td(props: Attrs<TdHTMLAttributes<HTMLTableCellElement>>) {
  return <td {...noStyle(props)} />;
}

/** Secondary text inside a cell: "+1", "Unassigned". */
export function TableMuted({ className, ...rest }: Attrs<HTMLAttributes<HTMLSpanElement>>) {
  return <span className={cx('dv-table__muted', className)} {...noStyle(rest)} />;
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

export interface DueProps extends Attrs<HTMLAttributes<HTMLSpanElement>> {
  /** 'overdue' and 'today' add colour and an icon; 'later' is plain text. */
  urgency?: 'overdue' | 'today' | 'later';
  children: ReactNode;
}

const dueIcon: Record<'overdue' | 'today', IconName> = { overdue: 'alert', today: 'clock' };

/** A filing deadline. */
export function Due({ urgency = 'later', className, children, ...rest }: DueProps) {
  if (urgency === 'later') return <span className={className} {...noStyle(rest)}>{children}</span>;
  return (
    <span className={cx('dv-due', `dv-due--${urgency}`, className)} {...noStyle(rest)}>
      <Icon name={dueIcon[urgency]} />
      {children}
    </span>
  );
}

interface ChipOwnProps {
  children: ReactNode;
  count?: ReactNode;
  icon?: IconName;
}

/** A chip that toggles: a <button> with aria-pressed. */
export interface ChipButtonProps extends ChipOwnProps, Omit<Attrs<ButtonHTMLAttributes<HTMLButtonElement>>, 'children'> {
  href?: undefined;
  /** Toggle state (aria-pressed). */
  pressed?: boolean;
}

/** A chip that navigates (filters kept in the URL): an <a>, with `current` marking the active one. */
export interface ChipLinkProps extends ChipOwnProps, Omit<Attrs<AnchorHTMLAttributes<HTMLAnchorElement>>, 'children' | 'href'> {
  href: string;
  current?: boolean;
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
}

export type ChipProps = ChipButtonProps | ChipLinkProps;

/** A filter with an optional count: a toggle button, or a link when `href` is given. */
export function Chip(props: ChipProps) {
  const inner = (
    <>
      {props.icon ? <Icon name={props.icon} /> : null}
      {props.children}
      {props.count !== undefined ? <span className="dv-chip__count">{props.count}</span> : null}
    </>
  );
  if (props.href !== undefined) {
    const { children: _c, count: _n, icon: _i, href, current, linkAs, linkProps, className, ...rest } = props;
    const Link: ElementType = linkAs ?? 'a';
    return (
      <Link className={cx('dv-chip', className)} href={href} aria-current={current ? 'true' : undefined} {...noStyle(rest)} {...noStyle(linkProps)}>
        {inner}
      </Link>
    );
  }
  const { children: _c, count: _n, icon: _i, href: _h, pressed, className, type = 'button', ...rest } = props;
  return (
    <button type={type} className={cx('dv-chip', className)} aria-pressed={pressed === undefined ? undefined : pressed ? 'true' : 'false'} {...noStyle(rest)}>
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
