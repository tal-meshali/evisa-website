/**
 * Fee quote. Produces one line per traveler per fee type; the two fee types are never merged into one line.
 * The government fee is priced in the government's own currency and converted to ILS with a supplied
 * exchange-rate snapshot (no margin). All amounts are integer minor units.
 */
import type { OfferedCountry } from '@evisa/countries';
import { planFilings } from './filing';
import { ageOn } from './timing';
import type { FeeKind, IsoDate } from './types';

export interface FxRate {
  /** Currency being converted, e.g. "USD". */
  from: string;
  to: 'ILS';
  /** ILS for one major unit of `from`, as a decimal string (e.g. "3.6512"). A string, so no float is stored. */
  rate: string;
  /** Where the rate came from (e.g. "Bank of Israel representative rate"). */
  source: string;
  /** Date or instant the rate applies to (ISO). */
  asOf: string;
}

export interface QuoteTraveler {
  /** Stable reference for the traveler (the application id once it exists). */
  ref: string;
  nationality: string;
  /** Needed only when the config has a child price. Unknown = adult price. */
  dateOfBirth?: IsoDate | null;
}

export interface QuoteLine {
  travelerRef: string;
  kind: FeeKind;
  /** Amount charged, ILS minor units (agorot). */
  amountMinor: number;
  currency: 'ILS';
  /** The fee in its original currency, before conversion. */
  original: { amountMinor: number; currency: string };
  /** traveler = priced per traveler; filing / order = one fee carried by the lead traveler's line. */
  basis: 'traveler' | 'filing' | 'order';
  /** False for the zero lines of travelers covered by a lead's per-filing or per-order fee. */
  carriesFee: boolean;
  child: boolean;
}

export interface Quote {
  countryCode: string;
  configVersion: number;
  productCode: string;
  currency: 'ILS';
  lines: QuoteLine[];
  totals: { governmentFeeMinor: number; serviceFeeMinor: number; totalMinor: number };
  /** Government fee totals per original currency. */
  governmentOriginal: Array<{ currency: string; amountMinor: number }>;
  /** Rates actually used. Empty when every government fee was zero or already in ILS. */
  fx: FxRate[];
  /** True while the service fee is a placeholder (decision 4). */
  servicePlaceholder: boolean;
}

export class QuoteError extends Error {
  constructor(
    public code: 'unknown_product' | 'nationality_not_served' | 'no_travelers' | 'fx_rate_missing' | 'fx_rate_invalid' | 'duplicate_traveler',
    detail?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'QuoteError';
  }
}

const ZERO_DECIMALS = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'ISK', 'JPY', 'KMF', 'KRW', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF']);
const THREE_DECIMALS = new Set(['BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND']);
/** Number of minor-unit digits of a currency (2 unless listed). */
export function currencyExponent(currency: string): number {
  return ZERO_DECIMALS.has(currency) ? 0 : THREE_DECIMALS.has(currency) ? 3 : 2;
}

/** Convert minor units of `currency` to ILS agorot, rounding half up. Exact integer arithmetic. */
export function convertToIls(amountMinor: number, currency: string, rates: readonly FxRate[]): { amountMinor: number; rate: FxRate | null } {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) throw new RangeError('amountMinor must be a non-negative integer');
  if (currency === 'ILS') return { amountMinor, rate: null };
  if (amountMinor === 0) return { amountMinor: 0, rate: null };
  const rate = rates.find((r) => r.from === currency && r.to === 'ILS');
  if (!rate) throw new QuoteError('fx_rate_missing', currency);
  const m = /^(\d+)(?:\.(\d+))?$/.exec(rate.rate);
  if (!m) throw new QuoteError('fx_rate_invalid', currency);
  const frac = m[2] ?? '';
  const rateInt = BigInt(m[1]! + frac);
  if (rateInt === 0n) throw new QuoteError('fx_rate_invalid', currency);
  // ILS minor = amountMinor / 10^exp(from) * rate * 100
  const num = BigInt(amountMinor) * rateInt * 100n;
  const den = 10n ** BigInt(frac.length) * 10n ** BigInt(currencyExponent(currency));
  const ils = (num * 2n + den) / (den * 2n);
  if (ils > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('converted amount is too large');
  return { amountMinor: Number(ils), rate };
}

