import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, DialogBody, DialogFooter, DialogHeader, Notice, Table } from '@evisa/ui';
import { canGoLive, type OfferedCountry } from '@evisa/countries';
import { CountrySwitchForm } from '@/components/CountrySwitchForm';
import { RouteDialog } from '@/components/RouteDialog';
import { allCountries } from '@/lib/countries';
import { formatIsoDate, formatMoney } from '@/lib/format';
import { countryStates, queueEverything } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('countries.title') };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function filingText(c: OfferedCountry): string {
  return c.portal.filingUnit === 'family' ? t('countries.filing.family') : c.portal.filingUnit === 'group' ? t('countries.filing.group', { n: c.portal.maxGroup ?? 0 }) : t('countries.filing.person');
}
function govFeeLines(c: OfferedCountry): string[] {
  return c.fees.government.map((g) => {
    const nat = g.nationality;
    const base = g.amount === 0 ? t('countries.fee.none', { nat }) : t(g.per === 'traveler' ? 'countries.fee.perTraveler' : 'countries.fee.perFiling', { nat, amount: formatMoney(g.amount, g.currency) });
    return g.checkedAt ? `${base} (${t('countries.fee.checked', { date: formatIsoDate(g.checkedAt) })})` : base;
  });
}
function serviceFeeText(c: OfferedCountry): string {
  const s = c.fees.service;
  const v = t(s.per === 'traveler' ? 'countries.service.perTraveler' : 'countries.service.perOrder', { amount: formatMoney(s.amount, 'ILS') });
  return s.placeholder ? `${v} (${t('countries.placeholder')})` : v;
}

/** Read-only list of country configs with the Live/Draft switch for admins (DESIGN.md 9). Configuration only, no traveler data. */
export default async function CountriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const s = await requireStaff('/countries');
  const sp = await searchParams;
  const isAdmin = s.staff.role === 'admin';
  let states: Record<string, 'draft' | 'live'> | null = null;
  try { states = await countryStates(); } catch { states = null; }
  const countries = allCountries();
  const done = one(sp.done);
  const doneCountry = one(sp.country);
  const dialog = one(sp.dialog);
  const target = (one(sp.code) ?? '').toUpperCase();
  const targetConfig = countries.find((c) => c.code === target);
  const stateOf = (code: string): 'draft' | 'live' => states?.[code] ?? 'draft';

  let open = 0;
  if (isAdmin && dialog === 'switch' && targetConfig) {
    const q = await queueEverything(s.actor).catch(() => null);
    open = q ? new Set(q.rows.filter((r) => r.countryCode === target && !['approved', 'rejected'].includes(r.status)).map((r) => r.orderId)).size : 0;
  }
  const doneName = countries.find((c) => c.code === doneCountry)?.content.name.en ?? doneCountry ?? '';

  return (
    <>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{t('countries.title')}</h1>
      </div>
      <p className="bo-p bo-muted">{t('countries.intro')}</p>
      {(done === 'live' || done === 'draft') && doneName ? (
        <Notice tone="success" role="status" data-testid="done-notice">{t('countries.switched', { country: doneName, state: t(done === 'live' ? 'countries.live' : 'countries.draft') })}</Notice>
      ) : null}
      {!states ? <Notice tone="warning">{t('countries.state.error')}</Notice> : null}
      <Table label={t('countries.table.label')} data-testid="countries-table">
          <thead>
            <tr>
              <th scope="col">{t('countries.col.country')}</th>
              <th scope="col">{t('countries.col.state')}</th>
              <th scope="col">{t('countries.col.version')}</th>
              <th scope="col">{t('countries.col.filing')}</th>
              <th scope="col">{t('countries.col.govFee')}</th>
              <th scope="col">{t('countries.col.serviceFee')}</th>
              <th scope="col">{t('countries.col.fields')}</th>
              <th scope="col">{t('countries.col.terms')}</th>
              {isAdmin ? <th scope="col">{t('countries.col.switch')}</th> : null}
            </tr>
          </thead>
          <tbody>
            {countries.map((c) => {
              const name = c.content.name.en;
              if (c.availability !== 'offered') {
                return (
                  <tr key={c.code} data-testid={`country-${c.code}`}>
                    <th scope="row"><Link href={`/countries/${c.code}`}>{name}</Link></th>
                    <td><Badge>{t('countries.comingSoon')}</Badge></td>
                    <td className="dv-data">{c.version}</td>
                    <td colSpan={isAdmin ? 6 : 5} className="bo-muted">{t('countries.detail.comingSoon')}</td>
                  </tr>
                );
              }
              const state = stateOf(c.code);
              const live = canGoLive(c);
              return (
                <tr key={c.code} data-testid={`country-${c.code}`}>
                  <th scope="row"><Link href={`/countries/${c.code}`}>{name}</Link></th>
                  <td><Badge tone={state === 'live' ? 'approved' : 'neutral'} data-testid={`state-${c.code}`}>{t(state === 'live' ? 'countries.live' : 'countries.draft')}</Badge></td>
                  <td className="dv-data">{c.version}</td>
                  <td>{filingText(c)}</td>
                  <td><ul className="bo-list bo-list--plain bo-small">{govFeeLines(c).map((l) => <li key={l}>{l}</li>)}</ul></td>
                  <td>{serviceFeeText(c)}</td>
                  <td>{c.verification.fieldsVerified ? t('countries.fields.ok', { date: formatIsoDate(c.verification.verifiedAt) }) : <span className="bo-danger">{t('countries.fields.no')}</span>}</td>
                  <td>{c.portal.termsCheckedAt ? t('countries.terms.ok', { date: formatIsoDate(c.portal.termsCheckedAt) }) : t('countries.terms.no')}</td>
                  {isAdmin ? (
                    <td>
                      <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={`/countries?dialog=switch&code=${c.code}`} data-testid={`switch-${c.code}`}>
                        {t(state === 'live' ? 'countries.toDraft' : 'countries.toLive')}
                      </Link>
                      {state === 'draft' && !live.ok ? <p className="dv-msg">{t('countries.cannotLive', { reason: live.reason })}</p> : null}
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
      </Table>
      {isAdmin && dialog === 'switch' && targetConfig && targetConfig.availability === 'offered' ? (() => {
        const to = stateOf(target) === 'live' ? 'draft' : 'live';
        const name = targetConfig.content.name.en;
        return (
          <RouteDialog titleId="switch-title" closeHref="/countries" testId="switch-dialog">
            <DialogHeader titleId="switch-title" title={t(to === 'draft' ? 'countries.confirm.draft.title' : 'countries.confirm.live.title', { country: name })} closeLabel={t('common.close')} />
            <DialogBody>
              <p className="bo-p">{to === 'draft' ? t('countries.confirm.draft.body', { country: name, n: open }) : t('countries.confirm.live.body', { country: name })}</p>
            </DialogBody>
            <DialogFooter>
              <a className="dv-btn dv-btn--secondary" href="/countries">{t('common.cancel')}</a>
              <CountrySwitchForm countryCode={target} state={to} label={t(to === 'draft' ? 'countries.toDraft' : 'countries.toLive')} />
            </DialogFooter>
          </RouteDialog>
        );
      })() : null}
    </>
  );
}
