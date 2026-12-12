/**
 * Morocco eVisa: driver for the REAL portal, https://www.acces-maroc.ma (AngularJS).
 *
 * What is confirmed, and from where: the selectors below come from the live pages seen during Tal's own
 * application on 2026-11-27 (ISR-26-017644), recorded in morocco-evisa-family/targets/live.js. Each one is
 * checked on the page before use (form-change detection): anything missing, renamed or with a different option
 * list stops the run on that page with `formChanged`, and a person carries on with the assist sheet.
 *
 * NOT confirmed yet (nobody has seen these on the live portal): the cookie banner, the "Apply for eVisa"
 * dialog button, the step buttons' exact markup, how family members are added, the processing choice
 * (standard or express), the attachments page's file inputs, the review page and the validate button.
 * The driver does not guess these. A navigation button is clicked only when exactly one visible button
 * carries the expected text; otherwise the person is asked to click it. The run hands the filing over at the
 * first page it does not know ("Further information"), and the rest is done by a person with the assist sheet,
 * until those pages are confirmed at a supervised filing and added here.
 */
import { defaultOccupation, dmy, e164, fromMailbox, moroccoInputProblems, type Driver, type DriverOutcome, type DriverRunOptions } from '../drivers';
import { hostAllowed, type Portal } from '../portal';
import type { RunInput } from '../types';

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
 * trunk prefix of the national number the field takes (+972548008129 is typed as 0548008129, seen live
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
  },
};

/** Test passports, test emails and the mocks' fake nationality never go to the real portal. */
export function looksLikeTestData(input: RunInput): boolean {
  const domain = input.mailbox.trim().toLowerCase().split('@')[1] ?? '';
  if (/(^|\.)(test|example|invalid|localhost)$/.test(domain) || /(^|\.)example\.(com|net|org)$/.test(domain)) return true;
  return input.travelers.some((t) => /^ZZ\d{7}$/i.test(t.passport.number) || t.nationality === 'UTO' || /^(TESTER|TEST|DEMO)$/i.test(t.surname.trim()));
}

export function maLiveDriver(): Driver {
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
      return out;
    },
    run: (p, input, opts) => runLive(p, input, opts),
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

/**
 * Clicks the one visible button (by `selector`, else by its text); asks the person when there is not exactly one.
 * A disabled button stops the run naming the fields the portal marks invalid (seen live 2026-12-12: the
 * eligibility step's Next stayed disabled, and a plain click only timed out).
 */
async function clickButton(p: Portal, text: string, until: () => Promise<boolean>, selector?: string): Promise<void> {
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
    const moved = await waitUntil(until, p.stepTimeoutMs);
    if (moved) return;
  }
  await p.handoff('unverifiedPage', `Click "${text}" on this page (the automatic run could not confirm which button it is).`, until);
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

