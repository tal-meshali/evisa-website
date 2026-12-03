import { createHash } from 'node:crypto';
import type { ApprovalKey, LegalParams, PendingItem, PendingOwner, SubProcessorRole } from './params';

export const DRAFT_BANNER = 'Draft, not reviewed by a lawyer';
export const DRAFT_BANNER_DETAIL =
  'This text is a working draft. It is not legal or tax advice and must be reviewed by a lawyer (and, for tax wording, an accountant) before it is published.';

export type ConfirmGroup = 'retention' | 'refunds' | 'vat' | 'marketsServed';
const CONFIRM_GROUPS: Record<ConfirmGroup, { owner: PendingOwner; what: string }> = {
  retention: { owner: 'tal', what: 'confirm the retention periods: plan default, not yet decided (decision 5)' },
  refunds: { owner: 'tal', what: 'confirm the refund rules and the fee-change threshold: plan default, not yet decided (decision 4)' },
  vat: { owner: 'accountant', what: 'confirm the VAT rate, that prices include VAT, and how VAT applies to this fee (decision 1)' },
  marketsServed: { owner: 'tal', what: 'confirm who the service is offered to: plan default, not yet decided (decision 6)' },
};

/**
 * Sentences that state a legal position or a commitment nobody has agreed. Each stays a pending item
 * until the approved wording is passed in `params.approved`. `draft` is the sentence the plan supports,
 * shown with a marker until it is approved.
 */
export const APPROVAL_ITEMS: Record<ApprovalKey, { owner: PendingOwner; what: string; draft?: string }> = {
  legallyRequired: { owner: 'lawyer', what: 'whether the traveler is legally required to give this data, and the wording of that statement' },
  minimumAge: { owner: 'lawyer', what: 'minimum age to place an order' },
  governmentFeeAfterRefusal: { owner: 'lawyer', what: 'whether a government fee already paid is refunded after a refusal (Tal decides the rule, lawyer the wording)' },
  duplicatePayment: { owner: 'tal', what: 'what is refunded when a customer pays twice (decision 4)' },
  limitedRecordDeletion: { owner: 'lawyer', what: 'whether a deletion request can be refused for the limited record before its period ends' },
  termsVersion: { owner: 'lawyer', what: 'which version of the terms applies to an order after the terms change' },
  privacyLawFraming: {
    owner: 'lawyer',
    what: "confirm the law's name, the Amendment 13 date and that these data count as especially sensitive",
    draft:
      'We handle personal data under the Israeli Privacy Protection Law, including its Amendment 13, which has been in force since 14 August 2025. We treat passport scans, photos and the answers you give for a visa form as especially sensitive data and protect them accordingly.',
  },
  refundMethod: { owner: 'tal', what: 'how refunds are paid and how long they take, once the payment gateway is chosen (decision 2)' },
  subProcessorUpdates: { owner: 'tal', what: 'whether we commit to updating this page before a new provider starts' },
  specialCategoryData: {
    owner: 'lawyer',
    what: 'confirm explicit consent as the basis for religion and health answers (Amendment 13; GDPR art. 9 for EU residents), consent given for another traveler or a child, and withdrawal',
    draft:
      'Some destination forms ask about religion (Vietnam) or health (the COVID-19 vaccination question of Sri Lanka). These are especially sensitive data. We ask them only because that government\'s form does, and only after you agree for each traveler. We use the answer only to fill in that government\'s form, keep it encrypted with the other answers and delete it on the same schedule. If you do not agree we cannot file that application, and you can stop without applying.',
  },
};
const APPROVAL_TOKENS: Record<string, ApprovalKey> = {
  APPROVED_LEGALLY_REQUIRED: 'legallyRequired',
  APPROVED_MINIMUM_AGE: 'minimumAge',
  APPROVED_GOVERNMENT_FEE_AFTER_REFUSAL: 'governmentFeeAfterRefusal',
  APPROVED_DUPLICATE_PAYMENT: 'duplicatePayment',
  APPROVED_LIMITED_RECORD_DELETION: 'limitedRecordDeletion',
  APPROVED_TERMS_VERSION: 'termsVersion',
  APPROVED_PRIVACY_LAW_FRAMING: 'privacyLawFraming',
  APPROVED_REFUND_METHOD: 'refundMethod',
  APPROVED_SUB_PROCESSOR_UPDATES: 'subProcessorUpdates',
  APPROVED_SPECIAL_CATEGORY_DATA: 'specialCategoryData',
};

function approval(c: Ctx, key: ApprovalKey): string {
  const item = APPROVAL_ITEMS[key];
  const given = c.p.approved?.[key];
  if (typeof given === 'string' && given.trim() !== '') return c.text(given, item.owner, item.what);
  if (given === true && item.draft) return item.draft;
  return item.draft ? `${item.draft} ${c.pend(item.owner, item.what)}` : c.pend(item.owner, item.what);
}

