'use client';

import { useSearchParams } from 'next/navigation';
import { Notice } from '@evisa/ui';
import type { PublicOfferedCountry } from '@evisa/countries/public';
import { selectableProducts } from '@evisa/countries/schema';
import { requirement } from '@/lib/requirements';
import { useMessages } from '#use-messages';
import { Rich } from './Rich';

/**
 * The result of the requirements check on a country page. Reads only arrive, n and passport from the
 * query (a date, a count and a passport flag; nothing personal) and renders nothing without a date.
 */
export function RequirementNotice({ country, today, officialUrl }: { country: Pick<PublicOfferedCountry, 'timing' | 'products' | 'content'>; today: string; officialUrl?: string }) {
  const { loc, t, formatDate } = useMessages();
  const params = useSearchParams();
  const arrival = params.get('arrive');
  if (!arrival) return null;
  const result = requirement(country, { productCode: params.get('product'), passport: params.get('passport') === 'OTHER' ? 'OTHER' : 'ISR', arrival, today });
  if (!result) return null;
  const adjective = loc(country.content.adjective);
  const name = loc(country.content.name);
  const product = loc((country.products.find((p) => p.code === params.get('product')) ?? country.products[0])?.name) ?? '';
  const tags = { official: officialUrl ?? '#official', change: '/#check' };
  if (result.kind === 'not_served') {
    return (
      <Notice tone="info" title={t('check.notServed.title')} role="status" id="check-result">
        <Rich k="check.notServed.body" params={{ adjective }} tags={tags} />
      </Notice>
    );
  }
  const dates = { arrival: formatDate(arrival), applyBy: formatDate(result.applyBy), opensOn: formatDate(result.opensOn), adjective, country: name, product };
  if (result.kind === 'needed') {
    return (
      <Notice tone="success" title={t('check.needed.title')} role="status" id="check-result">
        {t('check.needed.body', dates)}
      </Notice>
    );
  }
  if (result.kind === 'too_early') {
    return (
      <Notice tone="info" title={t('check.early.title', dates)} role="status" id="check-result">
        {t('check.early.body', dates)}
      </Notice>
    );
  }
  return (
    <Notice tone="warning" title={t('check.late.title')} role="status" id="check-result">
      <Rich k="check.late.body" params={dates} tags={tags} />
    </Notice>
  );
}

/** The aside of the country page: the apply-by line and the start form, hidden when the check says we cannot take the order. */
export function StartControls({ country, today, code, canStart }: { country: Pick<PublicOfferedCountry, 'timing' | 'products' | 'content'>; today: string; code: string; canStart: boolean }) {
  const { t, loc, formatDate } = useMessages();
  const params = useSearchParams();
  const arrival = params.get('arrive');
  const n = params.get('n');
  const result = arrival ? requirement(country, { productCode: params.get('product'), passport: params.get('passport') === 'OTHER' ? 'OTHER' : 'ISR', arrival, today }) : null;
  const blocked = result?.kind === 'not_served' || result?.kind === 'too_late';
  return (
    <>
      {canStart && !blocked ? (
        <form method="get" action="/apply/new" className="dv-stack">
          <input type="hidden" name="country" value={code} />
          {arrival ? <input type="hidden" name="arrive" value={arrival} /> : null}
          {n ? <input type="hidden" name="n" value={n} /> : null}
          {selectableProducts(country.products).length > 1 ? (
            <div className="dv-field">
              <label className="dv-label" htmlFor="start-product">
                {t('country.start.product')}
              </label>
              <span className="dv-select">
                <select className="dv-input" id="start-product" name="product" defaultValue={params.get('product') ?? selectableProducts(country.products)[0]!.code}>
                  {selectableProducts(country.products).map((p) => (
                    <option key={p.code} value={p.code}>
                      {loc(p.name)}
                    </option>
                  ))}
                </select>
              </span>
            </div>
          ) : null}
          <button type="submit" className="dv-btn dv-btn--primary dv-btn--block">
            {t('country.start')}
          </button>
        </form>
      ) : null}
      {canStart && result?.kind === 'too_late' ? (
        <p className="dv-text-sm">
          <a href="/#check">{t('trip.changeDestination')}</a>
        </p>
      ) : null}
      {canStart ? (
        <p className="dv-text-sm dv-muted">
          {result && result.kind !== 'not_served' && arrival ? (
            <Rich k="country.applyBy.dated" params={{ arrival: formatDate(arrival), applyBy: formatDate(result.applyBy) }} />
          ) : (
            t('country.applyBy.generic', { days: country.timing.latestDaysBeforeArrival })
          )}
        </p>
      ) : null}
    </>
  );
}
