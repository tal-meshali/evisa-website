import { createHash } from 'node:crypto';
import type { ApprovalKey, LegalParams, PendingItem, PendingOwner, SubProcessorRole } from './params';

export const DRAFT_BANNER = 'Draft, not reviewed by a lawyer';
export const DRAFT_BANNER_DETAIL =
  'This text is a working draft. It is not legal or tax advice and must be reviewed by a lawyer (and, for tax wording, an accountant) before it is published.';

export const DRAFT_BANNER_HE = 'טיוטה, לא נבדקה על ידי עורך דין';
export const DRAFT_BANNER_DETAIL_HE =
  'הטקסט הזה הוא טיוטת עבודה. הוא אינו ייעוץ משפטי או ייעוץ מס, ועורך דין (ולנוסח בענייני מס גם רואה חשבון) חייב לבדוק אותו לפני שהוא מתפרסם.';

/** Language of a rendered text. Internal documents exist in English only. */
export type LegalLocale = 'en' | 'he';

export function draftBanner(locale: LegalLocale): { banner: string; detail: string } {
  return locale === 'he' ? { banner: DRAFT_BANNER_HE, detail: DRAFT_BANNER_DETAIL_HE } : { banner: DRAFT_BANNER, detail: DRAFT_BANNER_DETAIL };
}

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
 * shown with a marker until it is approved, and `draftHe` its Hebrew.
 */
export const APPROVAL_ITEMS: Record<ApprovalKey, { owner: PendingOwner; what: string; draft?: string; draftHe?: string }> = {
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
    draftHe:
      'אנחנו מטפלים במידע אישי לפי חוק הגנת הפרטיות הישראלי, כולל תיקון 13 שלו, שבתוקף מאז 14 באוגוסט 2025. אנחנו מתייחסים לסריקות דרכון, לתמונות ולתשובות שאתם נותנים לטופס ויזה כמידע רגיש במיוחד ומגינים עליהם בהתאם.',
  },
  refundMethod: { owner: 'tal', what: 'how refunds are paid and how long they take, once the payment gateway is chosen (decision 2)' },
  subProcessorUpdates: { owner: 'tal', what: 'whether we commit to updating this page before a new provider starts' },
  specialCategoryData: {
    owner: 'lawyer',
    what: 'confirm explicit consent as the basis for religion and health answers (Amendment 13; GDPR art. 9 for EU residents), consent given for another traveler or a child, and withdrawal',
    draft:
      'Some destination forms ask about religion (Vietnam) or health (the COVID-19 vaccination question of Sri Lanka). These are especially sensitive data. We ask them only because that government\'s form does, and only after you agree for each traveler. We use the answer only to fill in that government\'s form, keep it encrypted with the other answers and delete it on the same schedule. If you do not agree we cannot file that application, and you can stop without applying.',
    draftHe:
      'יש יעדים שהטופס שלהם שואל על דת (וייטנאם) או על בריאות (השאלה על חיסון נגד קורונה (COVID-19) של סרי לנקה). זה מידע רגיש במיוחד. אנחנו שואלים רק מפני שהטופס של אותה ממשלה שואל, ורק אחרי שאתם מסכימים עבור כל נוסע. אנחנו משתמשים בתשובה רק כדי למלא את הטופס של אותה ממשלה, שומרים אותה מוצפנת עם שאר התשובות ומוחקים אותה לפי אותו לוח זמנים. אם אתם לא מסכימים, אנחנו לא יכולים להגיש את הבקשה הזאת, ואפשר לעצור בלי להגיש.',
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
  const draft = c.locale === 'he' ? item.draftHe : item.draft;
  if (given === true && draft) return draft;
  return draft ? `${draft} ${c.pend(item.owner, item.what)}` : c.pend(item.owner, item.what);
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
  constructor(
    readonly p: LegalParams,
    readonly locale: LegalLocale = 'en',
  ) {}

  /** The wording in this document's language. Pending tokens keep their English description: they are notes to us. */
  say(en: string, he: string): string {
    return this.locale === 'he' ? he : en;
  }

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
    if (this.p.confirmed?.[group] === true || /^\[PENDING [^\]]*\]( days| years| ימים| שנים)?%?$/.test(text)) return text;
    const { owner, what } = CONFIRM_GROUPS[group];
    return `${text} ${this.pend(owner, what)}`;
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_HE = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
function longDate(iso: string, locale: LegalLocale): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (m && locale === 'he') return `${Number(m[3])} ב${MONTHS_HE[Number(m[2]) - 1]} ${m[1]}`;
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
}

