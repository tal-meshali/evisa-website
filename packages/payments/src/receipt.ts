import { z } from 'zod';
import { escapeHtml, formatMinor } from './money';
import { chargeLineSchema, feeLineProblems, isSingleLine, orderPublicNoSchema, totalMinor, travelerRefSchema, type ChargeLine, type FeeKind } from './types';

/**
 * Receipt model. It is a payment confirmation, not a tax invoice: the tax document will come from an
 * invoicing service that is not chosen yet, and the VAT treatment of the government fee is an open
 * accountant question. Nothing here is tax advice.
 */

/** Same shape as `POLICY.vat` in `@evisa/core`. The apps pass it in. */
export interface VatPolicy {
  /** Percent, with at most two decimals (18, 17.5). */
  ratePct: number;
  /** `null` means the accountant has not decided; the service section is then flagged too. */
  appliesToServiceFee: boolean | null;
  /** `null` means the accountant has not decided. The receipt then flags the section `pendingAccountant`. */
  appliesToGovernmentFee: boolean | null;
}

/** Same shape as `POLICY.brand` in `@evisa/core`. */
export interface ReceiptBrand {
  name: string;
  legalName: string;
  companyNumber: string;
  address: string;
  supportEmail: string;
  domain?: string;
}

export interface ReceiptOrder {
  publicNo: string;
  /** ISO instant the payment succeeded. */
  paidAt: string;
  payerEmail: string;
  /** The payer's name as they gave it at checkout. Optional. Never a passport field. */
  payerName?: string;
  providerRef?: string;
  /** For example "Sri Lanka ETA". */
  productName?: string;
}

export interface BuildReceiptInput {
  order: ReceiptOrder;
  lines: ChargeLine[];
  vat: VatPolicy;
  brand?: ReceiptBrand;
  /**
   * Display label per travelerRef. Default "Traveler 1", "Traveler 2" in order of first appearance.
   * A label is "Traveler <n>" or letters, spaces, `.`, `'` and `-` only (no digits), at most 60 characters.
   */
  travelerLabels?: Record<string, string>;
}

export type VatTreatment = 'included' | 'none' | 'pending_accountant';

export interface ReceiptVat {
  treatment: VatTreatment;
  /** True when the accountant has not decided how VAT applies to this section. No VAT figure is shown. */
  pendingAccountant: boolean;
  ratePct: number | null;
  /** VAT contained in the section total (amounts are treated as VAT-inclusive). Null unless `included`. */
  vatMinor: number | null;
  netMinor: number | null;
  note: string;
}

export interface ReceiptLine {
  kind: FeeKind;
  travelerRef: string;
  travelerLabel: string;
  description: string;
  amountMinor: number;
  original?: ChargeLine['original'];
}

export interface ReceiptSection<K extends FeeKind> {
  kind: K;
  title: string;
  lines: (ReceiptLine & { kind: K })[];
  totalMinor: number;
  vat: ReceiptVat;
}

export interface Receipt {
  documentKind: 'payment_confirmation';
  isTaxInvoice: false;
  orderPublicNo: string;
  paidAt: string;
  currency: 'ILS';
  payer: { email: string; name?: string };
  providerRef?: string;
  productName?: string;
  brand?: ReceiptBrand;
  governmentFees: ReceiptSection<'government_fee'>;
  serviceFees: ReceiptSection<'service_fee'>;
  totalMinor: number;
  /** True when any part of the VAT treatment is still waiting for the accountant. */
  pendingAccountant: boolean;
  notices: string[];
}

export const PRIVATE_SERVICE_NOTICE =
  'is a private service. It is not a government website and does not issue visas. The destination government decides every application.';

