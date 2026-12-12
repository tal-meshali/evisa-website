/**
 * Morocco eVisa: driver for the REAL portal, https://www.acces-maroc.ma (AngularJS).
 *
 * What is confirmed, and from where: the selectors below come from the live pages seen during Tal's own
 * application on 2026-11-27 (ISR-26-017644), recorded in morocco-evisa-family/targets/live.js. Each one is
 * checked on the page before use (form-change detection): anything missing, renamed or with a different option
 * list stops the run on that page with `formChanged`, and a person carries on with the assist sheet.
 *
 * Pages seen live on 2026-12-12 (a supervised run that went as far as the file page) and
 * automated here: Further information (arrival and exit dates only, then Next), Attachments (the photo and the
 * passport page, each upload confirmed by the row's View/delete buttons, then Save) and the file page the
 * portal returns to after Save (the request row, the validity dialog, "Enter" and "Add beneficiary").
 *
 * The run ends on that file page, before validation. "Enter" there is the FINAL validation and is never
 * clicked: with `allowSubmit: false` the run stops there with `submitDisabled` (the dry run, as the mock driver
 * does); with `allowSubmit: true` it hands over at "review", because validation, the processing choice
 * (standard or express, probably at payment) and payment are not confirmed for automation yet.
 *
 * Family members: the lead is filled and saved the same way, then each family member is added with "Add
 * beneficiary" on the file page. What that button opens is UNCONFIRMED (not seen live): while
 * BENEFICIARY_AUTOMATION_CONFIRMED is false the run clicks it once, records the page it opens (screenshot and a
 * `pageSummary` event) and hands over at `addBeneficiary`. Validation and payment are not automated.
 * Elsewhere a navigation button is clicked only when exactly one visible button carries the expected text;
 * otherwise the person is asked to click it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { defaultOccupation, dmy, e164, fromMailbox, moroccoInputProblems, type Driver, type DriverOutcome, type DriverRunOptions } from '../drivers';
import { hostAllowed, StopRun, type Portal } from '../portal';
import type { RunEvent, RunInput, RunTraveler } from '../types';

export const LIVE_HOSTS = ['acces-maroc.ma'] as const;
export const LIVE_START_URL = 'https://www.acces-maroc.ma/#/';

/** Option values read from the live home page on 2026-11-27. */
const HOME = {
  nationality: { ISR: '615' } as Record<string, string>,
  residence: { ISR: '516' } as Record<string, string>,
  passportOrdinary: '9',
  eventNo: '0',
  purpose: { tourism: '28', business: '58' } as Record<string, string>,
  otherVisaNone: '21',
};
/** Country of issue (refPaysDelivrance) option values seen on 2026-11-27. */
const ISSUING_COUNTRY: Record<string, string> = { ISR: 'ISR' };
/** The seven travel conditions (eVisaCrtl.options[$index]) on 2026-11-27. */
const LIVE_CONDITIONS = 7;
/**
 * The telephone field's intl-tel-input country list, by dial code: the list entry (data-country-code) and the
 * trunk prefix of the national number the field takes (+972501234567 is typed as 0501234567, seen live
 * 2026-12-12). Add a country here only after checking its national format.
 */
const PHONE_COUNTRIES: Record<string, { iso2: string; trunk: string }> = { '972': { iso2: 'il', trunk: '0' } };
/** The profession list has no free text; these are the labels the owner's rule falls back to (2026-12-12). */
const PROFESSION_EMPLOYEE = 'Employee';
const PROFESSION_UNEMPLOYED = 'Unemployed';
/** The portal's toast when its lists fail to load (seen live 2026-12-12; a page reload fixed it). */
const TECHNICAL_ERROR = /technical error/i;

