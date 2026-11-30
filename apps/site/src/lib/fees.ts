/**
 * Turns a server quote (or the frozen, paid price) into the props of FeeSummary. It only groups the
 * server's own lines into the two rows; no fee is computed here. Client-safe (pure).
 */
import type { FxRate, ServiceComponent } from '@evisa/core';
import { formatDate, formatMoney, t, travelersCount } from '@/messages';

export interface FeeLineLike {
  kind: 'government_fee' | 'service_fee';
  amountMinor: number;
  original: { amountMinor: number; currency: string };
  /** Service fee lines: the explained sub-lines from the server's pricing rule. */
  components?: ServiceComponent[];
}
/** One explained sub-line of the service fee, summed over travelers (pricing platform). */
export interface ServiceSubLine {
  key: string;
  label: string;
  amountMinor: number;
}
export interface FeeView {
  governmentFee: { kind: 'government_fee'; amountMinor: number; currency: 'ILS'; label: string; note: string; original?: { amountMinor: number; currency: string } };
  serviceFee: { kind: 'service_fee'; amountMinor: number; currency: 'ILS'; label: string; note: string };
  total: { amountMinor: number; currency: 'ILS'; label: string };
  /** The rate used for the government fee, when it is in another currency and not zero. */
  rate: FxRate | null;
  /** The service fee's sub-lines (base, each modifier applied). Empty when the fee has no modifier applied. */
  serviceSubLines: ServiceSubLine[];
  /** The service fee is still a sample (the country's rule was never set by an admin). */
  placeholder: boolean;
}

function subLabel(c: ServiceComponent, count: number): string {
  switch (c.code) {
    case 'base': return c.basis.mode === 'base' && c.basis.per === 'order' ? t('fees.sub.base.order') : t('fees.sub.base.traveler', { count });
    case 'minor': return t('fees.sub.minor', { age: c.underAge ?? 0, count });
    case 'group_size': return t('fees.sub.group_size', { min: c.minTravelers ?? 0, count });
    case 'urgent': return count > 1 ? t('fees.sub.urgent.count', { count }) : t('fees.sub.urgent');
    case 'floor': return t('fees.sub.floor');
  }
}

/** Sum the service sub-lines of all travelers by kind (and threshold), in the server's stacking order. */
export function serviceSubLines(lines: FeeLineLike[]): ServiceSubLine[] {
  const groups = new Map<string, { first: ServiceComponent; amountMinor: number; count: number }>();
  for (const l of lines) {
    if (l.kind !== 'service_fee') continue;
    for (const c of l.components ?? []) {
      const key = `${c.code}:${c.underAge ?? ''}:${c.minTravelers ?? ''}`;
      const g = groups.get(key);
      if (g) { g.amountMinor += c.amountMinor; g.count += 1; } else groups.set(key, { first: c, amountMinor: c.amountMinor, count: 1 });
    }
  }
  // Only the base: nothing to explain.
  if ([...groups.values()].every((g) => g.first.code === 'base')) return [];
  return [...groups.entries()].map(([key, g]) => ({ key, label: subLabel(g.first, g.count), amountMinor: g.amountMinor }));
}

export function feeView(input: { lines: FeeLineLike[]; fx: FxRate[]; adjective: string; travelers: number; placeholder: boolean }): FeeView {
  const gov = input.lines.filter((l) => l.kind === 'government_fee');
  const service = input.lines.filter((l) => l.kind === 'service_fee');
  const sum = (list: FeeLineLike[]) => list.reduce((n, l) => n + l.amountMinor, 0);
  const govTotal = sum(gov);
  const serviceTotal = sum(service);
  const currencies = [...new Set(gov.filter((l) => l.original.amountMinor > 0).map((l) => l.original.currency))];
  const originalCurrency = currencies.length === 1 ? currencies[0] : undefined;
  const original =
    originalCurrency && originalCurrency !== 'ILS' ? { amountMinor: gov.reduce((n, l) => n + l.original.amountMinor, 0), currency: originalCurrency } : undefined;
  const count = travelersCount(input.travelers);
  const many = input.travelers > 1;
  return {
    governmentFee: {
      kind: 'government_fee',
      amountMinor: govTotal,
      currency: 'ILS',
      label: t('fees.gov.label'),
      note: govTotal === 0 ? t('fees.gov.note.zero', { adjective: input.adjective }) : many ? t('fees.gov.note.count', { adjective: input.adjective, travelers: count }) : t('fees.gov.note', { adjective: input.adjective }),
      original: govTotal === 0 ? undefined : original,
    },
    serviceFee: { kind: 'service_fee', amountMinor: serviceTotal, currency: 'ILS', label: t('fees.service.label'), note: many ? t('fees.service.note.count', { travelers: count }) : t('fees.service.note') },
    total: { amountMinor: govTotal + serviceTotal, currency: 'ILS', label: t('fees.total') },
    rate: original && govTotal > 0 ? (input.fx.find((r) => r.from === original.currency) ?? null) : null,
    serviceSubLines: serviceSubLines(input.lines),
    placeholder: input.placeholder,
  };
}

/** The exchange-rate sentence under a fee block: before payment, or on the receipt. */
export function rateFootnote(view: FeeView, when: 'before' | 'paid'): string | null {
  const { rate } = view;
  const original = view.governmentFee.original;
  if (!rate || !original) return null;
  const params = { currency: rate.from, rateDate: formatDate(rate.asOf), rateSource: rate.source };
  if (when === 'before') return t('fees.rate.before', params);
  return t('fees.rate.paid', { ...params, original: formatMoney(original.amountMinor, original.currency), rate: `₪${rate.rate}` });
}
