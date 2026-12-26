import type { ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type LinkExtraProps } from '../props';
import { buttonClassName, type LinkComponent } from './Button';
import { Icon } from './Icon';
import { SiteHeaderMenu } from './SiteHeaderMenu.client';

export interface NavLink {
  href: string;
  label: ReactNode;
  /** Marks the page the visitor is on (aria-current="page"). */
  current?: boolean;
}

export interface SiteHeaderProps {
  /** Brand name (text only: this is a private service and carries no government marks). */
  brand: ReactNode;
  homeHref?: string;
  links: readonly NavLink[];
  /** The button at the end: "My trips". */
  account?: { href: string; label: ReactNode };
  /** The language switch, before the account button; visible on narrow screens too. */
  language?: ReactNode;
  navLabel?: string;
  menuLabel?: string;
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
  className?: string;
}

/** Traveler site header. Must sit inside .dv-page (PageShell): the narrow layout is a container query. */
export function SiteHeader({ brand, homeHref = '/', links, account, language, navLabel = 'Main', menuLabel = 'Open menu', linkAs, linkProps, className }: SiteHeaderProps) {
  const Link: ElementType = linkAs ?? 'a';
  return (
    <header className={cx('dv-site-header', className)}>
      <div className="dv-wrap dv-site-header__bar">
        <Link className="dv-site-header__brand" href={homeHref} {...noStyle(linkProps)}>
          {brand}
        </Link>
        <nav aria-label={navLabel} className="dv-site-header__nav dv-hide-narrow">
          {links.map((link, index) => (
            <Link key={index} href={link.href} aria-current={link.current ? 'page' : undefined} {...noStyle(linkProps)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="dv-site-header__spacer" />
        {language}
        {account ? (
          <Link className={buttonClassName({ variant: 'secondary', size: 'sm', tap: true })} href={account.href} {...noStyle(linkProps)}>
            {account.label}
          </Link>
        ) : null}
        <SiteHeaderMenu>
          <summary className={buttonClassName({ variant: 'ghost', tap: true, ink: true })} aria-label={menuLabel}>
            <Icon name="menu" />
          </summary>
          <nav aria-label={navLabel} className="dv-site-header__panel">
            {links.map((link, index) => (
              <Link key={index} href={link.href} aria-current={link.current ? 'page' : undefined} {...noStyle(linkProps)}>
                {link.label}
              </Link>
            ))}
          </nav>
        </SiteHeaderMenu>
      </div>
    </header>
  );
}
