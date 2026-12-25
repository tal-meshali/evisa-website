/**
 * Morocco eVisa: driver for the REAL portal, https://www.acces-maroc.ma (AngularJS).
 *
 * What is confirmed, and from where: the selectors below come from the live pages of a real application on
 * 2026-11-27 (recorded in morocco-evisa-family/targets/live.js) and of supervised runs on 2026-12-12 and
 * 2026-12-25, all of them the LEAD traveler's pages, up to the file page. What the comments call "from the
 * portal's script" was read in its public front-end script (saved 2026-12-25) and NOT seen on a live page:
 * everything about family members, signing in without a code, and the different-email dialog. Each selector is
 * checked on the page before use (form-change detection): anything missing, renamed or with a different option
 * list stops the run on that page with `formChanged`, and a person carries on with the assist sheet.
 * When the portal itself says what is wrong, the stop quotes it instead: `portalRefused` (it refuses our data:
 * a field's validation message, a refused upload) or `portalUnavailable` (its "Technical error" toasts).
 *
 * Signing in: the emailed link either asks for the emailed code (seen live) or signs in at once and opens the
 * form at Eligibility (`signedIn`, from the script). An expired link opens the tracking page (from the script):
 * the run stops with `timeout`.
 *
 * A family is one request (file) with a row per traveler. The lead is filled and saved first (seen live), then
 * each further traveler (from the script): "Add beneficiary" opens the same form with nothing filled in, the
 * traveler's row exists from the travel conditions' Next on, and Save returns to the file page. After each Save
 * the file page must show that traveler's row and every earlier row unchanged. Next is clicked once per page: a
 * second click on the conditions' Next would add the traveler twice. When a traveler fails, the ones saved
 * before stay on the portal and the stop says, by position, who is saved and who is left.
 *
 * The run ends on that file page, before validation. "Enter" there is the FINAL validation and is never
 * clicked: with `allowSubmit: false` the run stops there with `submitDisabled` (the dry run, as the mock driver
 * does); with `allowSubmit: true` it hands over at "review", because validation, the processing choice
 * (standard or express, probably at payment) and payment are not confirmed for automation yet. "To Delete",
 * "Cancel" and the buttons of the different-email dialog are never clicked either.
 *
 * Session expiry (seen live 2026-12-12): the portal's session ends about 15 minutes after the emailed code, and
 * the next click then lands on the tracking page (#/e-visa/recherche). The run resumes the request there without
 * a CAPTCHA: File Number and email, "Track", the emailed code, "Verify", the file page. Its rows are matched to
 * the travelers (`matchRows`): one saved in this run is left alone, one with a row is reopened with "To Modify"
 * and goes through the form again from Eligibility (every value written again; a file uploaded only where its
 * row still shows "Select file"), one without a row is added. At most MAX_RESUMES times without a newly saved
 * traveler. An expiry before a request number exists stops with `timeout`: nothing to resume, the run starts
 * again from the home page. `input.resume` starts a run that way for a request saved earlier; the file page does
 * not say whether an earlier run finished a traveler, so every row is then reopened and saved again.
 *
 * NOT automated: validation and payment. Where the lead's pages have a navigation button the run cannot
 * identify, the person is asked to click it; for a family member the run stops instead.
 */
import fs from 'node:fs';
import path from 'node:path';
import { defaultOccupation, dmy, e164, fromMailbox, moroccoInputProblems, type Driver, type DriverOutcome, type DriverRunOptions } from '../drivers';
import { asStop, hostAllowed, PORTAL_TECHNICAL_ERROR, quotePortal, StopRun, type Portal } from '../portal';
import type { RunInput, RunTraveler } from '../types';

export const LIVE_HOSTS = ['acces-maroc.ma'] as const;
export const LIVE_START_URL = 'https://www.acces-maroc.ma/#/';
/** The portal's tracking page: resumes a saved request with its number, the email and an emailed code. */
export const LIVE_TRACKING_URL = 'https://www.acces-maroc.ma/#/e-visa/recherche';
/** Resumes after a session expiry with no traveler saved in between; one more expiry stops the run. */
const MAX_RESUMES = 2;

/** Option values read from the live home page on 2026-11-27. */
const HOME = {
  nationality: { ISR: '615' } as Record<string, string>,
  residence: { ISR: '516' } as Record<string, string>,
  passportOrdinary: '9',
  eventNo: '0',
  purpose: { tourism: '28', business: '58' } as Record<string, string>,
  otherVisaNone: '21',
};
/**
 * Option values of the form's own Eligibility step, which a family member gets empty (the emailed link prefills
 * the lead's). From the portal's script, 2026-12-25; not the home page's values.
 */
const FORM_ELIGIBILITY = {
  nationality: { ISR: 'ISR' } as Record<string, string>,
  residence: { ISR: 'ISR' } as Record<string, string>,
  passportOrdinary: 'POR',
  purpose: { tourism: 'OR.1', business: 'OR.3' } as Record<string, string>,
  otherVisaNone: 'AUCUN',
};
/** Travelers in one request (MAX_EVISA_DEMANDE_PAR_DOSSIER in the portal's script; the button is disabled at 10). */
const MAX_TRAVELERS = 10;
/** The form's own patterns, from the portal's script: names and place of birth, and passport number. */
const NAME_PATTERN = /^[a-zA-Z0-9'\-_/. ]+$/;
const PASSPORT_PATTERN = /^[A-Za-z0-9]+$/;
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
/**
 * A toast that says the session ended. NOT seen live (on 2026-12-12 the portal only moved to the tracking page);
 * these are the usual wordings, so an expiry that shows one is not mistaken for a form change.
 */
const SESSION_EXPIRED = /session[^.]{0,40}(expir|ended|timed? ?out)|expired session|unauthori[sz]ed|\b401\b|(log|sign) ?in again/i;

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
    /** The step's other lists, chosen for a family member only. From the portal's script. */
    residence: 'select[name="paysResidenceSelected"]',
    passportType: 'select[name="typePasseportSelected"]',
    purpose: 'select[name="categorieVisaSelected"]',
    otherVisa: 'select[name="visaAdditionnelSelected"]',
    /** The dialog Next opens instead of moving on when the answers do not lead to an eVisa. From the script. */
    result: '.result-admissibilite',
    next: '[ng-click="eVisaCrtl.goToClause()"]',
  },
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
  },
  /** The tracking page (#/e-visa/recherche), seen live 2026-12-12: buttons "Track", then "Verify" / "Resend code". */
  tracking: {
    number: ng('rechercheCtrl.numDossier', 'input'),
    email: ng('rechercheCtrl.email', 'input'),
    otp: ng('rechercheCtrl.otpCode', 'input'),
  },
  /** The file page after Save, seen live 2026-12-12: the review before validation. */
  file: {
    /** "To Modify": reopens the request's form at Eligibility. */
    edit: '[ng-click="eVisaCrtl.editDemande(demande)"]',
    /** A request row (Application Number | Family Name | First name | Passport number | Action). */
    row: 'tr:has([ng-click="eVisaCrtl.editDemande(demande)"])',
    message: 'text=/Before validating your request/i',
    /** "Enter": the FINAL validation. Never clicked by this driver. */
    validate: '[ng-click="eVisaCrtl.validateDossier()"]',
    addBeneficiary: '[ng-click="eVisaCrtl.addBeneficiaire()"]',
    /** "Your eVisa will be valid until DD/MM/YYYY for a single entry and a stay of 30 days maximum", Ok. */
    validityOk: '[ng-click="$ctrl.cancel()"]',
  },
  /**
   * Any save opens this dialog when the passport already has a request under another email address (Yes / No).
   * From the portal's script. Never answered: Yes can cost a new payment, No leaves the form.
   */
  emailDialog: '.modal-email-different, [ng-click^="modalConfirmationEmailDifferentCtrl."]',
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

