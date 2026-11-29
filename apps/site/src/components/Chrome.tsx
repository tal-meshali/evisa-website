import Link from 'next/link';
import { POLICY } from '@evisa/core';
import { notGovernmentLine } from '@evisa/legal';
import { SiteFooter, SiteHeader } from '@evisa/ui';
import { t } from '@/messages';

const brand = POLICY.brand;

export function Header() {
  return (
    <SiteHeader
      brand={brand.name}
      homeHref="/"
      navLabel={t('header.nav.label')}
      menuLabel={t('header.menu.open')}
      links={[
        { href: '/#destinations', label: t('header.nav.destinations') },
        { href: '/pricing', label: t('header.nav.pricing') },
        { href: '/help', label: t('header.nav.help') },
      ]}
      account={{ href: '/trips', label: t('header.trips') }}
    />
  );
}

/** The footer carries the "private service, not a government site" notice on every page (ground rule 1). */
export function Footer() {
  return (
    <SiteFooter
      brand={brand.name}
      tagline={t('footer.tagline')}
      notGovernmentNotice={`${t('footer.private', { brand: brand.name })} ${notGovernmentLine(brand.name)}`}
      company={{ legalName: brand.legalName, registrationNumber: brand.companyNumber, address: brand.address }}
      navLabel={t('footer.nav.label')}
      linkAs={Link}
      links={[
        { href: '/pricing', label: t('footer.pricing') },
        { href: '/legal/refunds', label: t('footer.refunds') },
        { href: '/legal/privacy', label: t('footer.privacy') },
        { href: '/legal/terms', label: t('footer.terms') },
        { href: '/legal/sub-processors', label: t('footer.subprocessors') },
        { href: '/legal/accessibility', label: t('footer.accessibility') },
        { href: '/help', label: t('footer.help') },
      ]}
    />
  );
}
