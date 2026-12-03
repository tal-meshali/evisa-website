import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Notice, Table } from '@evisa/ui';
import { offeredCountries } from '@/lib/countries';
import { formatDate } from '@/lib/format';
import { describeBase, describeModifier, sortedModifiers } from '@/lib/pricing';
import { pricingList } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('pricing.title') };

/** The service fee of every offered country (pricing squad). Agents read; admins open a country to change it. No traveler data. */
export default async function PricingPage() {
  const s = await requireStaff('/pricing');
  const countries = offeredCountries();
  const r = await pricingList(s.actor, countries.map((c) => c.code));
  return (
    <>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{t('pricing.title')}</h1>
      </div>
      <p className="bo-p bo-muted">{t('pricing.intro')}</p>
      {!r.ok ? <Notice tone="warning">{t('error.generic')}</Notice> : (
        <Table label={t('pricing.table.label')} data-testid="pricing-table">
          <thead>
            <tr>
              <th scope="col">{t('pricing.col.country')}</th>
              <th scope="col">{t('pricing.col.base')}</th>
              <th scope="col">{t('pricing.col.modifiers')}</th>
              <th scope="col">{t('pricing.col.version')}</th>
            </tr>
          </thead>
          <tbody>
            {r.value.map((p) => {
              const c = countries.find((x) => x.code === p.countryCode)!;
              const mods = sortedModifiers(p.rule.modifiers);
              return (
                <tr key={p.countryCode} data-testid={`pricing-${p.countryCode}`}>
                  <th scope="row"><Link href={`/pricing/${p.countryCode}`}>{c.content.name.en}</Link></th>
                  <td>{describeBase(p.rule)}</td>
                  <td>
                    {mods.length ? <ul className="bo-list bo-list--plain bo-small">{mods.map((m) => <li key={describeModifier(m)}>{describeModifier(m)}</li>)}</ul> : <span className="bo-muted">{t('pricing.noModifiers')}</span>}
                  </td>
                  <td>
                    {p.rule.placeholder || p.rule.version === null ? <Badge>{t('pricing.sample')}</Badge> : <span className="bo-small">{t('pricing.versionLine', { n: p.rule.version, date: p.savedAt ? formatDate(p.savedAt) : '' })}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