const ng = (model: string, tag = '') => `${tag}[ng-model="${model}"]`;
const D = 'eVisaCrtl.demandeIndividuel.';
const SEL = {
  home: {
    nationality: ng('IndexCtrl.nationaliteSelected', 'select'),
    residence: ng('IndexCtrl.paysResidenceSelected', 'select'),
    passportType: ng('IndexCtrl.typePasseportSelected', 'select'),
    event: ng('IndexCtrl.evenementSelected', 'select'),
    purpose: ng('IndexCtrl.categorieVisaSelected', 'select'),
    otherVisa: ng('IndexCtrl.visaAdditionnelSelected', 'select'),
    check: '[ng-click="IndexCtrl.valider()"]',
    /** Cookie banner (#cookiesPopUp); until it is accepted the page's buttons do nothing. Seen 2026-12-12. */
    acceptCookies: '#cookiesPopUp [ng-click="vm.acceptCookies()"]',
    /** "Apply for eVisa" in the result dialog CHECK opens (not the home tile behind it). Seen 2026-12-12. */
    apply: '.result-admissibilite [ng-click="resultCtrl.redirectToEvisa()"]',
  },
  verification: {
    mail: ng('eVisaVerifCtrl.mail', 'input'),
    confirmMail: ng('eVisaVerifCtrl.confirmMail', 'input'),
    terms: ng('eVisaVerifCtrl.cgvAccepted', 'input'),
  },
  otp: ng('eVisaCrtl.otpCode', 'input'),
  eligibility: {
    dateOfBirth: ng(`${D}refInfoBeneficiairesVisa.dateNaissance`, 'input'),
    /** The step's nationality list: 1 option when the portal's lists failed to load. Seen live 2026-12-12. */
    nationality: 'select[name="nationaliteSelected"]',
    next: '[ng-click="eVisaCrtl.goToClause()"]',
  },
  /** The portal's toasts ("Technical error occurred, please refresh the page and try again"). Seen 2026-12-12. */
  toast: '.toast',
  conditions: ng('eVisaCrtl.options[$index]', 'input'),
  personal: {
    surname: ng(`${D}refInfoBeneficiairesVisa.nom`, 'input'),
    givenNames: ng(`${D}refInfoBeneficiairesVisa.prenom`, 'input'),
    dateOfBirth: ng(`${D}refInfoBeneficiairesVisa.dateNaissance`, 'input'),
    placeOfBirth: ng(`${D}refInfoBeneficiairesVisa.lieuNaissance`, 'input'),
    profession: ng(`${D}refInfoBeneficiairesVisa.refProfession`, 'select'),
    passportNumber: ng(`${D}refInfoPasseport.numPasseport`, 'input'),
    issuingCountry: ng(`${D}refInfoPasseport.refPaysDelivrance`, 'select'),
    issueDate: ng(`${D}refInfoPasseport.dateDelivrance`, 'input'),
    expiryDate: ng(`${D}refInfoPasseport.dateExpiration`, 'input'),
    telephone: ng(`${D}refInfoBeneficiairesVisa.telephone`, 'input'),
    /** intl-tel-input around the telephone: flag button and country list. Seen live 2026-12-12. */
    phoneWidget: `div.intl-tel-input.allow-dropdown:has(${ng(`${D}refInfoBeneficiairesVisa.telephone`, 'input')})`,
    /** Required, "email *". Seen live 2026-12-12; the agency mailbox goes here. */
    mail: ng(`${D}refInfoBeneficiairesVisa.mail`, 'input'),
    /** The expiry field's class when the portal finds the passport valid for 90 days or less (2026-12-12). */
    expiryTooShort: 'ng-invalid-validite-passeport-inferieur',
    next: '[ng-click="eVisaCrtl.goToInfoVoyage()"]',
  },
  trip: {
    arrival: ng(`${D}refInfoVoyage.dateArrivee`, 'input'),
    exit: ng(`${D}refInfoVoyage.dateSortie`, 'input'),
    next: '[ng-click="eVisaCrtl.goToPj()"]',
  },
  /** Attachments, seen live 2026-12-12: hidden file inputs inside table rows, "Select file" before an upload. */
  attachments: {
    /** The uploaded row's buttons (they replace "Select file"). */
    view: '[ng-click="eVisaCrtl.downloadAttachment(item)"]',
    remove: '[ng-click="eVisaCrtl.deleteAttachment(item)"]',
    /** The photo preview: its src becomes a data: URL once the photo is uploaded. */
    photoPreview: '#imageProfileEVisa',
    save: 'button[type="submit"]:has-text("Save")',
    /** Messages the portal may show next to a refused file (none were seen with valid files). */
    messages: '.toast, .help-block',
  },
  /** The file page after Save, seen live 2026-12-12: the review before validation. */
  file: {
    /** A request row (Application Number | Family Name | First name | Passport number | Action). */
    row: 'tr:has([ng-click="eVisaCrtl.editDemande(demande)"])',
    message: 'text=/Before validating your request/i',
    /** "Enter": the FINAL validation. Never clicked by this driver. */
    validate: '[ng-click="eVisaCrtl.validateDossier()"]',
    addBeneficiary: '[ng-click="eVisaCrtl.addBeneficiaire()"]',
    /** "Your eVisa will be valid until DD/MM/YYYY for a single entry and a stay of 30 days maximum", Ok. */
    validityOk: '[ng-click="$ctrl.cancel()"]',
  },
};

/**
 * The two upload slots of the Attachments page (2026-12-12): input id, accepted extensions and the portal's
 * "1 Mo" limit, read as 1,048,576 bytes.
 */
const MAX_UPLOAD_BYTES = 1_048_576;
const SLOTS = [
  { key: 'photo', input: '#file-PHT', what: 'Photo', exts: ['.jpg', '.jpeg'] },
  { key: 'passportPage', input: '#file-PSP', what: 'Passport page', exts: ['.pdf', '.jpg', '.jpeg'] },
] as const;

/** What is wrong with the traveler's prepared files for the portal's slots (empty when they can be uploaded). */
export function attachmentProblems(files: { photo?: string; passportPage?: string }): string[] {
  const out: string[] = [];
  for (const s of SLOTS) {
    const file = files[s.key];
    if (!file || !fs.existsSync(file)) { out.push(`${s.what}: the prepared file is missing`); continue; }
    const ext = path.extname(file).toLowerCase();
    if (!(s.exts as readonly string[]).includes(ext)) out.push(`${s.what}: the portal takes ${s.exts.map((e) => e.slice(1).toUpperCase()).join(', ')} only, not "${ext || 'no extension'}"`);
    const size = fs.statSync(file).size;
    if (size > MAX_UPLOAD_BYTES) out.push(`${s.what}: ${size} bytes, over the portal's 1 Mo limit (${MAX_UPLOAD_BYTES} bytes)`);
    if (size === 0) out.push(`${s.what}: the prepared file is empty`);
  }
  return out;
}

/** Test passports, test emails and the mocks' fake nationality never go to the real portal. */
export function looksLikeTestData(input: RunInput): boolean {
  const domain = input.mailbox.trim().toLowerCase().split('@')[1] ?? '';
  if (/(^|\.)(test|example|invalid|localhost)$/.test(domain) || /(^|\.)example\.(com|net|org)$/.test(domain)) return true;
  return input.travelers.some((t) => /^ZZ\d{7}$/i.test(t.passport.number) || t.nationality === 'UTO' || /^(TESTER|TEST|DEMO)$/i.test(t.surname.trim()));
}

/**
 * UNCONFIRMED (not seen live): what "Add beneficiary" on the file page opens. Nobody has clicked it yet.
 * TODO(supervised run): click it on a real request with a real second traveler, keep the screenshot and the
 * `pageSummary` event this driver records for every page up to Save, compare them with FORM_PAGES and the
 * step functions, and only then set this to true.
 *
 * While false, a filing with family members saves the lead traveler, clicks "Add beneficiary" once, records
 * the page it opens (screenshot + `pageSummary` event) and hands over at `addBeneficiary`. True runs the
 * ASSUMED flow: the lead's own page steps for each family member, each page checked before it is filled.
 */
export const BENEFICIARY_AUTOMATION_CONFIRMED = false;

export interface MaLiveOptions {
  /** Overrides BENEFICIARY_AUTOMATION_CONFIRMED (fixture tests; a supervised run once the pages are confirmed). */
  beneficiaryAutomationConfirmed?: boolean;
}

