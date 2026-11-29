/**
 * Turns a server quote (or the frozen, paid price) into the props of FeeSummary. It only groups the
 * server's own lines into the two rows; no fee is computed here. Client-safe (pure).
 */
import type { FxRate } from '@evisa/core';
import { formatDate, formatMoney, t, travelersCount } from '@/messages';

export interface FeeLineLike {
  kind: 'government_fee' | 'service_fee';
  amountMinor: number;
  original: { amountMinor: number; currency: string };
}
export interface FeeView {
  governmentFee: { kind: 'government_fee'; amountMinor: number; currency: 'ILS'; label: string; note: string; original?: { amountMinor: number; currency: string } };
  serviceFee: { kind: 'service_fee'; amountMinor: number; currency: 'ILS'; label: string; note: string };
  total: { amountMinor: number; currency: 'ILS'; label: string };
  /** The rate used for the government fee, when it is in another currency and not zero. */
  rate: FxRate | null;
}

export function feeView(input: { lines: FeeLineLike[]; fx: FxRate[]; adjective: string; travelers: number }): FeeView {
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