export function maLiveDriver(): Driver {
  return {
    id: 'ma-live',
    country: 'MA',
    environment: 'live',
    startUrl: LIVE_START_URL,
    startUrlFor: (input) => (input.resume ? LIVE_TRACKING_URL : LIVE_START_URL),
    allowedHosts: LIVE_HOSTS,
    check(input) {
      const out = moroccoInputProblems(input);
      if (looksLikeTestData(input)) out.push('test data (fake passport, test email or test name) is never sent to the real portal');
      if (!HOME.purpose[input.trip.purpose] || !FORM_ELIGIBILITY.purpose[input.trip.purpose]) out.push('the purpose has no code on the live form');
      if (input.travelers.length > MAX_TRAVELERS) out.push(`the portal takes at most ${MAX_TRAVELERS} travelers in one request, this filing has ${input.travelers.length}`);
      const passports = new Set<string>();
      for (const [i, t] of input.travelers.entries()) {
        const problem = (what: string) => out.push(`traveler ${i + 1}: ${what}`);
        const residence = t.residence ?? t.nationality;
        if (!HOME.nationality[t.nationality] || !FORM_ELIGIBILITY.nationality[t.nationality]) problem('the live driver knows the nationality list codes for Israel only');
        if (!HOME.residence[residence] || !FORM_ELIGIBILITY.residence[residence]) problem('the live driver knows the residence list codes for Israel only');
        if (!ISSUING_COUNTRY[t.passport.issuingCountry ?? t.nationality]) problem('the live driver knows the country-of-issue code for Israel only');
        if (e164(t.mobile) && !phoneParts(t.mobile)) problem('the live driver knows the telephone country for Israel (+972) only');
        // A family member may give no mobile (the lead's number is used), but not half of one.
        if (i > 0 && t.mobile.trim() && !e164(t.mobile)) problem('the mobile number is not a full international number');
        for (const [what, v] of [['family name', t.surname], ['first name', t.givenNames], ['place of birth', t.placeOfBirth]] as const)
          if (!NAME_PATTERN.test(v.trim())) problem(`the ${what} is empty or has a character the portal does not take (it takes English letters, digits, spaces and ' - _ / .)`);
        const passport = t.passport.number.trim().toUpperCase();
        if (!PASSPORT_PATTERN.test(passport)) problem('the passport number is empty or has a character the portal does not take (it takes letters and digits)');
        // The file page's rows are matched to the travelers by passport number.
        if (passport && passports.has(passport)) problem('another traveler of this filing has the same passport number');
        passports.add(passport);
      }
      return out;
    },
    run: (p, input, opts) => runLive(p, input, opts),
  };
}

/**
 * The input for a run that resumes a request saved on the portal earlier (the back office has its number): the
 * run opens the tracking page instead of the home page, so no CAPTCHA. The driver's check refuses a number that
 * is not like ISR-26-NNNNNN.
 */