export function maLiveDriver(options: MaLiveOptions = {}): Driver {
  const beneficiariesConfirmed = options.beneficiaryAutomationConfirmed ?? BENEFICIARY_AUTOMATION_CONFIRMED;
  return {
    id: 'ma-live',
    country: 'MA',
    environment: 'live',
    startUrl: LIVE_START_URL,
    allowedHosts: LIVE_HOSTS,
    check(input) {
      const out = moroccoInputProblems(input);
      if (looksLikeTestData(input)) out.push('test data (fake passport, test email or test name) is never sent to the real portal');
      const lead = input.travelers[0];
      if (lead && !HOME.nationality[lead.nationality]) out.push('the live driver knows the nationality list codes for Israel only');
      if (lead && !HOME.residence[lead.residence ?? lead.nationality]) out.push('the live driver knows the residence list codes for Israel only');
      if (!HOME.purpose[input.trip.purpose]) out.push('the purpose has no code on the live form');
      if (lead && e164(lead.mobile) && !phoneParts(lead.mobile)) out.push('the live driver knows the telephone country for Israel (+972) only');
      for (const [i, t] of input.travelers.entries()) {
        if (!ISSUING_COUNTRY[t.passport.issuingCountry ?? t.nationality]) out.push(`traveler ${i + 1}: the live driver knows the country-of-issue code for Israel only`);
        if (i > 0 && e164(t.mobile) && !phoneParts(t.mobile)) out.push(`traveler ${i + 1}: the live driver knows the telephone country for Israel (+972) only`);
      }
      return out;
    },
    run: (p, input, opts) => runLive(p, input, opts, beneficiariesConfirmed),
  };
}

/** The national number and country-list entry for an international mobile number; null for an unknown code. */
export function phoneParts(mobile: string): { iso2: string; dial: string; national: string } | null {
  const n = e164(mobile);
  if (!n) return null;
  const digits = n.slice(1);
  for (const len of [3, 2, 1]) {
    const dial = digits.slice(0, len);
    const c = PHONE_COUNTRIES[dial];
    if (c) return { iso2: c.iso2, dial, national: `${c.trunk}${digits.slice(len)}` };
  }
  return null;
}

/** How a page step moves on. */
interface Nav {
  /** True once the click has brought the page that should follow. */
  until: () => Promise<boolean>;
  /**
   * Set for a family member (UNCONFIRMED pages): where the lead's flow would ask the person to click, the run
   * hands over at `addBeneficiary` instead (throws).
   */
  onStuck?: (why: string) => never;
}

/**
 * Clicks the one visible button (by `selector`, else by its text); asks the person when there is not exactly one.
 * A disabled button stops the run naming the fields the portal marks invalid (seen live 2026-12-12: the
 * eligibility step's Next stayed disabled, and a plain click only timed out).
 */
