/**
 * Fee quote. Produces one line per traveler per fee type; the two fee types are never merged into one line.
 * The government fee is priced in the government's own currency and converted to ILS with a supplied
 * exchange-rate snapshot (no margin). All amounts are integer minor units.
 */
import { governmentAgeBandFor, standardProductOf, urgentProductOf, type OfferedCountry } from '@evisa/countries/schema';
import { planFilings } from './filing';
import { offersUrgent, priceServiceUnit, serviceRuleFromConfig, type ServiceComponent, type ServiceRule } from './pricing';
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
  /** Needed only when the config has government age bands or the service rule a minor modifier. Unknown = adult price. */
  dateOfBirth?: IsoDate | null;
  /**
   * Age in completed years on the arrival date, instead of a date of birth (the back office preview and the
   * public examples). Used for the government age bands and the service rule's minor modifier.
   */
  ageOnArrival?: number | null;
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
  /** Government fee lines: a child age band of the government fee applied (`ageBand` says which). */
  child: boolean;
  /** Government fee lines only: the government's child band that priced this line ("child under 12"). */
  ageBand?: { underAge: number };
  /**
   * Service fee lines only: the explained sub-lines (base, then each modifier applied, in stacking order).
   * They add up to `amountMinor`. Empty on the zero lines of a per-order fee. Government lines have none.
   */
  components?: ServiceComponent[];
}

/** Which service rule priced the quote. */
export interface QuoteServiceRule {
  source: 'config' | 'admin';
  ruleId: string | null;
  version: number | null;
  per: 'traveler' | 'order';
  /** The rule offers urgent filing. */
  urgentOffered: boolean;
  /** The order is filed on the government's urgent track and the rule has an urgent modifier, so it was priced. */
  urgentApplied: boolean;
}

/**
 * The government processing track of the quote (Tal: "urgent" = the visa is submitted on the government's
 * urgent track, so its answer should arrive earlier; the government decides).
 */
export interface QuoteTrack {
  /** The track the order is filed on. `urgent` = `productCode` is the urgent-track product. */
  track: 'standard' | 'urgent';
  /** The standard product the traveler picked. */
  standardProductCode: string;
  /** Its urgent-track counterpart; null = the government has none, so no urgent choice is offered. */
  urgentProductCode: string | null;
}

