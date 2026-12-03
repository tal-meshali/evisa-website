import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, KeyValueList, Notice, Table } from '@evisa/ui';
import { canGoLive } from '@evisa/countries';
import { ResolveReportForm } from '@/components/ResolveReportForm';
import { resolveCountry } from '@/lib/countries';
import { formatDate, formatIsoDate, formatMoney, productWithEntries } from '@/lib/format';
import { countryStates, openFormReports } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t, type MessageKey } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('countries.title') };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** One country's configuration, read-only (DESIGN.md 9), and the form changes agents reported for it. No traveler data. */
export default async function CountryPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<SP> }) {
  const { code: raw } = await params;
  const code = raw.toUpperCase();
  const s = await requireStaff(/^[A-Z]{2}$/.test(code) ? `/countries/${code}` : '/countries');
  if (!/^[A-Z]{2}$/.test(code)) notFound();
  const c = resolveCountry(code);
  if (!c) notFound();
  const sp = await searchParams;
  const isAdmin = s.staff.role === 'admin';
  const name = c.content.name.en;

  const header = (
    <>
      <nav aria-label={t('countries.title')} className="bo-breadcrumb">
        <Link href="/countries">{t('countries.title')}</Link>
        <span aria-hidden="true"> / </span>
        <span>{name}</span>
      </nav>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{name}</h1>
      </div>
    </>
  );
  if (c.availability !== 'offered') {
    return <>{header}<Notice>{t('countries.detail.comingSoon')}</Notice></>;
  }

  let state: 'draft' | 'live' | null = null;
  try { state = (await countryStates())[code] ?? 'draft'; } catch { state = null; }
  const reports = await openFormReports(s.actor, code).catch(() => null);
  const open = (reports ?? []).filter((r) => !r.resolvedAt);
  const live = canGoLive(c);

  return (
    <>
      {header}
      <p className="bo-p bo-muted">{t('countries.detail.noTravelerData')}</p>
      {one(sp.done) === 'resolved' ? <Notice tone="success" role="status" data-testid="done-notice">{t('countries.reports.resolved')}</Notice> : null}

      <section className="bo-card" aria-labelledby="reports-title" data-testid="form-reports">
        <h2 className="bo-h2" id="reports-title">{t('countries.reports.title', { country: name })}</h2>
        {reports === null ? <Notice tone="warning">{t('error.generic')}</Notice> : open.length === 0 ? <p className="bo-p bo-muted">{t('countries.reports.none')}</p> : (
          <ul className="bo-list bo-list--plain">
            {open.map((r) => (
              <li key={r.formReportId} className="bo-stack bo-stack--sm">
                <p className="bo-p bo-small bo-muted">
                  {formatDate(r.createdAt)} · {r.reportedByName ?? ''} · {r.portalPage ?? t('report.page.whole')} · {t(`report.kind.${r.changeKind}` as MessageKey)} · {t(r.canFinishByHand ? 'countries.reports.finish.yes' : 'countries.reports.finish.no')}
                </p>
                <p className="bo-p">{r.description}</p>
                {isAdmin ? <ResolveReportForm formReportId={r.formReportId} countryCode={code} label={t('countries.reports.handled')} /> : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bo-card" aria-labelledby="summary-title">
        <h2 className="bo-h2" id="summary-title">{t('countries.detail.portal')}</h2>
        <KeyValueList plain items={[
          { key: 'state', label: t('countries.col.state'), value: state ? <Badge tone={state === 'live' ? 'approved' : 'neutral'}>{t(state === 'live' ? 'countries.live' : 'countries.draft')}</Badge> : t('countries.state.error') },
          ...(!live.ok ? [{ key: 'live', label: t('countries.toLive'), value: t('countries.cannotLive', { reason: live.reason }) }] : []),
          { key: 'version', label: t('countries.col.version'), value: String(c.version), data: true },
          { key: 'filing', label: t('countries.col.filing'), value: c.portal.filingUnit === 'family' ? t('countries.filing.family') : c.portal.filingUnit === 'group' ? t('countries.filing.group', { n: c.portal.maxGroup ?? 0 }) : t('countries.filing.person') },
          { key: 'link', label: t('countries.detail.officialLink'), value: c.portal.officialUrl, data: true },
          { key: 'mailbox', label: t('countries.detail.needsMailbox'), value: t(c.portal.needsMailbox ? 'report.yes' : 'report.no') },
          { key: 'fields', label: t('countries.col.fields'), value: c.verification.fieldsVerified ? t('countries.fields.ok', { date: formatIsoDate(c.verification.verifiedAt) }) : t('countries.fields.no') },
          { key: 'terms', label: t('countries.col.terms'), value: c.portal.termsCheckedAt ? t('countries.terms.ok', { date: formatIsoDate(c.portal.termsCheckedAt) }) : t('countries.terms.no') },
        ]} />
      </section>

      <section className="bo-card" aria-labelledby="products-title">
        <h2 className="bo-h2" id="products-title">{t('countries.detail.product')}</h2>
        <ul className="bo-list">
          {c.products.map((p) => <li key={p.code}>{productWithEntries(p.name.en, t(`detail.entries.${p.entries}` as MessageKey))} · {p.nationalities.join(', ')}</li>)}
        </ul>
        <h3 className="bo-h3">{t('countries.detail.fees.gov')}</h3>
        <ul className="bo-list">
          {c.fees.government.map((g, i) => (
            <li key={i}>
              {g.product} · {g.amount === 0 ? t('countries.fee.none', { nat: g.nationality }) : t(g.per === 'traveler' ? 'countries.fee.perTraveler' : 'countries.fee.perFiling', { nat: g.nationality, amount: formatMoney(g.amount, g.currency) })}
              {g.checkedAt ? ` (${t('countries.fee.checked', { date: formatIsoDate(g.checkedAt) })})` : ''}
            </li>
          ))}
        </ul>
        <h3 className="bo-h3">{t('countries.detail.fees.service')}</h3>
        <p className="bo-p">
          {t(c.fees.service.per === 'traveler' ? 'countries.service.perTraveler' : 'countries.service.perOrder', { amount: formatMoney(c.fees.service.amount, 'ILS') })}
          {c.fees.service.placeholder ? ` (${t('countries.placeholder')})` : ''}
        </p>
      </section>

      <section className="bo-card" aria-labelledby="timing-title">
        <h2 className="bo-h2" id="timing-title">{t('countries.detail.timing')}</h2>
        <KeyValueList plain items={[
          { key: 'earliest', label: t('countries.timing.earliest'), value: t('countries.timing.daysBefore', { n: c.timing.earliestDaysBeforeArrival }) },
          { key: 'latest', label: t('countries.timing.latest'), value: t('countries.timing.daysBefore', { n: c.timing.latestDaysBeforeArrival }) },
          { key: 'promise', label: t('countries.timing.promise'), value: t('countries.timing.hours', { n: c.timing.filingPromiseHours }) },
          { key: 'decision', label: t('countries.timing.decision'), value: t('countries.timing.days', { n: c.timing.typicalDecisionDays }) },
        ]} />
      </section>

      <section className="bo-card" aria-labelledby="steps-title">
        <h2 className="bo-h2" id="steps-title">{t('countries.detail.steps')}</h2>
        <ol className="bo-list">
          {c.portal.steps.map((x) => <li key={x.key}>{x.label.en}{x.byHand ? ` · ${t('sub.byHand')}` : ''}</li>)}
        </ol>
      </section>

      <section className="bo-card" aria-labelledby="docs-title">
        <h2 className="bo-h2" id="docs-title">{t('countries.detail.documents')}</h2>
        <ul className="bo-list">
          {c.documents.map((x) => <li key={x.kind}>{x.label.en}{x.required ? ` · ${t('countries.field.required')}` : ''} · {x.accept.join(', ')}</li>)}
        </ul>
      </section>

      <section className="bo-card" aria-labelledby="decl-title">
        <h2 className="bo-h2" id="decl-title">{t('countries.detail.declarations')}</h2>
        <ul className="bo-list bo-list--plain">
          {c.declarations.map((x) => (
            <li key={x.key}>
              <span className="bo-small bo-muted">{t(x.source === 'service' ? 'countries.decl.service' : 'countries.decl.government')} · {t('countries.decl.version', { n: x.version })}</span>
              <p className="bo-p">{x.text.en}</p>
            </li>
          ))}
        </ul>
      </section>

      {c.content.infoRequestTemplates.length ? (
        <section className="bo-card" aria-labelledby="tpl-title">
          <h2 className="bo-h2" id="tpl-title">{t('countries.detail.templates')}</h2>
          <ul className="bo-list bo-list--plain">
            {c.content.infoRequestTemplates.map((x) => <li key={x.key}><strong>{x.label.en}</strong><p className="bo-p bo-small">{x.body.en}</p></li>)}
          </ul>
        </section>
      ) : null}

      <section className="bo-stack" aria-labelledby="fields-title">
        <h2 className="bo-h2" id="fields-title">{t('countries.detail.fields')}</h2>
        <Table label={t('countries.detail.fields')} className="bo-table--wrap">
          <thead>
            <tr>
              <th scope="col">{t('countries.field.key')}</th>
              <th scope="col">{t('countries.field.label')}</th>
              <th scope="col">{t('countries.field.required')}</th>
              <th scope="col">{t('countries.field.sensitive')}</th>
              <th scope="col">{t('countries.field.page')}</th>
              <th scope="col">{t('countries.field.name')}</th>
              <th scope="col">{t('countries.field.transform')}</th>
            </tr>
          </thead>
          <tbody>
            {c.fields.map((f) => (
              <tr key={f.key}>
                <td className="dv-data">{f.key}</td>
                <td>{f.label.en}</td>
                <td>{f.required ? t('report.yes') : t('report.no')}</td>
                <td>{f.sensitive ? t('report.yes') : t('report.no')}</td>
                <td>{f.official?.page ?? ''}</td>
                <td className="dv-data">{f.official?.name ?? ''}</td>
                <td>{f.official?.transform ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </>
  );
}