async function clickButton(p: Portal, text: string, nav: Nav, selector?: string): Promise<void> {
  p.onPortal();
  const buttons = selector
    ? p.find(selector)
    : p.page.locator('button:visible, a.btn:visible, input[type="button"]:visible, input[type="submit"]:visible').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`, 'i') });
  if ((await buttons.count()) === 1) {
    // Angular enables the button in its next digest: give it a moment before calling it disabled.
    if (!(await waitUntil(() => buttons.isEnabled(), 5_000))) {
      const invalid = await invalidFields(p);
      p.stop('formChanged', `"${text}" stays disabled${invalid.length ? `; the portal marks these fields invalid: ${invalid.join(', ')}` : ' and no field is marked invalid'}`);
    }
    await buttons.click({ timeout: p.stepTimeoutMs });
    const moved = await waitUntil(nav.until, p.stepTimeoutMs);
    if (moved) return;
    nav.onStuck?.(`"${text}" did not lead to a known page`);
  } else nav.onStuck?.(`there is not exactly one "${text}" button`);
  await p.handoff('unverifiedPage', `Click "${text}" on this page (the automatic run could not confirm which button it is).`, nav.until);
}

async function waitUntil(fn: () => Promise<boolean>, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn().catch(() => false)) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

/** Visible form fields AngularJS marks invalid: their name (or model) and the failing rules. Read only. */
async function invalidFields(p: Portal): Promise<string[]> {
  return p.page
    .evaluate(() =>
      [...document.querySelectorAll('input.ng-invalid, select.ng-invalid, textarea.ng-invalid')]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => {
          const rules = [...el.classList].filter((c) => c.startsWith('ng-invalid-')).map((c) => c.slice('ng-invalid-'.length));
          return `${el.getAttribute('name') || el.getAttribute('ng-model') || el.tagName.toLowerCase()}${rules.length ? ` (${rules.join(', ')})` : ''}`;
        }),
    )
    .catch(() => []);
}

/** The visible "Technical error" toast's text, if any. */
async function technicalError(p: Portal): Promise<string | null> {
  const t = p.find(SEL.toast).filter({ hasText: TECHNICAL_ERROR });
  return (await t.count()) ? ((await t.first().textContent()) ?? '').replace(/\s+/g, ' ').trim().slice(0, 200) : null;
}

/**
 * Waits for the eligibility step's lists. Seen live 2026-12-12: they sometimes fail to load (a "Technical error"
 * toast, a nationality list of one entry, Next disabled) and a page reload fixed it. Returns null when loaded,
 * else what went wrong.
 */
async function eligibilityListsLoaded(p: Portal): Promise<string | null> {
  const loaded = async () => (await p.find(SEL.eligibility.nationality).evaluate((el) => (el as HTMLSelectElement).options.length).catch(() => 0)) > 1;
  await waitUntil(async () => (await loaded()) || !!(await technicalError(p)), p.stepTimeoutMs);
  const toast = await technicalError(p);
  if (toast) return `the portal shows "${toast}"`;
  return (await loaded()) ? null : 'the nationality list did not load';
}

const present = (p: Portal, selector: string) => async () => (await p.find(selector).count()) > 0;

/** Position of a traveler in the filing, from 1 (the lead). */
const travelerNo = (input: RunInput, t: RunTraveler) => input.travelers.indexOf(t) + 1;

async function runLive(p: Portal, input: RunInput, opts: DriverRunOptions, beneficiariesConfirmed: boolean): Promise<DriverOutcome> {
  const lead = input.travelers[0]!;
  const mailboxMs = opts.mailboxTimeoutMs ?? 15 * 60_000;
  if (!input.consent.agencyMailbox) p.stop('noConsent', 'the order has no consent to use the agency mailbox');
  if (!input.consent.submitToGovernment) p.stop('noConsent', 'the order has no consent to accept the portal terms and make the statements');
  // Every traveler's files are checked before the portal is touched: a request created and then abandoned for a
  // file the portal would refuse helps nobody.
  const fileProblems = input.travelers.flatMap((t, i) => attachmentProblems(t.files).map((m) => `traveler ${i + 1}: ${m}`));
  if (fileProblems.length) p.stop('badInput', fileProblems.join('; '));

  // 1. Home page: "Do I need a visa?"
  await p.begin('eligibilityCheck');
  const h = SEL.home;
  await p.expectPage('Home page eligibility check', [
    { selector: h.nationality, what: 'Nationality list', options: [HOME.nationality[lead.nationality]!], by: 'value' },
    { selector: h.residence, what: 'Residence list', options: [HOME.residence[lead.residence ?? lead.nationality]!], by: 'value' },
    { selector: h.passportType, what: 'Passport type list', options: [HOME.passportOrdinary], by: 'value' },
    { selector: h.event, what: 'Event list', options: [HOME.eventNo], by: 'value' },
    { selector: h.purpose, what: 'Purpose list', options: [HOME.purpose[input.trip.purpose]!], by: 'value' },
    { selector: h.otherVisa, what: 'Other visa list', options: [HOME.otherVisaNone], by: 'value' },
    { selector: h.check, what: 'Check button' },
  ]);
  await p.select(h.nationality, { value: HOME.nationality[lead.nationality]! }, 'Nationality');
  await p.select(h.residence, { value: HOME.residence[lead.residence ?? lead.nationality]! }, 'Residence');
  await p.select(h.passportType, { value: HOME.passportOrdinary }, 'Passport type');
  await p.select(h.event, { value: HOME.eventNo }, 'Event');
  await p.select(h.purpose, { value: HOME.purpose[input.trip.purpose]! }, 'Purpose');
  await p.select(h.otherVisa, { value: HOME.otherVisaNone }, 'Other visa');
  // Cookie banner (only when shown), CHECK, then "Apply for an eVisa" in the dialog CHECK opens.
  if (await p.find(h.acceptCookies).count()) {
    await p.find(h.acceptCookies).first().click();
    await waitUntil(async () => (await p.find(h.acceptCookies).count()) === 0, p.stepTimeoutMs);
  }
  await p.find(h.check).first().click();
  if (!(await waitUntil(async () => (await p.find(h.apply).count()) > 0, p.stepTimeoutMs))) {
    p.stop('formChanged', 'Home page: CHECK did not open the dialog with "Apply for an eVisa"');
  }
  await p.find(h.apply).first().click();
  if (!(await waitUntil(present(p, SEL.verification.mail), p.stepTimeoutMs))) {
    p.stop('formChanged', `"Apply for an eVisa" did not lead to the email page (now on ${new URL(p.page.url()).pathname}${new URL(p.page.url()).hash})`);
  }
  await p.end();

  // 2. Email twice and the portal's General Terms (the traveler's consent covers the terms)
  await p.begin('enterEmail');
  const v = SEL.verification;
  await p.expectPage('Email verification page', [
    { selector: v.mail, what: 'Email' },
    { selector: v.confirmMail, what: 'Confirm email' },
    { selector: v.terms, what: 'General Terms box' },
  ]);
  await p.fill(v.mail, input.mailbox, 'Email');
  await p.fill(v.confirmMail, input.mailbox, 'Confirm email');
  await p.tick(v.terms, 'General Terms box');
  await p.end();

  // 3. CAPTCHA and "Enter": a person. Done when the portal's link reaches the agency mailbox.
  await p.begin('captcha');
  const captchaFrom = new Date();
  let link: { value: string; messageId: string } | null = null;
  const ac = new AbortController();
  const linkWait = fromMailbox(p, 'emailLink', captchaFrom, mailboxMs + p.handoffTimeoutMs).then((x) => (link = x));
  linkWait.catch(() => ac.abort());
  await p.handoff('captcha', 'Solve the CAPTCHA if one is shown, then click "Enter". The run goes on when the portal\'s email arrives.', async () => !!link || ac.signal.aborted);
  await linkWait; // rethrows a mailbox timeout
  await p.end();

  // 4. The emailed link
  await p.begin('openEmailLink');
  if (!link || !hostAllowed((link as { value: string }).value, LIVE_HOSTS)) p.stop('offPortal', 'the emailed link does not point to the portal');
  const opened = new Date();
  await p.page.goto((link as { value: string }).value);
  await p.end();

  // 5. One-time code from the second email
  await p.begin('oneTimeCode');
  await p.expectPage('One-time code page', [{ selector: SEL.otp, what: 'Code box' }]);
  const code = await fromMailbox(p, 'otp', opened, mailboxMs);
  await p.fill(SEL.otp, code.value, 'Code box');
  await clickButton(p, 'Verify', { until: present(p, SEL.eligibility.dateOfBirth) });
  await p.end();

  // 6-10. The lead traveler's form pages (the same step functions serve each family member, see addBeneficiary).
  await p.begin('confirmEligibility');
  await eligibilityStep(p, lead, input, { until: present(p, SEL.conditions) });
  await p.end();
  await p.begin('travelConditions');
  await conditionsStep(p, lead, input, { until: present(p, SEL.personal.surname) });
  await p.end();
  await p.begin('personalInformation'); // the request code is created around this step
  await personalStep(p, lead, input, { until: present(p, SEL.trip.arrival) });
  const reference = await liveRequestCode(p);
  if (reference) await p.emit({ type: 'reference', reference });
  await p.end();
  await p.begin('furtherInformation');
  await furtherStep(p, lead, input, { until: present(p, `tr:has(${SLOTS[0].input})`) });
  await p.end();
  await p.begin('attachments');
  await attachmentsStep(p, lead, input, { until: present(p, SEL.file.validate) });
  await p.end();

  // 11. The file page: the review before validation. "Enter" (validateDossier) is never clicked here.
  // A request left here can be resumed later at #/e-visa/recherche (File Number + email, "Track", then the
  // emailed OTP and "Verify", which leads to this page; "To Modify" reopens the form). Not automated: there is
  // no session-expiry recovery in this driver yet, and resuming would be where it starts.
  await p.begin('review');
  let rows = await filePage(p, 1);
  if (rows[0]!.surname !== lead.surname.trim().toUpperCase()) p.stop('formChanged', 'File page: the request row\'s family name is not this traveler\'s');
  const fileReference = rows[0]!.reference;
  if (fileReference !== reference) await p.emit({ type: 'reference', reference: fileReference });

  // 12. Family members, one by one with "Add beneficiary" (UNCONFIRMED: see BENEFICIARY_AUTOMATION_CONFIRMED).
  for (let i = 1; i < input.travelers.length; i++) {
    const next = await addBeneficiary(p, input, i, rows, beneficiariesConfirmed);
    if (!Array.isArray(next)) return next;
    rows = next;
  }

  if (p.step !== 'review') await p.begin('review');
  await p.shot('review');
  const saved = rows.length > 1 ? `the request (${rows.length} travelers, ${rows.map((r) => r.number).join(', ')}) is saved` : 'the request is saved';
  if (!opts.allowSubmit) p.stop('submitDisabled', `submitting is switched off for this run; ${saved} and waits on the file page, before validation ("Enter" not clicked)`);
  await p.banner('Automatic filing handed over on the file page: check the request against the passport, then validate ("Enter"), choose the processing and pay with the assist sheet. The run never validates.', 'person');
  return {
    status: 'handedOver',
    reference: fileReference,
    step: 'review',
    detail: 'validation, processing choice and payment are not confirmed for automation yet; a person validates on the file page',
  };
}

// ------------------------------------------------------------ the form's pages, one function each

/** Eligibility step of the form (the link carries the lists; it asks for the date of birth). */
async function eligibilityStep(p: Portal, t: RunTraveler, _input: RunInput, nav: Nav): Promise<void> {
  const e = SEL.eligibility;
  await p.expectPage('Eligibility step', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
  const firstTry = await eligibilityListsLoaded(p);
  if (firstTry) {
    // A reload could lose a family member's place in the file (UNCONFIRMED): not tried for one.
    nav.onStuck?.(`Eligibility step: the portal's lists did not load (${firstTry}); no reload is tried for a family member`);
    // Reload once (not waitUntil 'networkidle': the portal never idles); the date of birth is set after it.
    await p.page.reload({ waitUntil: 'domcontentloaded' });
    await p.expectPage('Eligibility step after a reload', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
    const again = await eligibilityListsLoaded(p);
    if (again) p.stop('formChanged', `Eligibility step: the portal's lists did not load, also after a reload (${again})`);
  }
  await p.setQuietly(e.dateOfBirth, dmy(t.dateOfBirth), 'Date of birth');
  await clickButton(p, 'Next', nav, e.next);
}

