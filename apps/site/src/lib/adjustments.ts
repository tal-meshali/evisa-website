/**
 * What can change a country's price, in plain words, for the public pricing and country pages (Tal: show the
 * adjustments before travelers start). Built from the country config (government fees per product and track,
 * government child bands) and the country's active service rule (our fee and its modifiers). The government
 * fee and our service fee stay two separate lists (ground rule 2). Nothing here prices an order: order pages
 * use the server's quote.
 */
import 'server-only';
import { convertToIls, POLICY, type FxRate, type PriceAdjust, type ServiceRule } from '@evisa/core';
import { governmentAgeBands, selectableProducts, urgentProductOf, type OfferedCountry } from '@evisa/countries';
import { governmentTime } from '@/lib/governmentTime';
import type { Messages } from '@/messages';

export interface AdjustmentRow {
  key: string;
  label: string;
  value: string;
  /** The same amount in shekels, when the government charges in another currency and a rate is known. */
  ils?: string;
  /** Government rows: the government's stated processing time for that product and track ("Usually about 24 working hours"). */
  stated?: string;
}
export interface PriceAdjustmentsView {
  government: AdjustmentRow[];
  service: AdjustmentRow[];
  /** The government has an urgent track for at least one visa of this country. */
  urgentTrack: boolean;
  /** At least one government row carries the government's stated processing time. */
  stated: boolean;
  /** The service fee is still a sample (rule never saved by an admin) or the brand is a placeholder. */
  placeholder: boolean;
}

function ils({ formatMoney: money }: Messages, amountMinor: number, currency: string, fx: readonly FxRate[]): string | undefined {
  if (currency === 'ILS' || amountMinor === 0) return undefined;
  try {
    return money(convertToIls(amountMinor, currency, fx).amountMinor, 'ILS');
  } catch {
    return undefined;
  }
}

/** "₪20.00 less", "₪50.00 more", "50% less". */
function change({ t, formatMoney: money }: Messages, adjust: PriceAdjust, each = false): string {
  const signed = adjust.mode === 'flat' ? adjust.amountMinor : adjust.percent;
  const size = adjust.mode === 'flat' ? money(Math.abs(adjust.amountMinor), 'ILS') : `${Math.abs(adjust.percent)}%`;
  const key = signed < 0 ? (each ? 'adjust.less.each' : 'adjust.less') : each ? 'adjust.more.each' : 'adjust.more';
  return t(key, { amount: size });
}

export function priceAdjustments(m: Messages, config: OfferedCountry, rule: ServiceRule | null, fx: readonly FxRate[], nationality = 'ISR'): PriceAdjustmentsView {
  const { t, loc, formatMoney: money } = m;
  const products = selectableProducts(config.products);
  const many = products.length > 1;
  const government: AdjustmentRow[] = [];
  let urgentTrack = false;
  for (const p of products) {
    const urgent = urgentProductOf(config.products, p.code);
    if (urgent) urgentTrack = true;
    for (const [track, product] of [['standard', p], ['urgent', urgent]] as const) {
      if (!product) continue;
      const fee = config.fees.government.find((g) => g.product === product.code && g.nationality === nationality);
      if (!fee) continue;
      const what = track === 'urgent' ? t('adjust.gov.urgent') : urgent ? t('adjust.gov.standard') : t('adjust.gov');
      const label = many ? t('adjust.gov.product', { product: loc(p.name), what }) : what;
      const per = fee.per === 'filing' ? t('adjust.per.filing') : t('adjust.per.traveler');
      const stated = product.governmentProcessing;
      government.push({
        key: `${product.code}:adult`, label,
        value: fee.amount === 0 ? t('adjust.free') : `${money(fee.amount, fee.currency)} ${per}`,
        ...(ils(m, fee.amount, fee.currency, fx) ? { ils: ils(m, fee.amount, fee.currency, fx) } : {}),
        ...(stated ? { stated: t('adjust.gov.time', { time: governmentTime(m, stated) }) } : {}),
      });
      for (const b of governmentAgeBands(fee)) {
        government.push({
          key: `${product.code}:under${b.underAge}`,
          label: t('adjust.gov.band', { what: label, age: b.underAge }),
          value: b.amount === 0 ? t('adjust.free') : `${money(b.amount, fee.currency)} ${per}`,
          ...(ils(m, b.amount, fee.currency, fx) ? { ils: ils(m, b.amount, fee.currency, fx) } : {}),
        });
      }
    }
  }

  const service: AdjustmentRow[] = [];
  if (rule) {
    service.push({ key: 'base', label: t('adjust.service'), value: `${money(rule.baseMinor, 'ILS')} ${rule.per === 'order' ? t('adjust.per.order') : t('adjust.per.traveler')}` });
    const mods = rule.per === 'order' ? rule.modifiers.filter((m) => m.kind === 'urgent') : rule.modifiers;
    const sorted = [...mods].sort((a, b) => {
      const rank = { minor: 0, group_size: 1, urgent: 2 } as const;
      return rank[a.kind] - rank[b.kind] || (a.kind === 'minor' && b.kind === 'minor' ? a.underAge - b.underAge : 0) || (a.kind === 'group_size' && b.kind === 'group_size' ? a.minTravelers - b.minTravelers : 0);
    });
    for (const mod of sorted) {
      if (mod.kind === 'minor') service.push({ key: `minor:${mod.underAge}`, label: t('adjust.minor', { age: mod.underAge }), value: change(m, mod.adjust) });
      if (mod.kind === 'group_size') service.push({ key: `group:${mod.minTravelers}`, label: t('adjust.group', { min: mod.minTravelers }), value: change(m, mod.adjust, true) });
      // Our urgent amount only exists where the government has an urgent track.
      if (mod.kind === 'urgent' && urgentTrack) {
        const a = mod.adjust;
        service.push({ key: 'urgent', label: t('adjust.urgent'), value: a.mode === 'flat' ? `+${money(a.amountMinor, 'ILS')}` : `+${a.percent}%` });
      }
    }
  }
  return { government, service, urgentTrack, stated: government.some((r) => r.stated), placeholder: !rule || rule.placeholder || POLICY.brand.placeholder };
}
