import type { ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import type { LinkComponent } from './Button';
import { Icon, type IconName } from './Icon';

export interface BackofficeNavItem {
  href: string;
  label: ReactNode;
  icon: IconName;
  current?: boolean;
}

export interface BackofficeNavProps {
  brand: ReactNode;
  /** Second line under the brand: "Back office". */
  product: ReactNode;
  items: readonly BackofficeNavItem[];
  /** Who is signed in: "Dana K. · Agent". */
  user?: ReactNode;
  label?: string;
  linkAs?: LinkComponent;
}

/** The side navigation the design gives the back office. */
export function BackofficeNav({ brand, product, items, user, label = 'Back office', linkAs }: BackofficeNavProps) {
  const Link: ElementType = linkAs ?? 'a';
  return (
    <nav className="dv-sidenav" aria-label={label}>
      <p className="dv-sidenav__brand">
        {brand}
        <span>{product}</span>
      </p>
      {items.map((item) => (
        <Link key={item.href + String(item.label)} href={item.href} aria-current={item.current ? 'page' : undefined}>
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
      {user ? <p className="dv-sidenav__end">{user}</p> : null}
    </nav>
  );
}

export interface BackofficeShellProps {
  nav: ReactNode;
  children: ReactNode;
  /** Force a theme on this subtree; leave out to follow the device. */
  theme?: 'light' | 'dark';
  className?: string;
}

/** .dv-app: side navigation plus main column. data-product="backoffice" turns screen transitions off. */
export function BackofficeShell({ nav, children, theme, className }: BackofficeShellProps) {
  return (
    <div className={cx('dv-app', className)} data-product="backoffice" data-theme={theme}>
      {nav}
      <main className="dv-app__main">{children}</main>
    </div>
  );
}

export interface BackofficeHeaderProps {
  /** Page title, rendered as the page's <h1>. */
  title: ReactNode;
  /** Shown right after the title: a StatusBadge. */
  status?: ReactNode;
  /** Muted line after the status: "Morocco eVisa · single entry · arriving 12 May 2027". */
  meta?: ReactNode;
  /** Pushed to the end of the row: the queue's search box, page actions. */
  actions?: ReactNode;
  /** Breadcrumb above the title row. */
  breadcrumb?: ReactNode;
  breadcrumbLabel?: string;
  className?: string;
}

/** Header of a back-office page: breadcrumb, title, status and actions. */
export function BackofficeHeader({ title, status, meta, actions, breadcrumb, breadcrumbLabel = 'Breadcrumb', className }: BackofficeHeaderProps) {
  return (
    <>
      {breadcrumb ? (
        <nav aria-label={breadcrumbLabel} className="dv-muted">
          {breadcrumb}
        </nav>
      ) : null}
      <div className={cx('dv-app__header', actions ? 'dv-app__header--between' : undefined, className)}>
        <h1 className="dv-app__title">{title}</h1>
        {status}
        {meta ? <span className="dv-app__meta">{meta}</span> : null}
        {actions}
      </div>
    </>
  );
}