/** Travel conditions: seven sworn statements, covered by the traveler's consent. */
async function conditionsStep(p: Portal, _t: RunTraveler, _input: RunInput, nav: Nav): Promise<void> {
  await p.expectPage('Travel conditions', [{ selector: SEL.conditions, what: 'Travel condition boxes', count: LIVE_CONDITIONS }]);
  await p.tickAll(SEL.conditions, LIVE_CONDITIONS, 'Travel conditions');
  await clickButton(p, 'Next', nav);
}

/** Personal information and passport. */
async function personalStep(p: Portal, t: RunTraveler, input: RunInput, nav: Nav): Promise<void> {
  const s = SEL.personal;
  const lead = input.travelers[0]!;
  const no = travelerNo(input, t);
  const issuing = ISSUING_COUNTRY[t.passport.issuingCountry ?? t.nationality];
  await p.expectPage('Personal information', [
    { selector: s.surname, what: 'Surname' },
    { selector: s.givenNames, what: 'Given names' },
    { selector: s.dateOfBirth, what: 'Date of birth' },
    { selector: s.placeOfBirth, what: 'Place of birth' },
    { selector: s.profession, what: 'Profession list' },
    { selector: s.passportNumber, what: 'Passport number' },
    { selector: s.issuingCountry, what: 'Country of issue list', options: issuing ? [issuing] : [], by: 'value' },
    { selector: s.issueDate, what: 'Passport issue date' },
    { selector: s.expiryDate, what: 'Passport expiry date' },
    { selector: s.telephone, what: 'Telephone' },
    { selector: s.phoneWidget, what: 'Telephone country list' },
    { selector: s.mail, what: 'Email' },
    { selector: s.next, what: 'Next button' },
  ]);
  if (!issuing) p.stop('badInput', 'the live driver knows the country-of-issue code for Israel only');
  // The lead must have a mobile (input check). A family member may have none (UNCONFIRMED whether the field is
  // required for one): when the field is required the lead's number is used, and the run says so.
  let phone = phoneParts(t.mobile);
  if (!phone && t === lead) p.stop('badInput', 'the live driver knows the telephone country for Israel (+972) only');
  if (!phone) {
    const required = await p.find(s.telephone).evaluate((el) => (el as HTMLInputElement).required || el.getAttribute('ng-required') === 'true' || el.getAttribute('aria-required') === 'true' || el.classList.contains('ng-invalid-required'));
    phone = required ? phoneParts(lead.mobile) : null;
    await p.emit({ type: 'note', step: p.step, message: required ? `traveler ${no} has no mobile number and the telephone field is required: the lead traveler's number was entered` : `traveler ${no} has no mobile number: the telephone field is not required and was left empty` });
  }
  await p.fill(s.surname, t.surname.toUpperCase(), 'Surname');
  await p.fill(s.givenNames, t.givenNames.toUpperCase(), 'Given names');
  await p.setQuietly(s.dateOfBirth, dmy(t.dateOfBirth), 'Date of birth');
  await p.fill(s.placeOfBirth, t.placeOfBirth, 'Place of birth');
  await p.fill(s.passportNumber, t.passport.number.toUpperCase(), 'Passport number');
  await p.select(s.issuingCountry, { value: issuing }, 'Country of issue');
  await p.setQuietly(s.issueDate, dmy(t.passport.issueDate), 'Passport issue date');
  await p.setQuietly(s.expiryDate, dmy(t.passport.expiryDate), 'Passport expiry date');
  // Seen live 2026-12-12: the portal refuses a passport valid for 90 days or less ("The validity of your passport
  // must be greater than 90 days"). Its reference date is not known, so there is no pre-check: report its message.
  await p.page.waitForTimeout(300);
  if (await p.find(s.expiryDate).evaluate((el, c) => el.classList.contains(c), s.expiryTooShort)) {
    const msg = await p.find('*:not(:has(*))').filter({ hasText: /validity of your passport/i }).first().textContent().catch(() => null);
    p.stop('badInput', `${no > 1 ? `traveler ${no}: ` : ''}the portal refuses the passport expiry date: "${(msg ?? 'The validity of your passport must be greater than 90 days').replace(/\s+/g, ' ').trim()}"`);
  }
  await p.fill(s.mail, input.mailbox, 'Email');
  if (phone) await fillPhone(p, phone);
  // The profession list has 124 entries; our answer is free text. An exact label is used; otherwise the owner's
  // rule (2026-12-12): Employee from 18 on the arrival date, Unemployed under 18.
  const professions = await p.find(s.profession).evaluate((el) => [...(el as HTMLSelectElement).options].map((o) => o.text.trim().toUpperCase()));
  const wanted = professions.includes(t.occupation.trim().toUpperCase())
    ? t.occupation.trim()
    : defaultOccupation(t.dateOfBirth, input.trip.arrivalDate) === 'Unemployed' ? PROFESSION_UNEMPLOYED : PROFESSION_EMPLOYEE;
  if (professions.includes(wanted.toUpperCase())) {
    await p.select(s.profession, { label: wanted }, 'Profession');
    await clickButton(p, 'Next', nav, s.next);
  } else {
    nav.onStuck?.(`the profession list has no "${wanted}"`);
    await p.handoff('unverifiedPage', `On this page, pick the profession closest to "${t.occupation || wanted}" (the list has no "${wanted}"). Then click "Next".`, nav.until);
  }
}

