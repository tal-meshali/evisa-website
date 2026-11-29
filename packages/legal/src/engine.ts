import type { LegalParams, PendingItem, PendingOwner, SubProcessorRole } from './params';

export const DRAFT_BANNER = 'Draft, not reviewed by a lawyer';
export const DRAFT_BANNER_DETAIL =
  'This text is a working draft. It is not legal or tax advice and must be reviewed by a lawyer (and, for tax wording, an accountant) before it is published.';

export class Ctx {
  readonly pending: PendingItem[] = [];
  constructor(readonly p: LegalParams) {}

  /** Leaves a visible token in the text and records it. */
  pend(owner: PendingOwner, what: string): string {
    const token = `[PENDING ${owner.toUpperCase()}: ${what}]`;
    this.note(token, owner, what);
    return token;
  }

  note(token: string, owner: PendingOwner, what: string) {
    if (!this.pending.some((i) => i.token === token)) this.pending.push({ token, owner, what });
  }

  /** A text value, or a pending token when it is missing or is itself a bracketed placeholder. */
  text(value: string | null | undefined, owner: PendingOwner, what: string): string {
    if (value === null || value === undefined || value.trim() === '') return this.pend(owner, what);
    const clean = value.trim();
    for (const match of clean.matchAll(/\[[^\]\n]+\]/g)) this.note(match[0], owner, what);
    return clean;
  }

  number(value: number | null | undefined, owner: PendingOwner, what: string): string {
    if (value === null || value === undefined || !Number.isFinite(value) || value < 0) return this.pend(owner, what);
    return String(value);
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
}

const days = (n: string) => (n === '1' ? '1 day' : `${n} days`);
const years = (n: string) => (n === '1' ? '1 year' : `${n} years`);

const CURRENCY_NAMES: Record<string, string> = { ILS: 'Israeli new shekels (ILS)' };

const SUB_PROCESSOR_ROWS: { role: SubProcessorRole; purpose: string; handles: string }[] = [
  { role: 'gateway', purpose: 'Payment gateway', handles: 'Card payment on its own page; payer email; order number and amounts. We never see or store card numbers.' },
  { role: 'invoicing', purpose: 'Invoicing', handles: 'Payer name and email, order number, the two fee lines.' },
  { role: 'hosting', purpose: 'Hosting and database', handles: 'All application data, encrypted.' },
  { role: 'storage', purpose: 'File storage', handles: 'Passport scans, photos and government decision files, encrypted.' },
  { role: 'email', purpose: 'Email delivery', handles: 'Email address and the status emails. No passport data is sent by email.' },
];

type Resolver = (c: Ctx) => string;

