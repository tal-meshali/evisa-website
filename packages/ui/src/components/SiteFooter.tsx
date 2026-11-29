import type { ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import type { LinkComponent } from './Button';
import type { NavLink } from './SiteHeader';

export interface CompanyDetails {
  /** Registered company name. Pass the placeholder from policy until the owner decides. */
  legalName: ReactNode;
  registrationNumber: ReactNode;
  address: ReactNode;
}

export interface SiteFooterProps {
  brand: ReactNode;
  /** One line on what the service does. */
  tagline: ReactNode;
  /**
   * Required (ground rule 1): the sentence saying this is a private service and not a government site,
   * that it does not issue visas and that the government decides. Shown on every page.
   */
  notGovernmentNotice: ReactNode;
  company: CompanyDetails;
  links: readonly NavLink[];
  navLabel?: string;
  linkAs?: LinkComponent;
  className?: string;
}

export function SiteFooter({ brand, tagline, notGovernmentNotice, company, links, navLabel = 'Footer', linkAs, className }: SiteFooterProps) {
  const Link: ElementType = linkAs ?? 'a';
  return (
    <footer className={cx('dv-site-footer', className)}>
      <div className="dv-wrap dv-site-footer__inner">
        <div className="dv-site-footer__about">
          <p className="dv-site-footer__brand">{brand}</p>
          <p>{tagline}</p>
          <p className="dv-site-footer__notice" data-not-government="">
            {notGovernmentNotice}
          </p>
          <p>
            {company.legalName} · {company.registrationNumber} · {company.address}
          </p>
        </div>
        <nav aria-label={navLabel} className="dv-site-footer__nav">
          {links.map((link) => (
            <Link key={link.href + String(link.label)} href={link.href} aria-current={link.current ? 'page' : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