/** Further information: only the arrival and exit dates (seen live 2026-12-12). */
async function furtherStep(p: Portal, _t: RunTraveler, input: RunInput, nav: Nav): Promise<void> {
  await p.expectPage('Further information', [
    { selector: SEL.trip.arrival, what: 'Arrival date' },
    { selector: SEL.trip.exit, what: 'Exit date' },
    { selector: SEL.trip.next, what: 'Next button' },
  ]);
  await p.setQuietly(SEL.trip.arrival, dmy(input.trip.arrivalDate), 'Arrival date');
  await p.setQuietly(SEL.trip.exit, dmy(input.trip.departureDate), 'Exit date');
  await clickButton(p, 'Next', nav, SEL.trip.next);
}

/** Attachments: the traveler's photo and passport page, each upload confirmed, then Save. */
async function attachmentsStep(p: Portal, t: RunTraveler, input: RunInput, nav: Nav): Promise<void> {
  const a = SEL.attachments;
  const no = travelerNo(input, t);
  await p.expectPage('Attachments', [
    ...SLOTS.map((x) => ({ selector: `tr:has(${x.input})`, what: `${x.what} row` })),
    { selector: a.save, what: 'Save button' },
  ]);
  for (const slot of SLOTS) await uploadChecked(p, slot, t.files[slot.key]!);
  await p.shot(no > 1 ? `attachments-traveler${no}` : 'attachments');
  await clickButton(p, 'Save', nav, a.save);
}

// ------------------------------------------------------------ the file page and family members

interface FileRow {
  /** ISR-26-NNNNNN-NN */
  number: string;
  /** ISR-26-NNNNNN: the file */
  reference: string;
  surname: string;
}

/** Closes the validity dialog Save shows, checks the file page has `rowCount` request rows and reads them. */
async function filePage(p: Portal, rowCount: number): Promise<FileRow[]> {
  const f = SEL.file;
  // After Save the portal shows "Your eVisa will be valid until ..." with Ok; close it when it comes.
  if (await waitUntil(present(p, f.validityOk), 5_000)) {
    await p.find(f.validityOk).first().click({ timeout: p.stepTimeoutMs });
    await waitUntil(async () => (await p.find(f.validityOk).count()) === 0, p.stepTimeoutMs);
  }
  await p.expectPage('File page (review before validation)', [
    { selector: f.row, what: 'Request row', count: rowCount },
    { selector: f.message, what: '"Before validating your request" message', min: 1 },
    { selector: f.validate, what: 'Enter (validation) button' },
    { selector: f.addBeneficiary, what: 'Add beneficiary button' },
  ]);
  const rows: FileRow[] = [];
  for (const row of await p.find(f.row).all()) {
    const cells = (await row.locator('td').allTextContents()).map((c) => c.replace(/\s+/g, ' ').trim());
    const number = /^([A-Z]{3}-\d{2}-\d{6})-\d{2}$/.exec(cells[0] ?? '');
    if (!number) p.stop('formChanged', 'File page: a request row does not start with an application number (XXX-26-NNNNNN-NN)');
    rows.push({ number: number[0], reference: number[1]!, surname: (cells[1] ?? '').toUpperCase() });
  }
  if (new Set(rows.map((r) => r.reference)).size !== 1) p.stop('formChanged', 'File page: the request rows carry different file numbers');
  return rows;
}

/**
 * The form pages a family member may go through after "Add beneficiary", in order, each recognised by fields
 * seen live on the lead's pages (2026-12-12). UNCONFIRMED (not seen live) that "Add beneficiary" opens any of
 * them: assumed it opens the same form for a new person (starting at eligibility, travel conditions or personal
 * information) and that Save returns to the file page with one more row.
 * TODO(supervised run): confirm the start page, which steps repeat, and whether the trip dates and the email
 * field repeat for a family member.
 */
const FORM_PAGES = [
  { key: 'eligibility', what: 'the eligibility step', step: 'confirmEligibility', marks: [SEL.eligibility.nationality, 'input[name="dateNaissance"]'], run: eligibilityStep },
  { key: 'conditions', what: 'the travel conditions', step: 'travelConditions', marks: [SEL.conditions], run: conditionsStep },
  { key: 'personal', what: 'personal information', step: 'personalInformation', marks: ['input[name="nomBeneficiaire"]'], run: personalStep },
  { key: 'further', what: 'further information', step: 'furtherInformation', marks: [SEL.trip.arrival, SEL.trip.exit], run: furtherStep },
  { key: 'attachments', what: 'the attachments', step: 'attachments', marks: SLOTS.map((x) => `tr:has(${x.input})`), run: attachmentsStep },
] as const;
/** A family member's form may start at one of these (not further information or attachments). */
const LAST_START = FORM_PAGES.findIndex((x) => x.key === 'personal');
type PageKey = (typeof FORM_PAGES)[number]['key'] | 'file';