/** Every `[TOKEN]` a template may use. A token that is not here is a bug and makes rendering throw. */
export const RESOLVERS: Record<string, Resolver> = {
  BRAND_NAME: (c) => {
    if (c.p.brand.placeholder) c.note(c.p.brand.name, 'tal', 'brand name is a placeholder (decision 7)');
    return c.text(c.p.brand.name, 'tal', 'brand name (decision 7)');
  },
  LEGAL_NAME: (c) => c.text(c.p.brand.legalName, 'tal', 'registered company name (decisions 1 and 7)'),
  COMPANY_NUMBER: (c) => c.text(c.p.brand.companyNumber, 'tal', 'company number (decisions 1 and 7)'),
  ADDRESS: (c) => c.text(c.p.brand.address, 'tal', 'registered address (decision 7)'),
  SUPPORT_EMAIL: (c) => c.text(c.p.brand.supportEmail, 'tal', 'support email address (decision 7)'),
  DOMAIN: (c) => c.text(c.p.brand.domain, 'tal', 'site domain (decision 7)'),
  LAST_UPDATED: (c) => (c.p.lastUpdated ? longDate(c.p.lastUpdated) : c.pend('app', 'last updated date')),

  RETENTION_TRIP: (c) => days(c.number(c.p.retention.afterTripEndDays, 'tal', 'days kept after the trip ends (decision 5)')),
  RETENTION_REFUSAL: (c) => days(c.number(c.p.retention.afterRefusalDays, 'tal', 'days kept after a refusal (decision 5)')),
  RETENTION_DRAFT: (c) => days(c.number(c.p.retention.unpaidDraftDays, 'tal', 'days an unpaid draft is kept (decision 5)')),
  RETENTION_RECORD: (c) => years(c.number(c.p.retention.accountingRecordYears, 'tal', 'years the accounting record is kept (decision 5)')),

  CURRENCY: (c) => CURRENCY_NAMES[c.p.chargeCurrency] ?? c.text(c.p.chargeCurrency, 'tal', 'charge currency'),
  VAT_RATE: (c) => `${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%`,
  VAT_SERVICE: (c) =>
    c.p.vat.appliesToServiceFee
      ? `The service fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`
      : 'No VAT is charged on the service fee.',
  VAT_GOVERNMENT: (c) =>
    c.p.vat.appliesToGovernmentFee === null
      ? c.pend('accountant', 'how VAT applies to the government fee we pass on, and which document covers it')
      : c.p.vat.appliesToGovernmentFee
        ? `The government fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`
        : 'The government fee is passed on at cost and no VAT is added to it.',

  REFUND_GOV_REFUSAL: (c) => {
    switch (c.p.refunds.onGovernmentRefusal) {
      case 'service_fee_kept_one_free_refiling_if_fixable': {
        const who =
          c.p.refilingGovernmentFee === 'we_pay'
            ? 'We pay the government fee for that second filing.'
            : c.p.refilingGovernmentFee === 'traveler_pays'
              ? 'If the government charges its fee again for the second filing, you pay that government fee.'
              : c.pend('tal', 'who pays the government fee of the free refiling (decision 4)');
        return `We keep the service fee, because the work of checking and filing was done. When the reason for the refusal is something that can be fixed, we file the application again once with no second service fee. ${who}`;
      }
      case 'service_fee_refunded':
        return 'We refund the service fee.';
      case 'service_fee_kept':
        return 'We keep the service fee, because the work of checking and filing was done.';
      default:
        return c.pend('tal', `refund rule on government refusal "${c.p.refunds.onGovernmentRefusal}" has no wording yet (decision 4)`);
    }
  },
  REFUND_OUR_ERROR: (c) => {
    switch (c.p.refunds.onOurError) {
      case 'full_refund':
        return 'We refund both the government fee and the service fee in full.';
      case 'full_refund_or_free_refiling':
        return 'You choose: we refund both the government fee and the service fee in full, or we file again at our own cost, including the government fee.';
      default:
        return c.pend('tal', `refund rule for our error "${c.p.refunds.onOurError}" has no wording yet (decision 4)`);
    }
  },
  FEE_CHANGE_PCT: (c) => `${c.number(c.p.refunds.absorbGovernmentFeeChangeUpToPct, 'tal', 'government fee change we absorb, in percent (decision 4)')}%`,
  CANCEL_BEFORE_FILING: (c) => c.text(c.p.cancellation?.beforeFiling, 'lawyer', 'what is refunded when the customer cancels before filing, including any cancellation fee'),
  CANCEL_AFTER_FILING: (c) => c.text(c.p.cancellation?.afterFiling, 'lawyer', 'what, if anything, is refunded when the customer cancels after filing'),

  PASSPORTS_SERVED: (c) =>
    c.p.passportsServed && c.p.passportsServed.length
      ? c.p.passportsServed.join(', ')
      : c.pend('tal', 'which passports we serve at launch (decision 6)'),
  HOSTING_REGION: (c) => c.text(c.p.hostingRegion, 'tal', 'where the data is hosted (decision 9, lawyer to confirm transfer rules)'),
  APPLICATION_EMAIL: (c) =>
    c.p.applicationEmail === 'agency_mailbox'
      ? 'Some government portals send a confirmation link or a one-time code to the email address on the application. So that our agent can complete the filing, we put an email address that we operate for your order on the government application, not your own. Messages the government sends to that address are read by our staff only to complete and follow your application, and we pass on to you anything you need.'
      : c.p.applicationEmail === 'traveler_email'
        ? 'We put your own email address on the government application. Some government portals send a confirmation link or a one-time code to that address; when that happens we ask you to pass it to us so our agent can complete the filing.'
        : c.pend('tal', 'which email address is used on government applications (decision 3)'),
  PRIVACY_OFFICER: (c) =>
    c.p.privacyOfficer
      ? `${c.text(c.p.privacyOfficer.name, 'lawyer', 'privacy officer name')}, ${c.text(c.p.privacyOfficer.email, 'lawyer', 'privacy officer email')}`
      : c.pend('lawyer', 'privacy officer name and contact, and whether one is required'),
  RESPONSE_DAYS: (c) => days(c.number(c.p.dataRequestResponseDays, 'lawyer', 'days within which we answer a data request')),
  GOVERNING_LAW: (c) => c.text(c.p.governingLawAndCourts, 'lawyer', 'governing law and courts'),
  LIABILITY_CLAUSE: (c) => c.text(c.p.liabilityClause, 'lawyer', 'liability clause'),
  PRIVACY_URL: (c) => c.p.privacyPolicyUrl ?? '/legal/privacy',

  SUB_PROCESSOR_TABLE: (c) => {
    const rows = SUB_PROCESSOR_ROWS.map(({ role, purpose, handles }) => {
      const entry = c.p.subProcessors?.[role];
      const name = entry ? c.text(entry.name, 'tal', `${purpose.toLowerCase()} provider`) : c.pend('tal', `${purpose.toLowerCase()} provider: to be chosen`);
      const location = entry ? c.text(entry.location, 'tal', `${purpose.toLowerCase()} provider location`) : 'To be chosen';
      return `| ${purpose} | ${name} | ${location} | ${handles} |`;
    });
    return ['| Purpose | Provider | Location | What it handles |', '|---|---|---|---|', ...rows].join('\n');
  },
  DIY_TABLE: (c) => {
    if (!c.p.countries || c.p.countries.length === 0) return c.pend('app', 'table of destinations with the official application link, from the country configs');
    const rows = c.p.countries.map(
      (k) =>
        `| ${k.name} | ${k.governmentFeeText ?? 'Shown on the country page'} | ${k.serviceFeeText ?? 'Shown on the country page'} | <${c.text(k.officialUrl, 'app', `official application link for ${k.name}`)}> |`,
    );
    return ['| Destination | Government fee | Our service fee | Apply yourself on the official site |', '|---|---|---|---|', ...rows].join('\n');
  },

  ACCESSIBILITY_STANDARD: (c) => c.text(c.p.accessibility?.standard, 'lawyer', 'the accessibility standard and level we state, and whether Israeli accessibility rules apply to us'),
  ACCESSIBILITY_REVIEWED: (c) =>
    c.p.accessibility?.lastReviewed ? longDate(c.p.accessibility.lastReviewed) : c.pend('tal', 'date of the last accessibility review'),
  ACCESSIBILITY_CONTACT: (c) => c.text(c.p.accessibility?.contactEmail ?? c.p.brand.supportEmail, 'tal', 'accessibility contact'),
  ACCESSIBILITY_LIMITATIONS: (c) =>
    c.p.accessibility?.knownLimitations
      ? c.p.accessibility.knownLimitations.length
        ? c.p.accessibility.knownLimitations.map((l) => `- ${l}`).join('\n')
        : '- None known at the last review.'
      : `- ${c.pend('tal', 'known accessibility limitations, after the first review')}`,

  INCIDENT_LEAD: (c) => c.text(c.p.incident?.leadName, 'tal', 'incident lead name'),
  INCIDENT_LEAD_CONTACT: (c) => c.text(c.p.incident?.leadContact, 'tal', 'incident lead phone and email'),
  LAWYER_CONTACT: (c) => c.text(c.p.incident?.lawyerContact, 'tal', 'privacy lawyer contact (decision 1)'),
};

const TOKEN = /\[([A-Z][A-Z0-9_]*)\]/g;

/** Fills every `[TOKEN]` in a template. Throws on a token with no resolver. */
export function fill(template: string, ctx: Ctx): string {
  return template.replace(TOKEN, (_match, name: string) => {
    const resolver = RESOLVERS[name];
    if (!resolver) throw new Error(`Legal template uses unknown token [${name}]`);
    return resolver(ctx);
  });
}

/** Bracketed tokens left in a rendered text: `[PENDING ...]` items and placeholder values passed in. Markdown links are not tokens. */
export function findUnresolved(markdown: string): string[] {
  return [...new Set([...markdown.matchAll(/\[[^\]\n]*\](?!\()/g)].map((m) => m[0]))];
}

/** Small stable content hash (FNV-1a, 32 bit), so a consent record can say which text was shown. */
export function contentHash(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function bannerMarkdown(internal: boolean): string {
  return `> **${DRAFT_BANNER}.** ${DRAFT_BANNER_DETAIL}${internal ? ' Internal document: do not publish.' : ''}`;
}