const days = (c: Ctx, n: string) => (n === '1' ? c.say('1 day', 'יום אחד') : `${n} ${c.say('days', 'ימים')}`);
const years = (c: Ctx, n: string) => (n === '1' ? c.say('1 year', 'שנה אחת') : `${n} ${c.say('years', 'שנים')}`);

/** Hebrew follows the prefix ב in the templates ("ב[CURRENCY]"). */
const CURRENCY_NAMES: Record<LegalLocale, Record<string, string>> = { en: { ILS: 'Israeli new shekels (ILS)' }, he: { ILS: 'שקלים חדשים (ILS)' } };

const SUB_PROCESSOR_ROWS: { role: SubProcessorRole; purpose: string; handles: string; purposeHe: string; handlesHe: string }[] = [
  { role: 'gateway', purpose: 'Payment gateway', handles: 'Card payment on its own page; payer email; order number and amounts. We never see or store card numbers.', purposeHe: 'סליקת תשלומים', handlesHe: 'תשלום בכרטיס בעמוד של הספק; אימייל המשלם; מספר ההזמנה והסכומים. אנחנו אף פעם לא רואים ולא שומרים מספרי כרטיס.' },
  { role: 'invoicing', purpose: 'Invoicing', handles: 'Payer name and email, order number, the two fee lines.', purposeHe: 'הפקת חשבוניות', handlesHe: 'שם המשלם והאימייל שלו, מספר ההזמנה, שתי שורות התשלום.' },
  { role: 'hosting', purpose: 'Hosting and database', handles: 'All application data, encrypted.', purposeHe: 'אירוח ומסד נתונים', handlesHe: 'כל פרטי הבקשות, מוצפנים.' },
  { role: 'storage', purpose: 'File storage', handles: 'Passport scans, photos and government decision files, encrypted.', purposeHe: 'אחסון קבצים', handlesHe: 'סריקות דרכון, תמונות וקובצי החלטה של הממשלה, מוצפנים.' },
  { role: 'email', purpose: 'Email delivery', handles: 'Email address and the status emails. No passport data is sent by email.', purposeHe: 'משלוח אימיילים', handlesHe: 'כתובת האימייל ואימיילי העדכון. פרטי דרכון לא נשלחים באימייל.' },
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
  LAST_UPDATED: (c) => (c.p.lastUpdated ? longDate(c.p.lastUpdated, c.locale) : c.pend('app', 'last updated date')),

  RETENTION_TRIP: (c) => c.unconfirmed('retention', days(c, c.number(c.p.retention.afterTripEndDays, 'tal', 'days kept after the trip ends (decision 5)', true))),
  RETENTION_REFUSAL: (c) => c.unconfirmed('retention', days(c, c.number(c.p.retention.afterRefusalDays, 'tal', 'days kept after a refusal (decision 5)', true))),
  RETENTION_DRAFT: (c) => c.unconfirmed('retention', days(c, c.number(c.p.retention.unpaidDraftDays, 'tal', 'days an unpaid draft is kept (decision 5)', true))),
  RETENTION_RECORD: (c) => c.unconfirmed('retention', years(c, c.number(c.p.retention.accountingRecordYears, 'tal', 'years the accounting record is kept (decision 5)', true))),

  // ILS is a ground rule. Any other value has no wording and is left open instead of printed as fact.
  CURRENCY: (c) => CURRENCY_NAMES[c.locale][c.p.chargeCurrency] ?? c.pend('tal', 'charge currency is not ILS: no wording exists for another currency'),
  VAT_RATE: (c) => c.unconfirmed('vat', `${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%`),
  VAT_SERVICE: (c) =>
    c.p.vat.appliesToServiceFee === null || c.p.vat.appliesToServiceFee === undefined
      ? c.pend('accountant', 'how VAT applies to the service fee')
      : c.unconfirmed(
          'vat',
          c.p.vat.appliesToServiceFee
            ? c.say(`The service fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`, `דמי השירות כוללים מע"מ בשיעור ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`)
            : c.say('No VAT is charged on the service fee.', 'לא נגבה מע"מ על דמי השירות.'),
        ),
  VAT_GOVERNMENT: (c) =>
    c.p.vat.appliesToGovernmentFee === null || c.p.vat.appliesToGovernmentFee === undefined
      ? c.pend('accountant', 'how VAT applies to the government fee we pass on, and which document covers it')
      : c.unconfirmed(
          'vat',
          c.p.vat.appliesToGovernmentFee
            ? c.say(`The government fee includes VAT at ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`, `האגרה הממשלתית כוללת מע"מ בשיעור ${c.number(c.p.vat.ratePct, 'accountant', 'VAT rate')}%.`)
            : c.say('The government fee is passed on at cost and no VAT is added to it.', 'האגרה הממשלתית מועברת לפי עלותה, ולא מתווסף אליה מע"מ.'),
        ),

  REFUND_GOV_REFUSAL: (c) => c.unconfirmed('refunds', refundOnRefusal(c)),
  REFUND_OUR_ERROR: (c) => c.unconfirmed('refunds', refundOnOurError(c)),
  __REFUSAL__: (c) => {
    switch (c.p.refunds.onGovernmentRefusal) {
      case 'service_fee_kept_one_free_refiling_if_fixable': {
        const who =
          c.p.refilingGovernmentFee === 'we_pay'
            ? c.say('We pay the government fee for that second filing.', 'אנחנו משלמים את האגרה הממשלתית על ההגשה השנייה.')
            : c.p.refilingGovernmentFee === 'traveler_pays'
              ? c.say('If the government charges its fee again for the second filing, you pay that government fee.', 'אם הממשלה גובה את האגרה שוב על ההגשה השנייה, אתם משלמים את האגרה הממשלתית הזאת.')
              : c.pend('tal', 'who pays the government fee of the free refiling (decision 4)');
        return c.say(`We keep the service fee, because the work of checking and filing was done. When the reason for the refusal is something that can be fixed, we file the application again once with no second service fee. ${who}`, `דמי השירות נשארים אצלנו, מפני שעבודת הבדיקה וההגשה נעשתה. כשסיבת הדחייה היא משהו שאפשר לתקן, אנחנו מגישים את הבקשה שוב פעם אחת בלי דמי שירות נוספים. ${who}`);
      }
      case 'service_fee_refunded':
        return c.say('We refund the service fee.', 'אנחנו מחזירים את דמי השירות.');
      case 'service_fee_kept':
        return c.say('We keep the service fee, because the work of checking and filing was done.', 'דמי השירות נשארים אצלנו, מפני שעבודת הבדיקה וההגשה נעשתה.');
      default:
        return c.pend('tal', `refund rule on government refusal "${c.p.refunds.onGovernmentRefusal}" has no wording yet (decision 4)`);
    }
  },
  __OUR_ERROR__: (c) => {
    switch (c.p.refunds.onOurError) {
      case 'full_refund':
        return c.say('We refund both the government fee and the service fee in full.', 'אנחנו מחזירים במלואם גם את האגרה הממשלתית וגם את דמי השירות.');
      case 'full_refund_or_free_refiling':
        return c.say('You choose: we refund both the government fee and the service fee in full, or we file again at our own cost, including the government fee.', 'הבחירה שלכם: אנחנו מחזירים במלואם גם את האגרה הממשלתית וגם את דמי השירות, או מגישים שוב על חשבוננו, כולל האגרה הממשלתית.');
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
      ? c.unconfirmed('marketsServed', c.say('It is not directed at people in the European Union.', 'הוא לא מיועד לאנשים באיחוד האירופי.'))
      : c.p.notDirectedAtEu === false
        ? ''
        : c.pend('tal', 'whether the service is directed at people in the European Union, and whether the policy may say so (decision 6)'),
  HOSTING_REGION: (c) => c.text(c.p.hostingRegion, 'tal', 'where the data is hosted (decision 9, lawyer to confirm transfer rules)'),
  APPLICATION_EMAIL: (c) =>
    c.p.applicationEmail === 'agency_mailbox'
      ? c.say('Some government portals send a confirmation link or a one-time code to the email address on the application. So that our agent can complete the filing, we put an email address that we operate for your order on the government application, not your own. Messages the government sends to that address are read by our systems and staff only to complete and follow your application: we use the confirmation links and one-time codes in them to continue the application on your behalf, as you authorise at checkout, and we pass on to you anything you need.', 'יש פורטלים ממשלתיים ששולחים קישור אישור או קוד חד-פעמי לכתובת האימייל שבבקשה. כדי שהנציג שלנו יוכל להשלים את ההגשה, אנחנו רושמים בבקשה הממשלתית כתובת אימייל שאנחנו מפעילים עבור ההזמנה שלכם, ולא את הכתובת שלכם. המערכות והצוות שלנו קוראים את ההודעות שהממשלה שולחת לכתובת הזאת רק כדי להשלים את הבקשה שלכם ולעקוב אחריה: אנחנו משתמשים בקישורי האישור ובקודים החד-פעמיים שבהן כדי להמשיך את הבקשה בשמכם, כפי שאתם מרשים בעת התשלום, ומעבירים אליכם כל מה שאתם צריכים.')
      : c.p.applicationEmail === 'traveler_email'
        ? c.say('We put your own email address on the government application. Some government portals send a confirmation link or a one-time code to that address; when that happens we ask you to pass it to us so our agent can complete the filing.', 'אנחנו רושמים בבקשה הממשלתית את כתובת האימייל שלכם. יש פורטלים ממשלתיים ששולחים קישור אישור או קוד חד-פעמי לכתובת הזאת; כשזה קורה אנחנו מבקשים מכם להעביר אותו אלינו כדי שהנציג שלנו יוכל להשלים את ההגשה.')
        : c.pend('tal', 'which email address is used on government applications (decision 3)'),
  PRIVACY_OFFICER: (c) =>
    c.p.privacyOfficer
      ? `${c.text(c.p.privacyOfficer.name, 'lawyer', 'privacy officer name')}, ${c.text(c.p.privacyOfficer.email, 'lawyer', 'privacy officer email')}`
      : c.pend('lawyer', 'privacy officer name and contact, and whether one is required'),
  RESPONSE_DAYS: (c) => days(c, c.number(c.p.dataRequestResponseDays, 'lawyer', 'days within which we answer a data request', true)),
  GOVERNING_LAW: (c) => c.text(c.p.governingLawAndCourts, 'lawyer', 'governing law and courts'),
  LIABILITY_CLAUSE: (c) => c.text(c.p.liabilityClause, 'lawyer', 'liability clause'),
  PRIVACY_URL: (c) => privacyUrl(c),

  SUB_PROCESSOR_TABLE: (c) => {
    const rows = SUB_PROCESSOR_ROWS.map(({ role, purpose, handles, purposeHe, handlesHe }) => {
      const entry = c.p.subProcessors?.[role];
      const name = entry ? cell(c.text(entry.name, 'tal', `${purpose.toLowerCase()} provider`)) : c.pend('tal', `${purpose.toLowerCase()} provider: to be chosen`);
      const location = entry ? cell(c.text(entry.location, 'tal', `${purpose.toLowerCase()} provider location`)) : c.say('To be chosen', 'עוד לא נבחר');
      return `| ${c.say(purpose, purposeHe)} | ${name} | ${location} | ${c.say(handles, handlesHe)} |`;
    });
    return [c.say('| Purpose | Provider | Location | What it handles |', '| מטרה | ספק | מיקום | במה הוא מטפל |'), '|---|---|---|---|', ...rows].join('\n');
  },
  DIY_TABLE: (c) => {
    if (!c.p.countries || c.p.countries.length === 0) return c.pend('app', 'table of destinations with the official application link, from the country configs');
    const rows = c.p.countries.map((k) => {
      const name = cell(k.name);
      const url = httpUrl(k.officialUrl);
      const link = url ? `<${url}>` : c.pend('app', `official application link for ${name.replace(/[\[\]]/g, '')}: missing or not an http(s) address`);
      return `| ${name} | ${cell(k.governmentFeeText ?? c.say('Shown on the country page', 'מופיע בעמוד המדינה'))} | ${cell(k.serviceFeeText ?? c.say('Shown on the country page', 'מופיע בעמוד המדינה'))} | ${link} |`;
    });
    return [c.say('| Destination | Government fee | Our service fee | Apply yourself on the official site |', '| יעד | אגרה ממשלתית | דמי השירות שלנו | להגיש בעצמכם באתר הרשמי |'), '|---|---|---|---|', ...rows].join('\n');
  },

  ACCESSIBILITY_STANDARD: (c) => c.text(c.p.accessibility?.standard, 'lawyer', 'the accessibility standard and level we state, and whether Israeli accessibility rules apply to us'),
  ACCESSIBILITY_REVIEWED: (c) =>
    c.p.accessibility?.lastReviewed ? longDate(c.p.accessibility.lastReviewed, c.locale) : c.pend('tal', 'date of the last accessibility review'),
  ACCESSIBILITY_CONTACT: (c) => c.text(c.p.accessibility?.contactEmail ?? c.p.brand.supportEmail, 'tal', 'accessibility contact'),
  ACCESSIBILITY_LIMITATIONS: (c) =>
    c.p.accessibility?.knownLimitations
      ? c.p.accessibility.knownLimitations.length
        ? c.p.accessibility.knownLimitations.map((l) => `- ${l}`).join('\n')
        : c.say('- None known at the last review.', '- לא נמצאו מגבלות בבדיקה האחרונה.')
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

export function bannerMarkdown(internal: boolean, locale: LegalLocale = 'en'): string {
  const { banner, detail } = draftBanner(locale);
  return `> **${banner}.** ${detail}${internal ? ' Internal document: do not publish.' : ''}`;
}