const line = (max: number) => z.string().trim().min(1).max(max).refine(isSingleLine, { error: 'must be one line of text with no control characters' });
const travelerLabel = z
  .string()
  .max(60)
  .regex(/^(Traveler \d{1,2}|\p{L}[\p{L} .'-]*)$/u, { error: 'a traveler label is "Traveler <n>" or letters only' });

const inputSchema = z.strictObject({
  order: z.strictObject({
    publicNo: orderPublicNoSchema,
    paidAt: z.iso.datetime({ offset: true }),
    payerEmail: z.email(),
    payerName: line(200).optional(),
    providerRef: line(120).optional(),
    productName: line(120).optional(),
  }),
  lines: z.array(chargeLineSchema),
  vat: z.object({
    ratePct: z
      .number()
      .min(0)
      .max(100)
      .refine((r) => Math.abs(r * 100 - Math.round(r * 100)) < 1e-9, { error: 'ratePct may have at most two decimals' }),
    appliesToServiceFee: z.boolean().nullable(),
    appliesToGovernmentFee: z.boolean().nullable(),
  }),
  brand: z
    .object({
      name: line(120),
      legalName: line(200),
      companyNumber: line(60),
      address: line(300),
      supportEmail: line(200),
      domain: line(200).optional(),
    })
    .optional(),
  travelerLabels: z.record(travelerRefSchema, travelerLabel).optional(),
});

/**
 * VAT contained in a VAT-inclusive amount. Integer arithmetic throughout: the rate is taken in hundredths
 * of a percent and the division rounds half up to the minor unit.
 */
export function vatIncludedIn(grossMinor: number, ratePct: number): number {
  const rate = BigInt(Math.round(ratePct * 100));
  const denominator = 10000n + rate;
  return Number((BigInt(grossMinor) * rate * 2n + denominator) / (denominator * 2n));
}

const JERUSALEM_DATE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long', year: 'numeric' });
/** The calendar date of an instant in Israel, for example "1 December 2026". */
export function formatPaidDate(isoInstant: string): string {
  return JERUSALEM_DATE.format(new Date(isoInstant));
}

function sectionVat(total: number, applies: boolean | null, ratePct: number, what: string): ReceiptVat {
  if (applies === null) {
    return {
      treatment: 'pending_accountant',
      pendingAccountant: true,
      ratePct: null,
      vatMinor: null,
      netMinor: null,
      note: `VAT treatment of the ${what} is pending the accountant's confirmation. No VAT figure is shown for it.`,
    };
  }
  if (!applies) {
    return { treatment: 'none', pendingAccountant: false, ratePct: null, vatMinor: null, netMinor: null, note: `No VAT is charged on the ${what}.` };
  }
  const vatMinor = vatIncludedIn(total, ratePct);
  return {
    treatment: 'included',
    pendingAccountant: false,
    ratePct,
    vatMinor,
    netMinor: total - vatMinor,
    note: `The ${what} includes VAT at ${ratePct}%.`,
  };
}

/**
 * Builds the receipt structure. Government fee lines and service fee lines go into separate sections and
 * are never merged. Throws when the lines break the two-fee rule or the input is malformed.
 */
export function buildReceipt(rawInput: BuildReceiptInput): Receipt {
  const parsed = inputSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new Error(`Invalid receipt input: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  // Everything below is built from the validated copy, never from the raw input.
  const input = parsed.data;
  const problems = feeLineProblems(input.lines);
  if (problems.length) throw new Error(`Invalid receipt lines: ${problems.join('; ')}`);

  const labels = new Map<string, string>();
  for (const line of input.lines) {
    if (!labels.has(line.travelerRef)) {
      labels.set(line.travelerRef, input.travelerLabels?.[line.travelerRef] ?? `Traveler ${labels.size + 1}`);
    }
  }
  const pick = <K extends FeeKind>(kind: K) =>
    input.lines
      .filter((l) => l.kind === kind)
      .map((l) => ({
        kind,
        travelerRef: l.travelerRef,
        travelerLabel: labels.get(l.travelerRef)!,
        description: l.description,
        amountMinor: l.amountMinor,
        ...(l.original ? { original: l.original } : {}),
      }));

  const governmentLines = pick('government_fee');
  const serviceLines = pick('service_fee');
  const governmentTotal = totalMinor(governmentLines);
  const serviceTotal = totalMinor(serviceLines);
  const governmentVat = sectionVat(governmentTotal, input.vat.appliesToGovernmentFee, input.vat.ratePct, 'government fee');
  const serviceVat = sectionVat(serviceTotal, input.vat.appliesToServiceFee, input.vat.ratePct, 'service fee');

  const notices = [
    'This is a payment confirmation, not a tax invoice.',
    'The government fee is passed on to the destination government. The service fee is what we charge for preparing and filing the application.',
  ];
  if (governmentVat.pendingAccountant) notices.push(governmentVat.note);
  if (serviceVat.pendingAccountant) notices.push(serviceVat.note);
  if (input.brand) notices.push(`${input.brand.name} ${PRIVATE_SERVICE_NOTICE}`);
  else notices.push(`This service ${PRIVATE_SERVICE_NOTICE}`);

  return {
    documentKind: 'payment_confirmation',
    isTaxInvoice: false,
    orderPublicNo: input.order.publicNo,
    paidAt: input.order.paidAt,
    currency: 'ILS',
    payer: { email: input.order.payerEmail, ...(input.order.payerName ? { name: input.order.payerName } : {}) },
    ...(input.order.providerRef ? { providerRef: input.order.providerRef } : {}),
    ...(input.order.productName ? { productName: input.order.productName } : {}),
    ...(input.brand ? { brand: input.brand } : {}),
    governmentFees: { kind: 'government_fee', title: 'Government fee', lines: governmentLines, totalMinor: governmentTotal, vat: governmentVat },
    serviceFees: { kind: 'service_fee', title: 'Service fee', lines: serviceLines, totalMinor: serviceTotal, vat: serviceVat },
    totalMinor: governmentTotal + serviceTotal,
    pendingAccountant: governmentVat.pendingAccountant || serviceVat.pendingAccountant,
    notices,
  };
}

function originalText(line: ReceiptLine): string | null {
  if (!line.original) return null;
  const o = line.original;
  return `Official fee ${formatMinor(o.amountMinor, o.currency)} at ${o.fxRate} (${o.fxSource}, ${o.fxDate})`;
}

function vatLines(vat: ReceiptVat): string[] {
  if (vat.treatment === 'included') {
    return [`Of which VAT (${vat.ratePct}%): ${formatMinor(vat.vatMinor!, 'ILS')}`, `Before VAT: ${formatMinor(vat.netMinor!, 'ILS')}`];
  }
  if (vat.treatment === 'pending_accountant') return ['VAT: pending accountant confirmation'];
  return ['VAT: none charged on this fee'];
}

export function renderReceiptText(receipt: Receipt): string {
  const out: string[] = [];
  out.push(`Payment confirmation (not a tax invoice)`);
  out.push(`Order ${receipt.orderPublicNo}${receipt.productName ? `: ${receipt.productName}` : ''}`);
  out.push(`Paid: ${formatPaidDate(receipt.paidAt)} (Israel time)`);
  out.push(`Paid by: ${receipt.payer.name ? `${receipt.payer.name}, ` : ''}${receipt.payer.email}`);
  if (receipt.providerRef) out.push(`Payment reference: ${receipt.providerRef}`);
  for (const section of [receipt.governmentFees, receipt.serviceFees]) {
    out.push('', section.title.toUpperCase());
    for (const line of section.lines) {
      out.push(`  ${line.travelerLabel}: ${line.description}  ${formatMinor(line.amountMinor, 'ILS')}`);
      const original = originalText(line);
      if (original) out.push(`    ${original}`);
    }
    out.push(`  ${section.title} total: ${formatMinor(section.totalMinor, 'ILS')}`);
    for (const v of vatLines(section.vat)) out.push(`  ${v}`);
  }
  out.push('', `Total paid: ${formatMinor(receipt.totalMinor, 'ILS')}`, '');
  for (const notice of receipt.notices) out.push(notice);
  if (receipt.brand) {
    const b = receipt.brand;
    out.push('', `${b.legalName}, company number ${b.companyNumber}`, b.address, b.supportEmail);
  }
  return `${out.join('\n')}\n`;
}

/** A plain HTML fragment (no styles, no scripts) with one table per fee section. */
export function renderReceiptHtml(receipt: Receipt): string {
  const e = escapeHtml;
  const section = (s: Receipt['governmentFees'] | Receipt['serviceFees']) => {
    const rows = s.lines
      .map((line) => {
        const original = originalText(line);
        return `<tr><td>${e(line.travelerLabel)}: ${e(line.description)}${original ? `<br><small>${e(original)}</small>` : ''}</td><td align="right">${e(formatMinor(line.amountMinor, 'ILS'))}</td></tr>`;
      })
      .join('');
    const vat = vatLines(s.vat)
      .map((v) => `<tr><td colspan="2"><small>${e(v)}</small></td></tr>`)
      .join('');
    return `<section data-fee-kind="${s.kind}"><h2>${e(s.title)}</h2><table><tbody>${rows}</tbody><tfoot><tr><th scope="row" align="left">${e(s.title)} total</th><td align="right">${e(formatMinor(s.totalMinor, 'ILS'))}</td></tr>${vat}</tfoot></table></section>`;
  };
  const brand = receipt.brand
    ? `<footer><p>${e(receipt.brand.legalName)}, company number ${e(receipt.brand.companyNumber)}<br>${e(receipt.brand.address)}<br>${e(receipt.brand.supportEmail)}</p></footer>`
    : '';
  return `<article class="receipt">
<h1>Payment confirmation</h1>
<p><small>Not a tax invoice</small></p>
<p>Order ${e(receipt.orderPublicNo)}${receipt.productName ? `: ${e(receipt.productName)}` : ''}<br>Paid: <time datetime="${e(receipt.paidAt)}">${e(formatPaidDate(receipt.paidAt))}</time> (Israel time)<br>Paid by: ${receipt.payer.name ? `${e(receipt.payer.name)}, ` : ''}${e(receipt.payer.email)}${receipt.providerRef ? `<br>Payment reference: ${e(receipt.providerRef)}` : ''}</p>
${section(receipt.governmentFees)}
${section(receipt.serviceFees)}
<p><strong>Total paid: ${e(formatMinor(receipt.totalMinor, 'ILS'))}</strong></p>
${receipt.notices.map((n) => `<p>${e(n)}</p>`).join('\n')}
${brand}
</article>
`;
}