/** Text that goes into a markdown table cell or beside markup: no cell breaks, no raw HTML. */
function cell(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;').trim();
}

function httpUrl(value: string | null | undefined): string | null {
  if (!value || /[\s<>"'`|\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? value : null;
  } catch {
    return null;
  }
}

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

  /** A non-negative number, or a pending token. `wholeOnly` refuses fractions (days and years are whole). */
  number(value: number | null | undefined, owner: PendingOwner, what: string, wholeOnly = false): string {
    if (value === null || value === undefined || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return this.pend(owner, what);
    if (wholeOnly && !Number.isInteger(value)) return this.pend(owner, `${what}: must be a whole number`);
    return String(value);
  }

  /**
   * Appends a visible marker to a value that comes from an unconfirmed policy group, and lists it.
   * A value that is already a pending token is left alone.
   */
  unconfirmed(group: ConfirmGroup, text: string): string {
    // A value that is nothing but a pending token (optionally with its unit) is already open.
    if (this.p.confirmed?.[group] === true || /^\[PENDING [^\]]*\]( days| years)?%?$/.test(text)) return text;
    const { owner, what } = CONFIRM_GROUPS[group];
    return `${text} ${this.pend(owner, what)}`;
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

  RETENTION_TRIP: (c) => c.unconfirmed('retention', days(c.number(c.p.retention.afterTripEndDays, 'tal', 'days kept after the trip ends (decision 5)', true))),
  RETENTION_REFUSAL: (c) => c.unconfirmed('retention', days(c.number(c.p.retention.afterRefusalDays, 'tal', 'days kept after a refusal (decision 5)', true))),
  RETENTION_DRAFT: (c) => c.unconfirmed('retention', days(c.number(c.p.retention.unpaidDraftDays, 'tal', 'days an unpaid draft is kept (decision 5)', true))),
  RETENTION_RECORD: (c) => c.unconfirmed('retention', years(c.number(c.p.retention.accountingRecordYears, 'tal', 'years the accounting record is kept (decision 5)', true))),

  // ILS is a ground rule. Any other value has no wording and is left open instead of printed as fact.
  CURRENCY: (c) => CURRENCY_NAMES[c.p.chargeCurrency] ?? c.pend('tal', 'charge currency is not ILS: no wording exists for another currency'),
  VAT_RATE: (c) => c.unconfirmed('vat', `${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%`),
  VAT_SERVICE: (c) =>
    c.p.vat.appliesToServiceFee === null || c.p.vat.appliesToServiceFee === undefined
      ? c.pend('accountant', 'how VAT applies to the service fee')
      : c.unconfirmed(
          'vat',
          c.p.vat.appliesToServiceFee
            ? `The service fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`
            : 'No VAT is charged on the service fee.',
        ),
  VAT_GOVERNMENT: (c) =>
    c.p.vat.appliesToGovernmentFee === null || c.p.vat.appliesToGovernmentFee === undefined
      ? c.pend('accountant', 'how VAT applies to the government fee we pass on, and which document covers it')
      : c.unconfirmed(
          'vat',
          c.p.vat.appliesToGovernmentFee
            ? `The government fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`
            : 'The government fee is passed on at cost and no VAT is added to it.',
        ),

  REFUND_GOV_REFUSAL: (c) => c.unconfirmed('refunds', refundOnRefusal(c)),
  REFUND_OUR_ERROR: (c) => c.unconfirmed('refunds', refundOnOurError(c)),
  __REFUSAL__: (c) => {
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
  __OUR_ERROR__: (c) => {
    switch (c.p.refunds.onOurError) {
      case 'full_refund':
        return 'We refund both the government fee and the service fee in full.';
      case 'full_refund_or_free_refiling':
        return 'You choose: we refund both the government fee and the service fee in full, or we file again at our own cost, including the government fee.';
      default:
        return c.pend('tal', `refund rule for our error "${c.p.refunds.onOurError}" has no wording yet (decision 4)`);
    }
  },
  FEE_CHANGE_PCT: (c) => c.unconfirmed('refunds', `${c.number(c.p.refunds.absorbGovernmentFeeChangeUpToPct, 'tal', 'government fee change we absorb, in percent (decision 4)')}%`),
  CANCEL_BEFORE_FILING: (c) => c.text(c.p.cancellation?.beforeFiling, 'lawyer', 'what is refunded when the customer cancels before filing, including any cancellation fee'),
  CANCEL_AFTER_FILING: (c) => c.text(c.p.cancellation?.afterFiling, 'lawyer', 'what, if anything, is refunded when the customer cancels after filing'),

  PASSPORTS_SERVED: (c) =>
    c.p.passportsServed && c.p.passportsServed.length
      ? c.unconfirmed('marketsServed', c.p.passportsServed.map(cell).join(', '))
      : c.pend('tal', 'which passports we serve at launch (decision 6)'),
  EU_STATEMENT: (c) =>
    c.p.notDirectedAtEu === true
      ? c.unconfirmed('marketsServed', 'It is not directed at people in the European Union.')
      : c.p.notDirectedAtEu === false
        ? ''
        : c.pend('tal', 'whether the service is directed at people in the European Union, and whether the policy may say so (decision 6)'),
  HOSTING_REGION: (c) => c.text(c.p.hostingRegion, 'tal', 'where the data is hosted (decision 9, lawyer to confirm transfer rules)'),
  APPLICATION_EMAIL: (c) =>
    c.p.applicationEmail === 'agency_mailbox'
      ? 'Some government portals send a confirmation link or a one-time code to the email address on the application. So that our agent can complete the filing, we put an email address that we operate for your order on the government application, not your own. Messages the government sends to that address are read by our systems and staff only to complete and follow your application: we use the confirmation links and one-time codes in them to continue the application on your behalf, as you authorise at checkout, and we pass on to you anything you need.'
      : c.p.applicationEmail === 'traveler_email'
        ? 'We put your own email address on the government application. Some government portals send a confirmation link or a one-time code to that address; when that happens we ask you to pass it to us so our agent can complete the filing.'
        : c.pend('tal', 'which email address is used on government applications (decision 3)'),
  PRIVACY_OFFICER: (c) =>
    c.p.privacyOfficer
      ? `${c.text(c.p.privacyOfficer.name, 'lawyer', 'privacy officer name')}, ${c.text(c.p.privacyOfficer.email, 'lawyer', 'privacy officer email')}`
      : c.pend('lawyer', 'privacy officer name and contact, and whether one is required'),
  RESPONSE_DAYS: (c) => days(c.number(c.p.dataRequestResponseDays, 'lawyer', 'days within which we answer a data request', true)),
  GOVERNING_LAW: (c) => c.text(c.p.governingLawAndCourts, 'lawyer', 'governing law and courts'),
  LIABILITY_CLAUSE: (c) => c.text(c.p.liabilityClause, 'lawyer', 'liability clause'),
  PRIVACY_URL: (c) => privacyUrl(c),

  SUB_PROCESSOR_TABLE: (c) => {
    const rows = SUB_PROCESSOR_ROWS.map(({ role, purpose, handles }) => {
      const entry = c.p.subProcessors?.[role];
      const name = entry ? cell(c.text(entry.name, 'tal', `${purpose.toLowerCase()} provider`)) : c.pend('tal', `${purpose.toLowerCase()} provider: to be chosen`);
      const location = entry ? cell(c.text(entry.location, 'tal', `${purpose.toLowerCase()} provider location`)) : 'To be chosen';
      return `| ${purpose} | ${name} | ${location} | ${handles} |`;
    });
    return ['| Purpose | Provider | Location | What it handles |', '|---|---|---|---|', ...rows].join('\n');
  },
  DIY_TABLE: (c) => {
    if (!c.p.countries || c.p.countries.length === 0) return c.pend('app', 'table of destinations with the official application link, from the country configs');
    const rows = c.p.countries.map((k) => {
      const name = cell(k.name);
      const url = httpUrl(k.officialUrl);
      const link = url ? `<${url}>` : c.pend('app', `official application link for ${name.replace(/[\[\]]/g, '')}: missing or not an http(s) address`);
      return `| ${name} | ${cell(k.governmentFeeText ?? 'Shown on the country page')} | ${cell(k.serviceFeeText ?? 'Shown on the country page')} | ${link} |`;
    });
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

for (const [token, key] of Object.entries(APPROVAL_TOKENS)) RESOLVERS[token] = (c) => approval(c, key);

function refundOnRefusal(c: Ctx): string {
  return RESOLVERS.__REFUSAL__!(c);
}
function refundOnOurError(c: Ctx): string {
  return RESOLVERS.__OUR_ERROR__!(c);
}
function privacyUrl(c: Ctx): string {
  const given = c.p.privacyPolicyUrl;
  if (given === null || given === undefined) return '/legal/privacy';
  return /^\/(?!\/)[^\s<>"'`]*$/.test(given) || httpUrl(given) ? given : c.pend('app', 'privacy policy address: must be a path starting with "/" or an http(s) address');
}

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

/** SHA-256 of a text, hex. Stored with a consent record to prove which wording was shown. */
export function contentHash(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

export function bannerMarkdown(internal: boolean): string {
  return `> **${DRAFT_BANNER}.** ${DRAFT_BANNER_DETAIL}${internal ? ' Internal document: do not publish.' : ''}`;
}
