import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, Input, Notice, Select, Table } from '@evisa/ui';
import { MAX_ORDER_TRAVELERS } from '@evisa/core';
import { selectableProducts } from '@evisa/countries';
import { PricingForm } from '@/components/PricingForm';
import { resolveCountry } from '@/lib/countries';
import { formatInstant, formatMoney, israelDate } from '@/lib/format';
import {
  adjustFormValue, componentLabel, describeBase, describeModifier, parsePreview, previewFx, previewQuote, sortedModifiers, type Preview, type PreviewInput,
} from '@/lib/pricing';
import { pricingDetail } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: t('pricing.title') };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const ils = (minor: number) => formatMoney(minor, 'ILS');
const signed = (minor: number) => (minor < 0 ? `−${ils(-minor)}` : ils(minor));

/**
 * One country's service fee (pricing squad): the current rule, the preview calculator (a GET form, nothing
 * saved), the edit form for admins (saving needs step-up) and the version history. No traveler data.
 */
export default async function PricingCountryPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<SP> }) {
  const { code: raw } = await params;
  const code = raw.toUpperCase();
  const s = await requireStaff(/^[A-Z]{2}$/.test(code) ? `/pricing/${code}` : '/pricing');
  if (!/^[A-Z]{2}$/.test(code)) notFound();
  const config = resolveCountry(code);
  if (!config || config.availability !== 'offered') notFound();
  const r = await pricingDetail(s.actor, code);
  if (!r.ok) return <Notice tone="warning">{t('error.generic')}</Notice>;
  const detail = r.value;
  const sp = await searchParams;
  const isAdmin = s.staff.role === 'admin';
  const name = config.content.name.en;
  const rule = detail.rule;
  const choices = selectableProducts(config.products);
  const mods = sortedModifiers(rule.modifiers);
  const done = Number(one(sp.done));

  const spFlat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, one(v)]));
  const today = israelDate(new Date());
  const asked = one(sp.preview) === '1';
  const input: PreviewInput | null = parsePreview(asked ? spFlat : {}, config, today);
  let preview: Preview | null = null;
  if (input) {
    try { preview = previewQuote(config, rule, input, previewFx()); } catch { preview = null; }
  }
  const baseText = adjustFormValue({ mode: 'flat', amountMinor: rule.baseMinor }).value;

  return (
    <>
      <nav aria-label={t('pricing.title')} className="bo-breadcrumb">
        <Link href="/pricing">{t('pricing.title')}</Link>
        <span aria-hidden="true"> / </span>
        <span>{name}</span>
      </nav>
      <div className="dv-app__header">
        <h1 className="dv-app__title" tabIndex={-1} id="page-title">{name}</h1>
      </div>
      <p className="bo-p bo-muted">{t('pricing.intro')}</p>
      {Number.isInteger(done) && done > 0 ? <Notice tone="success" role="status" data-testid="done-notice">{t('pricing.edit.saved', { n: done, country: name })}</Notice> : null}

      <section className="bo-card" aria-labelledby="current-title" data-testid="current-rule">
        <h2 className="bo-h2" id="current-title">{t('pricing.current.title')}</h2>
        <p className="bo-p" data-testid="current-base">{describeBase(rule)}</p>
        {mods.length ? (
          <ul className="bo-list" data-testid="current-modifiers">{mods.map((m) => <li key={describeModifier(m)}>{describeModifier(m)}</li>)}</ul>
        ) : <p className="bo-p bo-muted">{t('pricing.col.modifiers')}: {t('pricing.noModifiers')}</p>}
        <p className="bo-p bo-small">
          {rule.version === null ? <Badge>{t('pricing.sample')}</Badge> : t('pricing.versionLine', { n: rule.version, date: detail.history[0] ? formatInstant(detail.history[0].createdAt) : '' })}
        </p>
      </section>

      <section className="bo-card" aria-labelledby="preview-title" data-testid="pricing-preview">
        <h2 className="bo-h2" id="preview-title">{t('pricing.preview.title')}</h2>
        <p className="bo-p bo-muted">{t('pricing.preview.intro')}</p>
        <form method="get" action={`/pricing/${code}`} className="bo-stack" data-testid="preview-form">
          <input type="hidden" name="preview" value="1" />
          <div className="bo-fieldrow">
            {choices.length > 1 ? (
              <div className="dv-field">
                <label className="dv-label" htmlFor="pv-product">{t('pricing.preview.product')}</label>
                <Select size="sm" id="pv-product" name="product" defaultValue={input?.productCode}>
                  {choices.map((p) => <option key={p.code} value={p.code}>{p.name.en}</option>)}
                </Select>
              </div>
            ) : <input type="hidden" name="product" value={choices[0]!.code} />}
            <div className="dv-field">
              <label className="dv-label" htmlFor="pv-n">{t('pricing.preview.travelers')}</label>
              <Input size="sm" id="pv-n" name="n" type="number" min={1} max={MAX_ORDER_TRAVELERS} defaultValue={input?.travelers ?? 1} />
            </div>
            <div className="dv-field bo-fieldrow__grow">
              <label className="dv-label" htmlFor="pv-ages">{t('pricing.preview.ages')}</label>
              <Input size="sm" id="pv-ages" name="ages" autoComplete="off" defaultValue={asked ? (spFlat.ages ?? '') : ''} aria-describedby="pv-ages-hint" />
              <p className="dv-msg dv-msg--xs dv-msg--muted" id="pv-ages-hint">{t('pricing.preview.ages.hint')}</p>
            </div>
            <div className="dv-field">
              <label className="dv-label" htmlFor="pv-arrive">{t('pricing.preview.arrival')}</label>
              <Input size="sm" id="pv-arrive" name="arrive" type="date" defaultValue={input?.arrivalDate} />
            </div>
            <label className="dv-check">
              <input type="checkbox" name="urgent" value="1" defaultChecked={input?.urgent ?? false} />
              <span>{t('pricing.preview.urgent')}</span>
            </label>
          </div>
          <div className="bo-row">
            <button type="submit" className="dv-btn dv-btn--secondary dv-btn--sm" data-testid="preview-submit">{t('pricing.preview.submit')}</button>
          </div>
        </form>
        {asked && !input ? <Notice tone="warning" role="alert">{t('pricing.preview.invalid', { max: MAX_ORDER_TRAVELERS })}</Notice> : null}
        {preview && input ? (
          <div className="bo-stack" aria-live="polite">
            {input.urgent && !preview.urgentOffered ? <Notice tone="info">{t('pricing.preview.urgentNotOffered')}</Notice> : null}
            {preview.urgentApplied ? <p className="bo-p bo-small" data-testid="preview-product">{t('pricing.preview.urgentProduct', { product: config.products.find((p) => p.code === preview!.productCode)?.name.en ?? '' })}</p> : null}
            <Table label={t('pricing.preview.table')} data-testid="preview-table">
              <thead>
                <tr>
                  <th scope="col">{t('pricing.preview.col.traveler')}</th>
                  <th scope="col">{t('pricing.preview.col.line')}</th>
                  <th scope="col" className="bo-num">{t('pricing.preview.col.amount')}</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.flatMap((row) => {
                  const govLabel = (band: { underAge: number } | null) => {
                    const what = preview!.urgentApplied ? t('pricing.preview.gov.urgent') : t('pricing.preview.gov');
                    return band ? t('pricing.preview.gov.band', { what, age: band.underAge }) : what;
                  };
                  const who = t('pricing.preview.traveler', { n: row.traveler, age: row.age === null ? t('pricing.preview.adult') : t('pricing.preview.age', { age: row.age }) });
                  const gov = row.government.amountMinor === null ? t('pricing.preview.gov.original', { amount: formatMoney(row.government.original.amountMinor, row.government.original.currency) }) : ils(row.government.amountMinor);
                  return [
                    <tr key={`${row.traveler}-gov`} data-testid={`preview-gov-${row.traveler}`}>
                      <th scope="row">{who}</th>
                      <td>{govLabel(row.government.ageBand)}</td>
                      <td className="dv-data bo-num">{gov}</td>
                    </tr>,
                    <tr key={`${row.traveler}-svc`} data-testid={`preview-service-${row.traveler}`}>
                      <th scope="row">{who}</th>
                      <td>
                        {t('pricing.preview.service')}
                        {row.service.components.length ? (
                          <ul className="bo-list bo-list--plain bo-small">
                            {row.service.components.map((c, i) => <li key={i} data-sub={c.code}>{componentLabel(c)}: {signed(c.amountMinor)}</li>)}
                          </ul>
                        ) : null}
                      </td>
                      <td className="dv-data bo-num">{ils(row.service.amountMinor)}</td>
                    </tr>,
                  ];
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>{t('pricing.preview.total.service')}</th>
                  <td className="dv-data bo-num" data-testid="preview-service-total">{ils(preview.serviceTotalMinor)}</td>
                </tr>
                <tr>
                  <th scope="row" colSpan={2}>{preview.governmentTotalMinor === null ? t('pricing.preview.total.gov.unconverted') : t('pricing.preview.total.gov')}</th>
                  <td className="dv-data bo-num" data-testid="preview-gov-total">
                    {preview.governmentTotalMinor === null ? preview.governmentOriginal.map((g) => formatMoney(g.amountMinor, g.currency)).join(' + ') || ils(0) : ils(preview.governmentTotalMinor)}
                  </td>
                </tr>
              </tfoot>
            </Table>
          </div>
        ) : null}
      </section>

      <section className="bo-card" aria-labelledby="edit-title" data-testid="pricing-edit">
        <h2 className="bo-h2" id="edit-title">{t('pricing.edit.title')}</h2>
        {isAdmin ? (
          <PricingForm countryCode={code} expectedVersion={detail.currentVersion} baseText={baseText} per={rule.per} modifiers={rule.modifiers} />
        ) : <p className="bo-p bo-muted" data-testid="view-only">{t('pricing.edit.viewOnly')}</p>}
      </section>

      <section className="bo-stack" aria-labelledby="history-title" data-testid="pricing-history">
        <h2 className="bo-h2" id="history-title">{t('pricing.history.title')}</h2>
        {detail.history.length === 0 ? <p className="bo-p bo-muted">{t('pricing.history.empty')}</p> : (
          <Table label={t('pricing.history.label')}>
            <thead>
              <tr>
                <th scope="col">{t('pricing.history.col.version')}</th>
                <th scope="col">{t('pricing.history.col.price')}</th>
                <th scope="col">{t('pricing.history.col.by')}</th>
                <th scope="col">{t('pricing.history.col.when')}</th>
                <th scope="col">{t('pricing.history.col.note')}</th>
              </tr>
            </thead>
            <tbody>
              {detail.history.map((h) => (
                <tr key={h.ruleId} data-testid={`version-${h.version}`}>
                  <th scope="row">{h.version}</th>
                  <td>
                    <p className="bo-p">{describeBase(h)}</p>
                    {h.modifiers.length ? <ul className="bo-list bo-list--plain bo-small">{sortedModifiers(h.modifiers).map((m) => <li key={describeModifier(m)}>{describeModifier(m)}</li>)}</ul> : null}
                  </td>
                  <td>{h.createdBy.displayName ?? t('pricing.unknownStaff')}</td>
                  <td>{formatInstant(h.createdAt)}</td>
                  <td>{h.note ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </>
  );
}