async function runLive(p: Portal, input: RunInput, opts: DriverRunOptions): Promise<DriverOutcome> {
  const lead = input.travelers[0]!;
  const mailboxMs = opts.mailboxTimeoutMs ?? 15 * 60_000;
  if (!input.consent.agencyMailbox) p.stop('noConsent', 'the order has no consent to use the agency mailbox');
  if (!input.consent.submitToGovernment) p.stop('noConsent', 'the order has no consent to accept the portal terms and make the statements');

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
  await clickButton(p, 'Verify', present(p, SEL.eligibility.dateOfBirth));
  await p.end();

  // 6. Eligibility step of the form (the link carries the lists; it asks for the date of birth)
  await p.begin('confirmEligibility');
  const e = SEL.eligibility;
  await p.expectPage('Eligibility step', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
  const firstTry = await eligibilityListsLoaded(p);
  if (firstTry) {
    // Reload once (not waitUntil 'networkidle': the portal never idles); the date of birth is set after it.
    await p.page.reload({ waitUntil: 'domcontentloaded' });
    await p.expectPage('Eligibility step after a reload', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
    const again = await eligibilityListsLoaded(p);
    if (again) p.stop('formChanged', `Eligibility step: the portal's lists did not load, also after a reload (${again})`);
  }
  await p.setQuietly(e.dateOfBirth, dmy(lead.dateOfBirth), 'Date of birth');
  await clickButton(p, 'Next', present(p, SEL.conditions), e.next);
  await p.end();

  // 7. Travel conditions: seven sworn statements, covered by the traveler's consent
  await p.begin('travelConditions');
  await p.expectPage('Travel conditions', [{ selector: SEL.conditions, what: 'Travel condition boxes', count: LIVE_CONDITIONS }]);
  await p.tickAll(SEL.conditions, LIVE_CONDITIONS, 'Travel conditions');
  await clickButton(p, 'Next', present(p, SEL.personal.surname));
  await p.end();

  // 8. Personal information and passport (the request code is created on "Next")
  await p.begin('personalInformation');
  const s = SEL.personal;
  const issuing = ISSUING_COUNTRY[lead.passport.issuingCountry ?? lead.nationality];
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
  const phone = phoneParts(lead.mobile);
  if (!phone) p.stop('badInput', 'the live driver knows the telephone country for Israel (+972) only');
  await p.fill(s.surname, lead.surname.toUpperCase(), 'Surname');
  await p.fill(s.givenNames, lead.givenNames.toUpperCase(), 'Given names');
  await p.setQuietly(s.dateOfBirth, dmy(lead.dateOfBirth), 'Date of birth');
  await p.fill(s.placeOfBirth, lead.placeOfBirth, 'Place of birth');
  await p.fill(s.passportNumber, lead.passport.number.toUpperCase(), 'Passport number');
  await p.select(s.issuingCountry, { value: issuing }, 'Country of issue');
  await p.setQuietly(s.issueDate, dmy(lead.passport.issueDate), 'Passport issue date');
  await p.setQuietly(s.expiryDate, dmy(lead.passport.expiryDate), 'Passport expiry date');
  // Seen live 2026-12-12: the portal refuses a passport valid for 90 days or less ("The validity of your passport
  // must be greater than 90 days"). Its reference date is not known, so there is no pre-check: report its message.
  await p.page.waitForTimeout(300);
  if (await p.find(s.expiryDate).evaluate((el, c) => el.classList.contains(c), s.expiryTooShort)) {
    const msg = await p.find('*:not(:has(*))').filter({ hasText: /validity of your passport/i }).first().textContent().catch(() => null);
    p.stop('badInput', `the portal refuses the passport expiry date: "${(msg ?? 'The validity of your passport must be greater than 90 days').replace(/\s+/g, ' ').trim()}"`);
  }
  await p.fill(s.mail, input.mailbox, 'Email');
  await fillPhone(p, phone);
  // The profession list has 124 entries; our answer is free text. An exact label is used; otherwise the owner's
  // rule (2026-12-12): Employee from 18 on the arrival date, Unemployed under 18.
  const professions = await p.find(s.profession).evaluate((el) => [...(el as HTMLSelectElement).options].map((o) => o.text.trim().toUpperCase()));
  const wanted = professions.includes(lead.occupation.trim().toUpperCase())
    ? lead.occupation.trim()
    : defaultOccupation(lead.dateOfBirth, input.trip.arrivalDate) === 'Unemployed' ? PROFESSION_UNEMPLOYED : PROFESSION_EMPLOYEE;
  if (professions.includes(wanted.toUpperCase())) {
    await p.select(s.profession, { label: wanted }, 'Profession');
    await clickButton(p, 'Next', present(p, SEL.trip.arrival), s.next);
  } else {
    await p.handoff('unverifiedPage', `On this page, pick the profession closest to "${lead.occupation || wanted}" (the list has no "${wanted}"). Then click "Next".`, present(p, SEL.trip.arrival));
  }
  const reference = await liveRequestCode(p);
  if (reference) await p.emit({ type: 'reference', reference });
  await p.end();

  // 9. Further information: the dates are known; family members and processing are not confirmed yet.
  await p.begin('furtherInformation');
  await p.expectPage('Further information', [
    { selector: SEL.trip.arrival, what: 'Arrival date' },
    { selector: SEL.trip.exit, what: 'Exit date' },
  ]);
  await p.setQuietly(SEL.trip.arrival, dmy(input.trip.arrivalDate), 'Arrival date');
  await p.setQuietly(SEL.trip.exit, dmy(input.trip.departureDate), 'Exit date');
  await p.banner('Automatic filing handed over: finish this page, the attachments, the review and validation with the assist sheet. The CAPTCHA and payment stay yours as always.', 'person');
  void opts.allowSubmit; // the live driver never reaches the validate button yet
  return {
    status: 'handedOver',
    reference,
    step: 'furtherInformation',
    detail: 'the live pages from here on (family members, processing, attachments, review, validation) are not confirmed for automation yet',
  };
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