/** The one known page on screen (a form page or the file page), or null for none or more than one. */
async function detectPage(p: Portal): Promise<PageKey | null> {
  const hits: PageKey[] = [];
  if (await p.find(SEL.file.validate).count()) hits.push('file');
  for (const page of FORM_PAGES) {
    const shown = await Promise.all(page.marks.map(async (m) => (await p.find(m).count()) > 0));
    if (shown.every(Boolean)) hits.push(page.key);
  }
  return hits.length === 1 ? hits[0]! : null;
}

/** Thrown inside the family-member flow: hand over at `addBeneficiary` for this reason. */
class BeneficiaryHandover extends Error {
  constructor(readonly why: string) {
    super(why);
  }
}

/**
 * Adds traveler `i` (from 0) with "Add beneficiary" on the file page. UNCONFIRMED (not seen live) beyond the
 * button: while `confirmed` is false it clicks, records the page and hands over. Returns the file page's rows
 * after Save, or the hand-over outcome. Anything unexpected (an unknown page, a page not in the expected order,
 * a field missing, a row that does not match) hands over at `addBeneficiary`: unknown fields are never guessed.
 */
async function addBeneficiary(p: Portal, input: RunInput, i: number, before: FileRow[], confirmed: boolean): Promise<FileRow[] | DriverOutcome> {
  const t = input.travelers[i]!;
  const lead = input.travelers[0]!;
  const no = i + 1;
  const handOver = (why: string): never => {
    throw new BeneficiaryHandover(why);
  };
  try {
    await p.begin('addBeneficiary');
    // TODO(supervised run): whether a family member's nationality and residence are asked again.
    if (confirmed && (t.nationality !== lead.nationality || (t.residence ?? t.nationality) !== (lead.residence ?? lead.nationality))) {
      handOver('this traveler\'s nationality or residence differs from the lead\'s, and how the beneficiary form asks for them is not known');
    }
    const add = p.find(SEL.file.addBeneficiary);
    if ((await add.count()) !== 1) handOver('there is not exactly one "Add beneficiary" button');
    p.onPortal();
    await add.click({ timeout: p.stepTimeoutMs });
    const opened = await waitUntil(async () => {
      const d = await detectPage(p);
      return d !== null && d !== 'file';
    }, p.stepTimeoutMs);
    if (!confirmed) handOver('BENEFICIARY_AUTOMATION_CONFIRMED is off: "Add beneficiary" was clicked and the page it opened is recorded (screenshot and page summary)');
    if (!opened) handOver('the page after "Add beneficiary" matches none of the known form pages');

    let last = -1;
    for (;;) {
      const key = await detectPage(p);
      if (key === 'file') break;
      const at = key === null ? -1 : FORM_PAGES.findIndex((x) => x.key === key);
      const after = last < 0 ? '"Add beneficiary"' : FORM_PAGES[last]!.what;
      if (at < 0) handOver(`the page after ${after} matches none of the known form pages`);
      if (at <= last) handOver(`the form went back to ${FORM_PAGES[at]!.what} after ${after}`);
      if (last < 0 && at > LAST_START) handOver(`"Add beneficiary" opened ${FORM_PAGES[at]!.what}, not the eligibility step, the travel conditions or personal information`);
      const page = FORM_PAGES[at]!;
      await p.begin(`${page.step} (traveler ${no})`);
      const here = page.key;
      const until = async () => {
        const d = await detectPage(p);
        return d !== null && d !== here;
      };
      await page.run(p, t, input, { until, onStuck: handOver });
      await p.end();
      last = at;
    }
    if (FORM_PAGES[last]?.key !== 'attachments') handOver(`the file page came back after ${FORM_PAGES[last]?.what ?? '"Add beneficiary"'}, before the attachments were saved`);

    await p.begin(`review (traveler ${no})`);
    const rows = await filePage(p, before.length + 1);
    const added = rows.filter((r) => !before.some((b) => b.number === r.number));
    if (added.length !== 1) p.stop('formChanged', `File page: expected one new request row, found ${added.length}`);
    if (added[0]!.reference !== before[0]!.reference) p.stop('formChanged', 'File page: the new request row is not in the same file');
    if (added[0]!.surname !== t.surname.trim().toUpperCase()) p.stop('formChanged', 'File page: the new request row\'s family name is not this traveler\'s');
    if (!before.every((b) => rows.some((r) => r.number === b.number && r.surname === b.surname))) p.stop('formChanged', 'File page: an earlier request row changed');
    await p.end();
    return rows;
  } catch (e) {
    let why: string;
    if (e instanceof BeneficiaryHandover) why = e.why;
    else if (e instanceof StopRun && e.reason === 'formChanged') why = `${e.detail} (at ${e.step})`;
    else throw e;
    return { status: 'handedOver', reference: before[0]!.reference, step: 'addBeneficiary', detail: await recordBeneficiaryHandover(p, input, no, before, why) };
  }
}

/** Screenshot, page summary event and banner for a hand-over at `addBeneficiary`; returns the outcome's detail. */
async function recordBeneficiaryHandover(p: Portal, input: RunInput, no: number, saved: FileRow[], why: string): Promise<string> {
  const total = input.travelers.length;
  p.step = 'addBeneficiary';
  await p.shot(`addBeneficiary-traveler${no}`);
  const summary = await pageSummary(p);
  await p.emit({ type: 'pageSummary', step: 'addBeneficiary', ...summary });
  await p.banner(`Automatic filing handed over at "Add beneficiary", traveler ${no} of ${total}: the beneficiary form is not confirmed live yet. Fill this family member's pages by hand with the assist sheet and Save, then add any further family members the same way. Validation and payment stay yours.`, 'person');
  const names = summary.fields.map((f) => f.name || f.model || f.label).filter(Boolean);
  return `traveler ${no} of ${total}: the beneficiary form is not confirmed live yet; ${why}. Page recorded: ${summary.where}, ${summary.fields.length} fields${names.length ? ` (${names.join(', ').slice(0, 300)})` : ''}. Saved on the file page: ${saved.map((r) => r.number).join(', ')}`;
}

/**
 * What is on the page, for the supervised learning run: headings, every form field's label, name, model, type,
 * whether it is required and a list's option count, and the buttons. Never a field's value. Read only.
 */
