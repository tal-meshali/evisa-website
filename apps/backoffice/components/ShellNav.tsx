'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { BackofficeNav } from '@evisa/ui';

/**
 * The side navigation: exactly Applications and Countries (DESIGN.md 1.1). Payments, Staff and Reports are
 * not rendered at all. A client component only because the current item follows the path.
 */
export function ShellNav({ labels, user }: { labels: { brand: string; product: string; applications: string; countries: string; nav: string }; user: ReactNode }) {
  const path = usePathname() ?? '';
  const inCountries = path.startsWith('/countries');
  const inApplications = path.startsWith('/applications') || path.startsWith('/orders') || path.startsWith('/filings');
  return (
    <BackofficeNav
      brand={labels.brand}
      product={labels.product}
      label={labels.nav}
      linkAs={Link}
      items={[
        { href: '/applications', label: labels.applications, icon: 'document', current: inApplications },
        { href: '/countries', label: labels.countries, icon: 'globe', current: inCountries },
      ]}
      user={user}
    />
  );
}