export function resumeInput(input: RunInput, reference: string): RunInput {
  return { ...input, resume: { reference: reference.trim().toUpperCase() } };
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
 * eligibility step's Next stayed disabled, and a plain click only timed out): `portalRefused` quoting the
 * portal's messages next to those fields, or `formChanged` when the portal shows none.
 * `once`: nobody is asked to click (again): the run stops when the button is not there or the click did not lead on.
 */
async function clickButton(p: Portal, text: string, until: () => Promise<boolean>, { selector, once = false }: { selector?: string; once?: boolean } = {}): Promise<void> {
  p.onPortal();
  // An expired session sends the browser to the tracking page, and a save can open the different-email dialog:
  // stop waiting as soon as one of them shows.
  const answered = async () => (await until()) || (await emailDialogOpen(p)) || !!(await sessionExpired(p));
  const settle = async () => {
    await stopOnEmailDialog(p);
    await throwIfExpired(p, until);
  };
  const buttons = selector
    ? p.find(selector)
    : p.page.locator('button:visible, a.btn:visible, input[type="button"]:visible, input[type="submit"]:visible').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`, 'i') });
  const n = await buttons.count();
  if (n === 1) {
    // Angular enables the button in its next digest: give it a moment before calling it disabled.
    if (!(await waitUntil(() => buttons.isEnabled(), 5_000))) {
      const invalid = await invalidFields(p);
      const said = invalid.filter((f) => f.messages.length);
      if (said.length) p.stop('portalRefused', quotePortal(`${said.map((f) => `${f.field}: "${f.messages.join(' / ')}"`).join('; ')} ("${text}" stays disabled)`, 300));
      p.stop('formChanged', `"${text}" stays disabled${invalid.length ? `; the portal marks these fields invalid: ${invalid.map((f) => f.label).join(', ')}` : ' and no field is marked invalid'}`);
    }
    const before = await p.portalMessages();
    await buttons.click({ timeout: p.stepTimeoutMs });
    const moved = await waitUntil(answered, p.stepTimeoutMs);
    await settle();
    if (moved) return;
    if (once) await stopNotMoved(p, text, before);
  }
  if (once) p.stop('formChanged', `${n === 0 ? 'no' : n} "${text}" button${n > 1 ? 's' : ''} on this page`);
  await p.handoff('unverifiedPage', `Click "${text}" on this page (the automatic run could not confirm which button it is).`, answered);
  await settle();
}

/** A click that led nowhere and is not repeated: stops quoting what the portal said since the click. */
async function stopNotMoved(p: Portal, text: string, before: readonly string[]): Promise<never> {
  if (await p.find(SEL.eligibility.result).count())
    p.stop('portalRefused', `after "${text}" the portal showed its eligibility result instead of going on: these answers do not lead to an eVisa`);
  // Toasts outlive navigation: only a message that was not there before the click is about this click.
  const said = (await p.portalMessages()).filter((m) => !before.includes(m));
  const technical = said.find((m) => PORTAL_TECHNICAL_ERROR.test(m));
  if (technical) p.stop('portalUnavailable', `"${text}" did not go through (not clicked again): "${technical}"`);
  if (said.length) p.stop('portalRefused', `"${text}" did not go through (not clicked again): "${quotePortal(said.join(' / '))}"`);
  return p.stop('formChanged', `"${text}" did not lead to the expected page (not clicked again)${await toastText(p)}`);
}

const emailDialogOpen = async (p: Portal): Promise<boolean> => (await p.find(SEL.emailDialog).count().catch(() => 0)) > 0;
/** The dialog's own text is not quoted: it can name the other email address. */
async function stopOnEmailDialog(p: Portal): Promise<void> {
  if (await emailDialogOpen(p))
    p.stop('portalRefused', 'the portal says this passport already has a request under a different email address and asks whether to go on. Going on can cost a new payment, so the run does not answer: a person decides in the filing browser');
}

/** The portal ended the session: the run resumes the request (or stops when there is none yet). */
class SessionExpired extends Error {
  constructor(readonly how: string) {
    super(`session expired: ${how}`);
    this.name = 'SessionExpired';
  }
}

/**
 * What shows the session ended, or null: the tracking page's URL or form (seen live 2026-12-12, after Next), or
 * a session toast (not seen live). Read only.
 */
async function sessionExpired(p: Portal): Promise<string | null> {
  if (p.page.isClosed()) return null;
  const tracking = await trackingPage(p);
  if (tracking) return tracking;
  const expired = (await p.portalMessages().catch(() => [] as string[])).find((m) => SESSION_EXPIRED.test(m));
  return expired ? `the portal shows "${expired.slice(0, 150)}"` : null;
}

/** What shows the browser is on the tracking page (its URL or its form), or null. Read only. */
async function trackingPage(p: Portal): Promise<string | null> {
  let hash = '';
  try {
    hash = new URL(p.page.url()).hash;
  } catch {
    /* no URL: not the tracking page */
  }
  if (hash.startsWith('#/e-visa/recherche')) return 'the portal sent the browser to its tracking page';
  if ((await p.find(SEL.tracking.number).count().catch(() => 0)) > 0) return 'the portal shows its tracking form';
  return null;
}

/** Throws SessionExpired when the page did not reach `until` because the session ended. */
async function throwIfExpired(p: Portal, until: () => Promise<boolean>): Promise<void> {
  if (await until().catch(() => false)) return;
  const how = await sessionExpired(p);
  if (how) throw new SessionExpired(how);
}

/** The session expiry behind an error of a form step, or null when it is something else. */
async function expiryBehind(p: Portal, e: unknown): Promise<string | null> {
  if (e instanceof SessionExpired) return e.how;
  if (e instanceof StopRun && e.reason !== 'formChanged' && e.reason !== 'timeout') return null;
  return sessionExpired(p);
}

/** The visible toasts' text, for a stop message ('' when none). */
async function toastText(p: Portal): Promise<string> {
  const all = await p.portalMessages().catch(() => [] as string[]);
  return all.length ? `; the portal shows "${all.join(' / ').slice(0, 200)}"` : '';
}

async function waitUntil(fn: () => Promise<boolean>, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn().catch(() => false)) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

/**
 * Where a field's own validation message sits: the field's group (Bootstrap `.form-group`, or the table cell),
 * else its parent; inside it, the help text or ng-messages the portal shows (seen live 2026-12-12: `.help-block`).
 */
const FIELD_BOX = '.form-group, td';
const FIELD_MESSAGES = '.help-block, [ng-messages] > *, .text-danger';

/**
 * Reads one field in the page: its name (or model), the failing AngularJS rules and the visible validation
 * messages next to it (whitespace collapsed, no duplicates). Self-contained: it runs inside the page.
 */
const readField = (el: Element, { box, msgs }: { box: string; msgs: string }) => {
  const rules = [...el.classList].filter((c) => c.startsWith('ng-invalid-')).map((c) => c.slice('ng-invalid-'.length));
  const field = el.getAttribute('name') || el.getAttribute('ng-model') || el.tagName.toLowerCase();
  const group = el.closest(box) ?? el.parentElement;
  const texts = group
    ? [...group.querySelectorAll(msgs)].filter((m) => (m as HTMLElement).offsetParent !== null).map((m) => (m.textContent ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean)
    : [];
  return { field, label: `${field}${rules.length ? ` (${rules.join(', ')})` : ''}`, messages: [...new Set(texts)] };
};
const FIELD_ARGS = { box: FIELD_BOX, msgs: FIELD_MESSAGES };

/**
 * Visible form fields AngularJS marks invalid: `label` is the name (or model) with the failing rules, `field`
 * the name alone, `messages` what the portal shows next to the field. Read only.
 */
async function invalidFields(p: Portal): Promise<Array<{ field: string; label: string; messages: string[] }>> {
  const loc = p.find('input.ng-invalid, select.ng-invalid, textarea.ng-invalid');
  const out: Array<{ field: string; label: string; messages: string[] }> = [];
  for (let i = 0, n = await loc.count().catch(() => 0); i < n; i++) {
    const f = await loc.nth(i).evaluate(readField, FIELD_ARGS).catch(() => null);
    if (f) out.push({ ...f, messages: f.messages.map((m) => quotePortal(m)) });
  }
  return out;
}

/**
 * Waits for the eligibility step's lists. Seen live 2026-12-12: they sometimes fail to load (a "Technical error"
 * toast, a nationality list of one entry, Next disabled) and a page reload fixed it. Returns null when loaded,
 * else the portal's technical-error message (null when it shows none).
 */
async function eligibilityListsLoaded(p: Portal): Promise<{ toast: string | null } | null> {
  const loaded = async () => (await p.find(SEL.eligibility.nationality).evaluate((el) => (el as HTMLSelectElement).options.length).catch(() => 0)) > 1;
  await waitUntil(async () => (await loaded()) || !!(await p.technicalError()), p.stepTimeoutMs);
  const toast = await p.technicalError();
  if (toast) return { toast };
  return (await loaded()) ? null : { toast: null };
}

const present = (p: Portal, selector: string) => async () => (await p.find(selector).count()) > 0;

/** A row of the file page. The portal leaves names and passport empty until Personal information is saved. */
interface FileRow {
  /** ISR-26-NNNNNN-NN */
  number: string;
  /** ISR-26-NNNNNN: the request (file) */
  reference: string;
  surname: string;
  givenNames: string;
  passport: string;
}

/** What a live run knows across a resume. Travelers are named by their index in the filing. */
interface LiveRun {
  /** The request number (ISR-26-NNNNNN), once the portal created it. */
  reference: string | null;
  /** Mailbox messages whose code was used already (a resume asks for a new one). */
  usedCodes: string[];
  /** The file page's rows, as last read. */
  rows: FileRow[];
  /** Each traveler's full number (ISR-26-NNNNNN-NN), once a row or the form showed it. */
  numbers: Map<number, string>;
  /** Travelers saved and checked on the file page in this run. */
  saved: Set<number>;
  /** Resumes since the last traveler was saved. */
  resumes: number;
  /** Family members who gave no mobile number: the lead's was entered. */
  leadPhone: Set<number>;
}

const inCapitals = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim().toUpperCase();
const passportOf = (t: RunTraveler) => inCapitals(t.passport.number);
/** A family member's step carries the position; the lead's keep the names they have in a filing of one. */
const stepFor = (step: string, input: RunInput, i: number) => (i === 0 ? step : `${step} (traveler ${i + 1} of ${input.travelers.length})`);

async function runLive(p: Portal, input: RunInput, opts: DriverRunOptions): Promise<DriverOutcome> {
  const mailboxMs = opts.mailboxTimeoutMs ?? 15 * 60_000;
  if (!input.consent.agencyMailbox) p.stop('noConsent', 'the order has no consent to use the agency mailbox');
  if (!input.consent.submitToGovernment) p.stop('noConsent', 'the order has no consent to accept the portal terms and make the statements');
  // Everyone's files are checked before the portal is touched: a request created and then abandoned for a file
  // the portal would refuse helps nobody.
  const fileProblems = input.travelers.flatMap((t, i) => attachmentProblems(t.files).map((x) => `traveler ${i + 1}: ${x}`));
  if (fileProblems.length) p.stop('badInput', fileProblems.join('; '));

  const run: LiveRun = { reference: input.resume?.reference ?? null, usedCodes: [], rows: [], numbers: new Map(), saved: new Set(), resumes: 0, leadPhone: new Set() };
  if (!input.resume) {
    try {
      await startRequest(p, input, run, mailboxMs);
    } catch (e) {
      // A timeout here already says what did not come (an expired link, no email, nobody at the CAPTCHA).
      const how = e instanceof StopRun && e.reason === 'timeout' ? null : await expiryBehind(p, e);
      if (!how) throw e;
      stopWithoutNumber(p, how);
    }
  }
  try {
    if (input.resume) await resumeRequest(p, input, run, mailboxMs);
    return await fileTravelers(p, input, opts, run, mailboxMs);
  } catch (e) {
    let stop = asStop(p, e);
    // The dialog can also be what blocked a later action on the page.
    if (stop.reason === 'formChanged') await stopOnEmailDialog(p).catch((d) => (stop = asStop(p, d)));
    if (input.travelers.length === 1 || stop.reason === 'submitDisabled') throw stop;
    throw new StopRun(stop.reason, stop.step, `${familyState(input, run)}${stop.detail}`);
  }
}

function stopWithoutNumber(p: Portal, how: string): never {
  p.stop('timeout', `the portal session expired (${how}) before a request number existed: there is nothing to resume, so the run must start again from the home page (with a new CAPTCHA)`);
}

/** "ISR-26-NNNNNN-01, -02": the travelers' numbers, in filing order. */
const numbersText = (run: LiveRun, who: readonly number[]) =>
  who.map((i) => run.numbers.get(i) ?? '').filter(Boolean).map((n, k) => (k === 0 ? n : n.slice(-3))).join(', ');

const leadPhoneText = (run: LiveRun) =>
  run.leadPhone.size ? `; no mobile number was given for traveler ${[...run.leadPhone].map((i) => i + 1).join(', ')}: the lead traveler's number is entered` : '';

/** For a stop in a family: who is saved on the portal and who is left, by position (never a name). */
function familyState(input: RunInput, run: LiveRun): string {
  const all = input.travelers.map((_, i) => i);
  const saved = all.filter((i) => run.saved.has(i));
  const left = all.filter((i) => !run.saved.has(i));
  const list = left.map((i) => (run.numbers.has(i) ? `${i + 1} (has row ${run.numbers.get(i)!.slice(-3)}, not finished)` : `${i + 1}`)).join(', ');
  return `Saved: ${saved.length ? `traveler ${saved.map((i) => i + 1).join(', ')} of ${all.length} (${numbersText(run, saved)})` : `none of ${all.length} travelers`}. `
    + `Left: ${left.length ? `traveler ${list}` : 'none'}${leadPhoneText(run)}. Stopped${left.length ? ` at traveler ${left[0]! + 1} of ${all.length}` : ''}: `;
}

/**
 * Every traveler, one after the other, from the form to the file page, then the review. Starts with the lead's
 * form open (a new request) or on the file page (a resumed one). An expired session is resumed and goes on with
 * the first traveler this run has not saved.
 */
async function fileTravelers(p: Portal, input: RunInput, opts: DriverRunOptions, run: LiveRun, mailboxMs: number): Promise<DriverOutcome> {
  let leadOpen = !input.resume;
  for (;;) {
    try {
      for (const i of input.travelers.keys()) {
        if (run.saved.has(i)) continue;
        const added = leadOpen ? false : await openTraveler(p, input, run, i);
        leadOpen = false;
        await travelerForm(p, input, run, i, added);
      }
      return await review(p, input, opts, run);
    } catch (e) {
      const how = await expiryBehind(p, e);
      if (!how) throw e;
      if (!run.reference) stopWithoutNumber(p, how);
      if (run.resumes >= MAX_RESUMES)
        p.stop('timeout', `the portal session expired again (${how}) after ${MAX_RESUMES} resumes in this run${input.travelers.length > 1 ? ' without saving a traveler' : ''}; request ${run.reference} is kept by the portal and can be resumed from its tracking page`);
      run.resumes++;
      leadOpen = false;
      await resumeRequest(p, input, run, mailboxMs);
    }
  }
}

/** Home page, email, CAPTCHA (a person), the emailed link and code: a new request, at its Eligibility step. */
async function startRequest(p: Portal, input: RunInput, run: LiveRun, mailboxMs: number): Promise<void> {
  const lead = input.travelers[0]!;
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
  const staleError = await p.technicalError(); // a toast from an earlier page outlives the navigation
  await p.page.goto((link as { value: string }).value);
  await p.end();

  // 5. One-time code from the second email, unless the portal signs in from the link alone
  await p.begin('oneTimeCode');
  if (await signedIn(p, staleError)) {
    await p.emit({ type: 'codeNotAsked' });
    await p.end();
    return;
  }
  await p.expectPage('One-time code page', [{ selector: SEL.otp, what: 'Code box' }]);
  const code = await fromMailbox(p, 'otp', opened, mailboxMs);
  run.usedCodes.push(code.messageId);
  await p.fill(SEL.otp, code.value, 'Code box');
  await clickButton(p, 'Verify', present(p, SEL.eligibility.dateOfBirth));
  await p.end();
}

/**
 * After the emailed link opened: true when the form is already at Eligibility (signed in without a code), false
 * for the code field or a page the caller's check will name. Stops for an expired link (the tracking page) and
 * for a new technical-error toast. Only the code field was seen live; the rest is from the portal's script.
 */
async function signedIn(p: Portal, staleError: string | null): Promise<boolean> {
  const code = present(p, SEL.otp);
  const form = present(p, SEL.eligibility.dateOfBirth);
  const landed = async () => (await code()) || (await form()) || !!(await trackingPage(p));
  const failed = async () => {
    const toast = await p.technicalError();
    return !!toast && toast !== staleError;
  };
  await waitUntil(async () => (await landed()) || (await failed()), p.stepTimeoutMs);
  // The form's own lists can raise the same toast while the page is still loading: give the page a moment.
  if (!(await landed())) await waitUntil(landed, 3_000);
  if (await form()) return true;
  if (await code()) return false;
  if (await trackingPage(p))
    p.stop('timeout', 'the emailed link has expired: the portal opened its tracking page instead of the form. No request exists yet, so the run must start again from the home page (with a new CAPTCHA)');
  const toast = await p.technicalError();
  if (toast) p.stop('portalUnavailable', `the emailed link did not open the form: "${toast}"`);
  return false;
}

/**
 * Reopens a saved request through the tracking page (seen live 2026-12-12, no CAPTCHA): File Number and email,
 * "Track", the emailed code, "Verify", then the file page, whose rows are matched to the travelers.
 * Any surprise stops the run: there is nobody to hand a page to in the middle of a resume.
 */
async function resumeRequest(p: Portal, input: RunInput, run: LiveRun, mailboxMs: number): Promise<void> {
  const reference = run.reference!;
  await p.begin('resume');
  const t = SEL.tracking;
  if (!(await p.find(t.number).count())) await p.page.goto(LIVE_TRACKING_URL);
  await p.expectPage('Tracking page', [
    { selector: t.number, what: 'File Number' },
    { selector: t.email, what: 'Email' },
  ]);
  await p.fill(t.number, reference, 'File Number');
  await p.fill(t.email, input.mailbox, 'Email');
  const since = new Date();
  await clickOnly(p, 'Track', present(p, t.otp), 'the code field');
  const code = await fromMailbox(p, 'otp', since, mailboxMs, run.usedCodes);
  run.usedCodes.push(code.messageId);
  await p.fill(t.otp, code.value, 'Code');
  await clickOnly(p, 'Verify', present(p, SEL.file.row), 'the file page');
  run.rows = await readRows(p);
  matchRows(p, input, run);
  await p.end();
}

/** Reads the request rows of the file page. */
async function readRows(p: Portal): Promise<FileRow[]> {
  const rows: FileRow[] = [];
  for (const row of await p.find(SEL.file.row).all()) {
    const cells = (await row.locator('td').allTextContents()).map((c) => c.replace(/\s+/g, ' ').trim());
    const number = /^([A-Z]{3}-\d{2}-\d{6})-\d{2}$/.exec(cells[0] ?? '');
    if (!number) p.stop('formChanged', 'File page: a request row does not start with an application number (XXX-26-NNNNNN-01)');
    rows.push({ number: number[0], reference: number[1]!, surname: inCapitals(cells[1]), givenNames: inCapitals(cells[2]), passport: inCapitals(cells[3]) });
  }
  return rows;
}

/**
 * Finds each row's traveler after tracking: by the full number when this run knows it, else by passport number.
 * One row may be empty (the session ended after its travel conditions, from the portal's script): it belongs to
 * the first traveler without a row. Any other row stops the run: it is not ours to touch or to build on.
 */
function matchRows(p: Portal, input: RunInput, run: LiveRun): void {
  const stop = (why: string): never => p.stop('formChanged', `File page after tracking: ${why}`);
  const found = new Map<number, string>();
  let empty: FileRow | null = null;
  for (const row of run.rows) {
    if (row.reference !== run.reference) stop(`row ${row.number} is not of request ${run.reference}`);
    let i = [...run.numbers].find(([, number]) => number === row.number)?.[0] ?? -1;
    const byPassport = row.passport ? input.travelers.findIndex((t) => passportOf(t) === row.passport) : -1;
    if (i >= 0 && row.passport && byPassport !== i) stop(`row ${row.number} no longer has the passport number of traveler ${i + 1}`);
    if (i < 0 && !row.surname && !row.givenNames && !row.passport) {
      if (empty) stop(`rows ${empty.number} and ${row.number} are both empty`);
      empty = row;
      continue;
    }
    if (i < 0) i = byPassport;
    if (i < 0) stop(`row ${row.number} is none of this filing's travelers`);
    if (found.has(i)) stop(`rows ${found.get(i)} and ${row.number} are both traveler ${i + 1}`);
    found.set(i, row.number);
  }
  if (empty) {
    const i = input.travelers.findIndex((_, k) => !found.has(k));
    if (i < 0) stop(`row ${empty.number} is empty and every traveler has another row`);
    found.set(i, empty.number);
  }
  if (!found.has(0)) stop('the lead traveler has no row');
  for (const i of run.saved) if (!found.has(i)) stop(`the row of traveler ${i + 1}, saved before, is gone`);
  run.numbers = found;
}

/**
 * Opens traveler `i`'s form at Eligibility from the file page: "To Modify" on their row, or "Add beneficiary"
 * when they have none. Returns true when they were added (an empty form: from the portal's script, not seen live).
 */
async function openTraveler(p: Portal, input: RunInput, run: LiveRun, i: number): Promise<boolean> {
  const number = run.numbers.get(i);
  const opened = present(p, SEL.eligibility.dateOfBirth);
  if (number) {
    if (i > 0) await p.begin(stepFor('reopenTraveler', input, i));
    await p.find(SEL.file.row).filter({ hasText: number }).locator(SEL.file.edit).click({ timeout: p.stepTimeoutMs });
    await waitUntil(async () => (await opened()) || !!(await sessionExpired(p)), p.stepTimeoutMs);
    await throwIfExpired(p, opened);
    if (!(await opened())) p.stop('formChanged', `"To Modify" did not open the form at Eligibility${await toastText(p)}`);
  } else {
    await p.begin(stepFor('addBeneficiary', input, i));
    await clickButton(p, 'Add beneficiary', opened, { selector: SEL.file.addBeneficiary, once: true });
  }
  // The form must hold this traveler: writing over another one would lose them.
  const open = await liveNumber(p);
  if (open && open !== number) p.stop('formChanged', `the form that opened is request ${open}, not ${number ?? 'a new traveler'}`);
  if (i > 0) await p.end();
  return !number;
}

/** Clicks the one visible button with this text and waits for `until`; stops (no hand-off) otherwise. */
async function clickOnly(p: Portal, text: string, until: () => Promise<boolean>, what: string): Promise<void> {
  p.onPortal();
  const b = p.page.locator('button:visible, a.btn:visible, input[type="submit"]:visible').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`, 'i') });
  const n = await b.count();
  if (n !== 1) p.stop('formChanged', `Tracking page: ${n === 0 ? 'no' : n} "${text}" button${n > 1 ? 's' : ''}`);
  await b.click({ timeout: p.stepTimeoutMs });
  if (!(await waitUntil(until, p.stepTimeoutMs))) p.stop('formChanged', `Tracking page: "${text}" did not lead to ${what}${await toastText(p)}`);
}

/**
 * Records the number the form holds for traveler `i`, and the request number (emitted once per new number). From
 * the portal's script it exists from the travel conditions' Next on; seen live on Personal information.
 */
async function noteNumber(p: Portal, run: LiveRun, i: number): Promise<void> {
  const number = await liveNumber(p);
  if (!number) return;
  const reference = number.replace(/^(.{13})-\d{2}$/, '$1');
  if (run.rows.some((r) => r.number === number && run.numbers.get(i) !== number)) p.stop('formChanged', `the form holds request ${number}, another traveler's`);
  if (run.rows.length && reference !== run.reference) p.stop('formChanged', `the form holds request ${number}, outside request ${run.reference}`);
  if (number !== reference) run.numbers.set(i, number);
  await noteReference(p, run, reference);
}

async function noteReference(p: Portal, run: LiveRun, reference: string): Promise<void> {
  if (reference === run.reference) return;
  run.reference = reference;
  await p.emit({ type: 'reference', reference });
}

/** A traveler whose form is open. */
interface Visit {
  i: number;
  t: RunTraveler;
  /** Added with "Add beneficiary" just now: nothing is filled in and no file is there yet. */
  added: boolean;
  /** A family member: nothing is left to a person in the middle of the form, the run stops instead. */
  member: boolean;
}

/**
 * One traveler's form from Eligibility to the file page. Entered after the emailed link or code, after "Add
 * beneficiary" or after "To Modify", so every step writes its values again (a resumed form came back with
 * Personal information empty).
 */
async function travelerForm(p: Portal, input: RunInput, run: LiveRun, i: number, added: boolean): Promise<void> {
  const v: Visit = { i, t: input.travelers[i]!, added, member: i > 0 };
  const step = async (name: string, page: () => Promise<void>) => {
    await p.begin(stepFor(name, input, i));
    await page();
    await p.end();
  };
  await step('confirmEligibility', () => eligibilityStep(p, input, v));
  await step('travelConditions', () => conditionsStep(p, run, v));
  await step('personalInformation', () => personalStep(p, input, run, v));
  await step('furtherInformation', () => tripStep(p, input, v));
  await step('attachments', async () => {
    await attachmentsStep(p, v);
    await checkSaved(p, run, v);
  });
}

/**
 * 6. Eligibility step of the form. The emailed link fills the lead's lists and leaves the date of birth; a family
 * member's step is empty (from the portal's script), so every list is chosen.
 */
async function eligibilityStep(p: Portal, input: RunInput, { t, member }: Visit): Promise<void> {
  const e = SEL.eligibility;
  await p.expectPage('Eligibility step', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
  if (member) {
    const f = FORM_ELIGIBILITY;
    const lists = [
      { selector: e.nationality, what: 'Nationality list', value: f.nationality[t.nationality]! },
      { selector: e.residence, what: 'Residence list', value: f.residence[t.residence ?? t.nationality]! },
      { selector: e.passportType, what: 'Passport type list', value: f.passportOrdinary },
      { selector: e.purpose, what: 'Purpose list', value: f.purpose[input.trip.purpose]! },
      { selector: e.otherVisa, what: 'Other visa list', value: f.otherVisaNone },
    ];
    // No reload when they are missing: it would lose a traveler who is not saved yet.
    await p.expectPage('Eligibility step', lists.map((l) => ({ selector: l.selector, what: l.what, options: [l.value], by: 'value' as const }))).catch(async (err) => {
      const toast = await p.technicalError();
      if (toast) p.stop('portalUnavailable', `Eligibility step: the portal's lists did not load: "${toast}"`);
      throw err;
    });
    for (const l of lists) await p.select(l.selector, { value: l.value }, l.what);
  } else {
    const firstTry = await eligibilityListsLoaded(p);
    if (firstTry) {
      // Reload once (not waitUntil 'networkidle': the portal never idles); the date of birth is set after it.
      await p.page.reload({ waitUntil: 'domcontentloaded' });
      await p.expectPage('Eligibility step after a reload', [{ selector: e.dateOfBirth, what: 'Date of birth' }]);
      const again = await eligibilityListsLoaded(p);
      if (again?.toast) p.stop('portalUnavailable', `Eligibility step: the portal's lists did not load, also after a reload: "${again.toast}"`);
      if (again) p.stop('formChanged', 'Eligibility step: the nationality list did not load, also after a reload, and the portal shows no message');
    }
  }
  await p.setQuietly(e.dateOfBirth, dmy(t.dateOfBirth), 'Date of birth');
  await clickButton(p, 'Next', present(p, SEL.conditions), { selector: e.next, once: member });
}

/**
 * 7. Travel conditions: seven sworn statements, covered by the traveler's consent. Next saves the traveler into
 * the request (from the portal's script), and a second click would add them again: clicked once, for the lead too.
 */
async function conditionsStep(p: Portal, run: LiveRun, { i }: Visit): Promise<void> {
  await p.expectPage('Travel conditions', [{ selector: SEL.conditions, what: 'Travel condition boxes', count: LIVE_CONDITIONS }]);
  await p.tickAll(SEL.conditions, LIVE_CONDITIONS, 'Travel conditions');
  await clickButton(p, 'Next', present(p, SEL.personal.surname), { once: true });
  await noteNumber(p, run, i);
}

/** 8. Personal information and passport. */
async function personalStep(p: Portal, input: RunInput, run: LiveRun, { i, t, member }: Visit): Promise<void> {
  const s = SEL.personal;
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
  // The portal requires a telephone for everyone (from its script). A family member without one gets the lead's.
  if (member && !t.mobile.trim()) run.leadPhone.add(i);
  const phone = phoneParts(run.leadPhone.has(i) ? input.travelers[0]!.mobile : t.mobile);
  if (!phone) p.stop('badInput', 'the live driver knows the telephone country for Israel (+972) only');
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
    const near = (await p.find(s.expiryDate).evaluate(readField, FIELD_ARGS).catch(() => null))?.messages ?? [];
    const msg = near.find((m) => /validity of your passport/i.test(m))
      ?? (await p.find('*:not(:has(*))').filter({ hasText: /validity of your passport/i }).first().textContent().catch(() => null))
      ?? 'The validity of your passport must be greater than 90 days';
    p.stop('portalRefused', `Passport expiry date: "${quotePortal(msg)}"`);
  }
  await p.fill(s.mail, input.mailbox, 'Email');
  await fillPhone(p, phone);
  // Again before Next, so an expiry on Next can still be resumed when the number showed late.
  await noteNumber(p, run, i);
  // The profession list has 124 entries; our answer is free text. An exact label is used; otherwise the owner's
  // rule (2026-12-12): Employee from 18 on the arrival date, Unemployed under 18.
  const professions = await p.find(s.profession).evaluate((el) => [...(el as HTMLSelectElement).options].map((o) => o.text.trim().toUpperCase()));
  const given = t.occupation.trim();
  const wanted = given && professions.includes(given.toUpperCase())
    ? given
    : defaultOccupation(t.dateOfBirth, input.trip.arrivalDate) === 'Unemployed' ? PROFESSION_UNEMPLOYED : PROFESSION_EMPLOYEE;
  const moved = present(p, SEL.trip.arrival);
  if (professions.includes(wanted.toUpperCase())) {
    await p.select(s.profession, { label: wanted }, 'Profession');
    await clickButton(p, 'Next', moved, { selector: s.next, once: member });
  } else {
    if (member) p.stop('formChanged', `Profession list: option "${wanted}" not offered`);
    await p.handoff('unverifiedPage', `On this page, pick the profession closest to "${given || wanted}" (the list has no "${wanted}"). Then click "Next".`, async () => (await moved()) || (await emailDialogOpen(p)));
    await stopOnEmailDialog(p);
  }
  await noteNumber(p, run, i);
}

/** 9. Further information: only the arrival and exit dates (seen live 2026-12-12), asked for each traveler. */
async function tripStep(p: Portal, input: RunInput, { member }: Visit): Promise<void> {
  await p.expectPage('Further information', [
    { selector: SEL.trip.arrival, what: 'Arrival date' },
    { selector: SEL.trip.exit, what: 'Exit date' },
    { selector: SEL.trip.next, what: 'Next button' },
  ]);
  await p.setQuietly(SEL.trip.arrival, dmy(input.trip.arrivalDate), 'Arrival date');
  await p.setQuietly(SEL.trip.exit, dmy(input.trip.departureDate), 'Exit date');
  await clickButton(p, 'Next', present(p, `tr:has(${SLOTS[0].input})`), { selector: SEL.trip.next, once: member });
}

/** 10. Attachments: the traveler's photo and passport page, each upload confirmed, then Save. */
async function attachmentsStep(p: Portal, { i, t, added, member }: Visit): Promise<void> {
  const a = SEL.attachments;
  await p.expectPage('Attachments', [
    ...SLOTS.map((x) => ({ selector: `tr:has(${x.input})`, what: `${x.what} row` })),
    { selector: a.save, what: 'Save button' },
  ]);
  for (const slot of SLOTS) await uploadChecked(p, slot, t.files[slot.key]!, added);
  await p.shot(member ? `attachments-traveler${i + 1}` : 'attachments');
  await clickButton(p, 'Save', present(p, SEL.file.validate), { selector: a.save, once: member });
}

/** The file page with `rows` request rows, the message and the buttons the review ends on. */
const expectFilePage = (p: Portal, rows: number) =>
  p.expectPage('File page (review before validation)', [
    { selector: SEL.file.row, what: 'Request row', count: rows },
    { selector: SEL.file.message, what: '"Before validating your request" message', min: 1 },
    { selector: SEL.file.validate, what: 'Enter (validation) button' },
    { selector: SEL.file.addBeneficiary, what: 'Add beneficiary button' },
  ]);

/**
 * The file page after Save: this traveler's row is there with their family name and passport number, in the same
 * request, and every other row is as it was. Only then does the traveler count as saved.
 */
async function checkSaved(p: Portal, run: LiveRun, { i, t }: Visit): Promise<void> {
  const f = SEL.file;
  // After Save the portal shows "Your eVisa will be valid until ..." with Ok; close it when it comes.
  if (await waitUntil(present(p, f.validityOk), 5_000)) {
    await p.find(f.validityOk).first().click({ timeout: p.stepTimeoutMs });
    await waitUntil(async () => (await p.find(f.validityOk).count()) === 0, p.stepTimeoutMs);
  }
  const others = run.rows.filter((r) => r.number !== run.numbers.get(i));
  await expectFilePage(p, others.length + 1);
  const rows = await readRows(p);
  for (const o of others)
    if (JSON.stringify(rows.find((r) => r.number === o.number)) !== JSON.stringify(o)) p.stop('formChanged', `File page: row ${o.number}, another traveler's, changed`);
  const mine = rows.find((r) => !others.some((o) => o.number === r.number))!;
  if (others.length && mine.reference !== run.reference) p.stop('formChanged', `File page: the new row ${mine.number} is not of request ${run.reference}`);
  if (i > 0 && run.numbers.has(i) && mine.number !== run.numbers.get(i)) p.stop('formChanged', `File page: the row is ${mine.number}, not ${run.numbers.get(i)} as on the form`);
  if (mine.surname !== inCapitals(t.surname)) p.stop('formChanged', 'File page: the request row\'s family name is not this traveler\'s');
  if (mine.passport !== passportOf(t)) p.stop('formChanged', 'File page: the request row\'s passport number is not this traveler\'s');
  await noteReference(p, run, mine.reference);
  run.rows = rows;
  run.numbers.set(i, mine.number);
  run.saved.add(i);
  run.resumes = 0;
}

/**
 * 11. The file page with everyone saved: the review before validation. "Enter" (validateDossier) is never clicked
 * here. A request left here can be resumed later at #/e-visa/recherche (resumeInput, see resumeRequest).
 */
async function review(p: Portal, input: RunInput, opts: DriverRunOptions, run: LiveRun): Promise<DriverOutcome> {
  const n = input.travelers.length;
  await p.begin('review');
  await expectFilePage(p, n);
  await p.shot('review');
  const family = n > 1 ? `; all ${n} travelers are saved (${numbersText(run, [...input.travelers.keys()])})${leadPhoneText(run)}` : '';
  if (!opts.allowSubmit) p.stop('submitDisabled', `submitting is switched off for this run; the request is saved and waits on the file page, before validation ("Enter" not clicked)${family}`);
  await p.banner(`Automatic filing handed over on the file page: check ${n > 1 ? `all ${n} travelers` : 'the request'} against the passport${n > 1 ? 's' : ''}, then validate ("Enter"), choose the processing and pay with the assist sheet. The run never validates.`, 'person');
  return {
    status: 'handedOver',
    reference: run.reference,
    step: 'review',
    detail: `validation, processing choice and payment are not confirmed for automation yet; a person validates on the file page${family}`,
  };
}

/**
 * Uploads one file into its hidden input and confirms the portal took it, as seen live 2026-12-12: the row
 * (the `tr` around the input) shows "View" and "delete" instead of "Select file", and for the photo the
 * preview's src becomes a data: URL. When the upload does not show, stops quoting the portal's message
 * (`portalRefused`, or `portalUnavailable` for a technical error), or `formChanged` when it shows none.
 */
async function uploadChecked(p: Portal, slot: (typeof SLOTS)[number], file: string, added: boolean): Promise<void> {
  const a = SEL.attachments;
  const row = p.page.locator('tr', { has: p.page.locator(slot.input) });
  // A resumed request keeps its files: upload only where the row still offers "Select file".
  const kept = (await row.locator(a.view).filter({ visible: true }).count()) === 1 && (await row.locator(a.remove).filter({ visible: true }).count()) === 1;
  // A traveler just added has none: a file here is another traveler's.
  if (kept && added) p.stop('formChanged', `${slot.what}: the page already shows a file for a traveler who was just added`);
  if (kept && !(await row.getByText(/select file/i).filter({ visible: true }).count())) return;
  await p.upload(slot.input, file, `${slot.what} upload`);
  const done = await waitUntil(async () => {
    const shown = (await row.locator(a.view).filter({ visible: true }).count()) === 1 && (await row.locator(a.remove).filter({ visible: true }).count()) === 1;
    if (!shown || slot.key !== 'photo') return shown;
    return ((await p.page.locator(a.photoPreview).first().getAttribute('src')) ?? '').startsWith('data:');
  }, p.stepTimeoutMs);
  if (done) return;
  // The row's own message first (a .help-block next to the file), then the page's (a toast).
  const inRow = await p.portalMessages(row);
  const msgs = inRow.length ? inRow : await p.portalMessages();
  const technical = msgs.find((m) => PORTAL_TECHNICAL_ERROR.test(m));
  if (technical) p.stop('portalUnavailable', `${slot.what} upload: "${technical}"`);
  if (msgs.length) p.stop('portalRefused', `${slot.what}: the portal did not take the file: "${quotePortal(msgs.join(' / '))}"`);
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

/** The open traveler's number from the form's own AngularJS state (ISR-26-NNNNNN-NN), or null. Read only. */
async function liveNumber(p: Portal): Promise<string | null> {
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
  return code && /^[A-Z]{3}-\d{2}-\d{6}(-\d{2})?$/.test(code) ? code : null;
}