async function pageSummary(p: Portal): Promise<Omit<Extract<RunEvent, { type: 'pageSummary' }>, 'type' | 'step'>> {
  let where = 'an unknown page';
  try {
    const u = new URL(p.page.url());
    where = `${u.pathname}${u.hash.split('?')[0]}`; // no query: the emailed link carries a token
  } catch {
    /* keep the default */
  }
  const body = await p.page
    .evaluate(() => {
      const txt = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
      const shown = (el: Element | null) => !!el && (el as HTMLElement).offsetParent !== null;
      const labelOf = (el: HTMLElement): string => {
        if (el.getAttribute('type') === 'file') return txt(el.closest('tr')?.querySelector('td')?.textContent);
        const byFor = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null;
        return txt(byFor?.textContent) || txt(el.closest('label')?.textContent) || txt(el.getAttribute('aria-label')) || txt(el.getAttribute('placeholder')) || txt(el.closest('.form-group')?.querySelector('label')?.textContent);
      };
      const fields = [...document.querySelectorAll<HTMLElement>('input, select, textarea')]
        .filter((el) => el.getAttribute('type') !== 'hidden' && (el.getAttribute('type') === 'file' ? shown(el.closest('tr') ?? el) : shown(el)))
        .slice(0, 100)
        .map((el) => ({
          label: labelOf(el),
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type') ?? '',
          name: el.getAttribute('name') ?? '',
          model: el.getAttribute('ng-model') ?? '',
          required: (el as HTMLInputElement).required || el.getAttribute('ng-required') === 'true' || el.classList.contains('ng-invalid-required'),
          ...(el instanceof HTMLSelectElement ? { options: el.options.length } : {}),
        }));
      const buttons = [...document.querySelectorAll<HTMLElement>('button, a[ng-click], input[type="button"], input[type="submit"]')]
        .filter(shown)
        .slice(0, 60)
        .map((el) => ({ text: txt(el.textContent || el.getAttribute('value')), click: el.getAttribute('ng-click') ?? '' }));
      const headings = [...document.querySelectorAll('h1, h2, h3, h4, legend')].filter(shown).map((el) => txt(el.textContent)).filter(Boolean).slice(0, 20);
      return { headings, fields, buttons };
    })
    .catch(() => ({ headings: [], fields: [], buttons: [] }));
  return { where, ...body };
}


/**
 * Uploads one file into its hidden input and confirms the portal took it, as seen live 2026-12-12: the row
 * (the `tr` around the input) shows "View" and "delete" instead of "Select file", and for the photo the
 * preview's src becomes a data: URL. Stops quoting the portal's message when the upload does not show.
 */
async function uploadChecked(p: Portal, slot: (typeof SLOTS)[number], file: string): Promise<void> {
  const a = SEL.attachments;
  await p.upload(slot.input, file, `${slot.what} upload`);
  const row = p.page.locator('tr', { has: p.page.locator(slot.input) });
  const done = await waitUntil(async () => {
    const shown = (await row.locator(a.view).filter({ visible: true }).count()) === 1 && (await row.locator(a.remove).filter({ visible: true }).count()) === 1;
    if (!shown || slot.key !== 'photo') return shown;
    return ((await p.page.locator(a.photoPreview).first().getAttribute('src')) ?? '').startsWith('data:');
  }, p.stepTimeoutMs);
  if (done) return;
  const msgs = (await p.find(a.messages).allTextContents().catch(() => [] as string[])).map((m) => m.replace(/\s+/g, ' ').trim()).filter(Boolean);
  if (msgs.length) p.stop('badInput', `${slot.what}: the portal did not take the file: "${msgs.join(' / ').slice(0, 250)}"`);
  p.stop('formChanged', `${slot.what}: the upload was not confirmed (no "View" and "delete" in its row${slot.key === 'photo' ? ', or no photo preview' : ''}) and the portal shows no message`);
}

/**
 * The telephone's intl-tel-input, as done live on 2026-12-12: open the flag list, pick the country (.first():
 * the list repeats preferred countries such as us and gb at the top), type the national number, blur. The
 * flag's title must then end in the dial code ("Israel (...): +972") and the field be valid.
 */
async function fillPhone(p: Portal, phone: { iso2: string; dial: string; national: string }): Promise<void> {
  const s = SEL.personal;
  const widget = p.find(s.phoneWidget);
  if ((await widget.count()) !== 1) p.stop('formChanged', 'Telephone: the country list around the field is missing');
  await widget.locator('.selected-flag').first().click({ timeout: p.stepTimeoutMs });
  const country = widget.locator(`li.country[data-country-code="${phone.iso2}"]`).first();
  if (!(await country.count())) p.stop('formChanged', `Telephone: country "${phone.iso2}" is not in the flag list`);
  await country.click({ timeout: p.stepTimeoutMs });
  await p.fill(s.telephone, phone.national, 'Telephone');
  await p.find(s.telephone).evaluate((el) => el.dispatchEvent(new Event('blur', { bubbles: true })));
  const ok = await waitUntil(async () => {
    const title = (await widget.locator('.selected-flag').first().getAttribute('title')) ?? '';
    const valid = await p.find(s.telephone).evaluate((el) => el.classList.contains('ng-valid-ng-intl-tel-input'));
    return title.includes(`+${phone.dial}`) && valid;
  }, 5_000);
  if (!ok) p.stop('formChanged', `Telephone: the portal did not accept the number with country +${phone.dial} (flag title or validity not as seen live)`);
}

/** The request code from the form's own AngularJS state (ISR-26-017644-01 → ISR-26-017644). Read only. */
async function liveRequestCode(p: Portal): Promise<string | null> {
  const code = await p.page
    .evaluate(() => {
      try {
        const el = document.querySelector('[ng-model^="eVisaCrtl."]');
        const ng = (window as unknown as { angular?: { element(e: Element): { scope(): { eVisaCrtl?: { demandeIndividuel?: { numDemande?: string } } } } } }).angular;
        return (el && ng?.element(el).scope().eVisaCrtl?.demandeIndividuel?.numDemande) || null;
      } catch {
        return null;
      }
    })
    .catch(() => null);
  return code && /^[A-Z]{3}-\d{2}-\d{6}/.test(code) ? code.replace(/-\d{2}$/, '') : null;
}