export function quoteOrder(
  config: OfferedCountry,
  input: { productCode: string; travelers: readonly QuoteTraveler[]; arrivalDate?: IsoDate | null; fx: readonly FxRate[] },
): Quote {
  const product = config.products.find((p) => p.code === input.productCode);
  if (!product) throw new QuoteError('unknown_product');
  if (input.travelers.length === 0) throw new QuoteError('no_travelers');
  const refs = input.travelers.map((t) => t.ref);
  if (new Set(refs).size !== refs.length) throw new QuoteError('duplicate_traveler');

  const govFor = (nationality: string) => {
    const g = config.fees.government.find((f) => f.product === product.code && f.nationality === nationality);
    if (!g || !product.nationalities.includes(nationality)) throw new QuoteError('nationality_not_served', nationality);
    return g;
  };
  const byRef = new Map(input.travelers.map((t) => [t.ref, t]));
  const used = new Map<string, FxRate>();
  const lines: QuoteLine[] = [];
  const govLine = (travelerRef: string, amount: number, currency: string, basis: QuoteLine['basis'], carriesFee: boolean, child: boolean) => {
    const c = convertToIls(amount, currency, input.fx);
    if (c.rate) used.set(currency, c.rate);
    lines.push({ travelerRef, kind: 'government_fee', amountMinor: c.amountMinor, currency: 'ILS', original: { amountMinor: amount, currency }, basis, carriesFee, child });
  };

  // Government fee lines.
  for (const filing of planFilings(config, refs)) {
    const lead = byRef.get(filing.travelerRefs[0]!)!;
    const leadFee = govFor(lead.nationality);
    for (const ref of filing.travelerRefs) {
      const t = byRef.get(ref)!;
      const fee = govFor(t.nationality);
      if (fee.per === 'filing') {
        // One fee for the filing, carried by the filing's lead; everyone else gets a zero line.
        const isLead = ref === lead.ref;
        govLine(ref, isLead ? leadFee.amount : 0, leadFee.currency, 'filing', isLead, false);
      } else {
        const child =
          !!fee.child && !!t.dateOfBirth && !!input.arrivalDate && ageOn(t.dateOfBirth, input.arrivalDate) < fee.child.underAge;
        govLine(ref, child ? fee.child!.amount : fee.amount, fee.currency, 'traveler', true, child);
      }
    }
  }

  // Service fee lines (always ILS).
  const service = config.fees.service;
  input.travelers.forEach((t, i) => {
    const perOrder = service.per === 'order';
    const carries = !perOrder || i === 0;
    const amount = carries ? service.amount : 0;
    lines.push({
      travelerRef: t.ref,
      kind: 'service_fee',
      amountMinor: amount,
      currency: 'ILS',
      original: { amountMinor: amount, currency: 'ILS' },
      basis: perOrder ? 'order' : 'traveler',
      carriesFee: carries,
      child: false,
    });
  });

  const sum = (kind: FeeKind) => lines.filter((l) => l.kind === kind).reduce((a, l) => a + l.amountMinor, 0);
  const governmentFeeMinor = sum('government_fee');
  const serviceFeeMinor = sum('service_fee');
  const orig = new Map<string, number>();
  for (const l of lines) if (l.kind === 'government_fee') orig.set(l.original.currency, (orig.get(l.original.currency) ?? 0) + l.original.amountMinor);

  return {
    countryCode: config.code,
    configVersion: config.version,
    productCode: product.code,
    currency: 'ILS',
    lines,
    totals: { governmentFeeMinor, serviceFeeMinor, totalMinor: governmentFeeMinor + serviceFeeMinor },
    governmentOriginal: [...orig].map(([currency, amountMinor]) => ({ currency, amountMinor })),
    fx: [...used.values()],
    servicePlaceholder: service.placeholder,
  };
}