export interface Quote {
  countryCode: string;
  configVersion: number;
  /** The product filed (and priced): the urgent-track product when the order is urgent. */
  productCode: string;
  /** Government track: standard or urgent, with both product codes. */
  government: QuoteTrack;
  currency: 'ILS';
  lines: QuoteLine[];
  totals: { governmentFeeMinor: number; serviceFeeMinor: number; totalMinor: number };
  /** Government fee totals per original currency. */
  governmentOriginal: Array<{ currency: string; amountMinor: number }>;
  /** Rates actually used. Empty when every government fee was zero or already in ILS. */
  fx: FxRate[];
  /** True while the service fee is a placeholder (decision 4): the config fallback marked placeholder. */
  servicePlaceholder: boolean;
  serviceRule: QuoteServiceRule;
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
  input: {
    productCode: string;
    travelers: readonly QuoteTraveler[];
    arrivalDate?: IsoDate | null;
    fx: readonly FxRate[];
    /** The active service rule. Default: the config's `fees.service` (`serviceRuleFromConfig`). */
    serviceRule?: ServiceRule;
    /**
     * File on the government's urgent track: the product becomes the standard product's `urgentProduct` (its
     * government fee, its filing), plus the rule's urgent modifier when it has one. Ignored where the
     * government has no urgent track. Absent = the track of `productCode` itself.
     */
    urgent?: boolean;
  },
): Quote {
  const track = resolveTrack(config, input.productCode, input.urgent);
  const product = config.products.find((p) => p.code === track.productCode)!;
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
  const govLine = (travelerRef: string, amount: number, currency: string, basis: QuoteLine['basis'], carriesFee: boolean, band: { underAge: number } | null) => {
    const c = convertToIls(amount, currency, input.fx);
    if (c.rate) used.set(currency, c.rate);
    lines.push({
      travelerRef, kind: 'government_fee', amountMinor: c.amountMinor, currency: 'ILS', original: { amountMinor: amount, currency }, basis, carriesFee,
      child: band !== null, ...(band ? { ageBand: { underAge: band.underAge } } : {}),
    });
  };
  // Age in completed years on the arrival date (a stated age wins over a date of birth). Unknown = adult.
  const ageOf = (t: QuoteTraveler): number | null =>
    typeof t.ageOnArrival === 'number' && Number.isInteger(t.ageOnArrival) && t.ageOnArrival >= 0
      ? t.ageOnArrival
      : t.dateOfBirth && input.arrivalDate ? ageOn(t.dateOfBirth, input.arrivalDate) : null;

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
        govLine(ref, isLead ? leadFee.amount : 0, leadFee.currency, 'filing', isLead, null);
      } else {
        // Government child prices by age band (youngest fitting band wins); never above the adult amount.
        const band = governmentAgeBandFor(fee, ageOf(t)) ?? null;
        govLine(ref, band ? Math.min(band.amount, fee.amount) : fee.amount, fee.currency, 'traveler', true, band);
      }
    }
  }

  // Service fee lines (always ILS), priced by the service rule. The government lines above never see it.
  const rule = input.serviceRule ?? serviceRuleFromConfig(config);
  const urgentApplied = track.track === 'urgent' && offersUrgent(rule);
  const perOrder = rule.per === 'order';
  input.travelers.forEach((t, i) => {
    const carries = !perOrder || i === 0;
    const priced = carries ? priceServiceUnit(rule, { ageOnArrival: perOrder ? null : ageOf(t), travelers: input.travelers.length, urgent: urgentApplied }) : { amountMinor: 0, components: [] };
    lines.push({
      travelerRef: t.ref,
      kind: 'service_fee',
      amountMinor: priced.amountMinor,
      currency: 'ILS',
      original: { amountMinor: priced.amountMinor, currency: 'ILS' },
      basis: perOrder ? 'order' : 'traveler',
      carriesFee: carries,
      child: false,
      components: priced.components,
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
    government: { track: track.track, standardProductCode: track.standardProductCode, urgentProductCode: track.urgentProductCode },
    currency: 'ILS',
    lines,
    totals: { governmentFeeMinor, serviceFeeMinor, totalMinor: governmentFeeMinor + serviceFeeMinor },
    governmentOriginal: [...orig].map(([currency, amountMinor]) => ({ currency, amountMinor })),
    fx: [...used.values()],
    servicePlaceholder: rule.placeholder,
    serviceRule: { source: rule.source, ruleId: rule.ruleId, version: rule.version, per: rule.per, urgentOffered: offersUrgent(rule), urgentApplied },
  };
}

/**
 * Which product an order is filed on. `productCode` may name the standard product or its urgent-track
 * counterpart; `urgent` (when given) picks the track, and is ignored where the government has no urgent
 * track. Throws `unknown_product`.
 */
export function resolveTrack(
  config: Pick<OfferedCountry, 'products'>,
  productCode: string,
  urgent?: boolean,
): QuoteTrack & { productCode: string } {
  const asked = config.products.find((p) => p.code === productCode);
  if (!asked) throw new QuoteError('unknown_product');
  const standard = standardProductOf(config.products, asked.code) ?? asked;
  const urgentP = urgentProductOf(config.products, asked.code) ?? null;
  const wantUrgent = urgent ?? asked.track === 'urgent';
  const filed = wantUrgent && urgentP ? urgentP : standard;
  return {
    productCode: filed.code,
    track: filed.track === 'urgent' ? 'urgent' : 'standard',
    standardProductCode: standard.code,
    urgentProductCode: urgentP?.code ?? null,
  };
}
