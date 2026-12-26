/**
 * Morocco eVisa: driver for the LOCAL MOCK (`/mnt/project-files/morocco-evisa-mock`, 127.0.0.1 only).
 * Selectors confirmed by the family script's runs (morocco-evisa-family/targets/mock.js). The mock takes ISO
 * dates and codes; it sends one emailed link and no one-time code; its payment page is a fake card gateway.
 *
 * The whole flow is automatic except the CAPTCHA and the payment, which a person does in the same browser.
 */
import { e164, fromMailbox, moroccoInputProblems, type Driver, type DriverOutcome, type DriverRunOptions } from '../drivers';
import { hostAllowed, type Portal } from '../portal';
import type { RunInput } from '../types';

/** The mock's travel conditions (purpose, return ticket, hotel or invitation, funds, passport on exit, accuracy). */
const MOCK_CONDITIONS = 6;
/** The mock insists on a sex and an address in Morocco. The live form asks for neither, so new orders have none. */
const STAND_IN = { sex: 'F', address: 'Not asked on the live form' } as const;
const LOOPBACK = ['127.0.0.1', 'localhost'];

export function maMockDriver(startUrl = 'http://127.0.0.1:8212/'): Driver {
  const u = new URL(startUrl);
  if (!LOOPBACK.includes(u.hostname) || u.protocol !== 'http:') throw new Error('The Morocco mock driver runs on 127.0.0.1 / localhost only');
  return {
    id: 'ma-mock',
    country: 'MA',
    environment: 'mock',
    startUrl: u.href,
    allowedHosts: [u.hostname],
    check(input) {
      const out = moroccoInputProblems(input);
      for (const [i, t] of input.travelers.entries()) {
        if (!/^ZZ\d{7}$/.test(t.passport.number)) out.push(`traveler ${i + 1}: the mock takes only fake passports (ZZ + 7 digits)`);
      }
      if (!input.mailbox.endsWith('.test')) out.push('the mock takes only .test email addresses');
      if (input.resume) out.push('the mock cannot resume a request');
      return out;
    },
    run: (p, input, opts) => runMock(p, input, opts),
  };
}

async function runMock(p: Portal, input: RunInput, opts: DriverRunOptions): Promise<DriverOutcome> {
  const lead = input.travelers[0]!;
  const page = p.page;
  const mailboxMs = opts.mailboxTimeoutMs ?? 15 * 60_000;
  // The runner has opened the driver's start page.

  // 1. "Do I need a visa?"
  await p.begin('eligibilityCheck');
  await p.expectPage('Eligibility check', [
    { selector: '#nationality', what: 'Nationality list', options: [lead.nationality], by: 'value' },
    { selector: '#passportType', what: 'Passport type list', options: ['ordinary'], by: 'value' },
    { selector: '#purposeE', what: 'Purpose list', options: [input.trip.purpose], by: 'value' },
    { selector: '#btn-elig', what: 'Check button' },
  ]);
  await p.select('#nationality', { value: lead.nationality }, 'Nationality');
  await p.select('#passportType', { value: 'ordinary' }, 'Passport type');
  await p.select('#purposeE', { value: input.trip.purpose }, 'Purpose');
  await p.click('#btn-elig', 'Check button');
  await p.advance('#s-email.on', '#msg-elig:not(.ok)', 'Eligibility check');
  await p.end();

  // 2. The agency mailbox, typed twice
  await p.begin('enterEmail');
  await p.expectPage('Email page', [
    { selector: '#email', what: 'Email' },
    { selector: '#confirmEmail', what: 'Confirm email' },
    { selector: '#captcha', what: 'Security code box' },
    { selector: '#btn-email', what: 'Send link button' },
  ]);
  if (!input.consent.agencyMailbox) p.stop('noConsent', 'the order has no consent to use the agency mailbox');
  await p.fill('#email', input.mailbox, 'Email');
  await p.fill('#confirmEmail', input.mailbox, 'Confirm email');
  await p.end();

  // 3. CAPTCHA: always a person
  await p.begin('captcha');
  const captchaFrom = new Date();
  await p.handoff('captcha', 'Type the security code shown in the picture, then press "Send link".', () => page.locator('#s-sent.on').isVisible());
  await p.end();

  // 4. The emailed link, from the agency mailbox
  await p.begin('openEmailLink');
  const link = await fromMailbox(p, 'emailLink', captchaFrom, mailboxMs);
  if (!hostAllowed(link.value, p.opts.allowedHosts)) p.stop('offPortal', 'the emailed link does not point to the portal');
  await page.goto(link.value);
  await p.end();

  // 5. Travel conditions: the traveler's sworn statements, covered by their consent
  await p.begin('travelConditions');
  if (!input.consent.submitToGovernment) p.stop('noConsent', 'the order has no consent to make the government statements');
  await p.expectPage('Travel conditions', [
    { selector: '#s-cond.on', what: 'Travel conditions page' },
    { selector: '#conds input[type="checkbox"]', what: 'Travel condition boxes', count: MOCK_CONDITIONS },
    { selector: '#btn-cond', what: 'Continue button' },
  ]);
  await p.tickAll('#conds input[type="checkbox"]', MOCK_CONDITIONS, 'Travel conditions');
  await p.click('#btn-cond', 'Continue button');
  await p.advance('#s-app.on', '#msg-cond:not(.ok)', 'Travel conditions');
  await p.end();

  // 6. Applicant and passport
  await p.begin('personalInformation');
  const APP = ['#surname', '#givenNames', '#dateOfBirth', '#placeOfBirth', '#occupation', '#mobile', '#passportNumber', '#passportIssuingAuthority', '#passportIssueDate', '#passportExpiryDate'];
  await p.expectPage('Applicant page', [
    ...APP.map((selector) => ({ selector, what: selector.slice(1) })),
    { selector: '#sex', what: 'Sex list', options: [lead.sex ?? STAND_IN.sex], by: 'value' as const },
    { selector: '#btn-app', what: 'Continue button' },
  ]);
  await p.fill('#surname', lead.surname, 'Surname');
  await p.fill('#givenNames', lead.givenNames, 'Given names');
  await p.fill('#dateOfBirth', lead.dateOfBirth, 'Date of birth');
  await p.fill('#placeOfBirth', lead.placeOfBirth, 'Place of birth');
  await p.select('#sex', { value: lead.sex ?? STAND_IN.sex }, 'Sex');
  await p.fill('#occupation', lead.occupation, 'Occupation');
  await p.fill('#mobile', e164(lead.mobile)!, 'Mobile');
  await p.fill('#passportNumber', lead.passport.number, 'Passport number');
  await p.fill('#passportIssuingAuthority', lead.passport.issuingAuthority ?? lead.passport.issuingCountry ?? '', 'Issuing authority');
  await p.fill('#passportIssueDate', lead.passport.issueDate, 'Passport issue date');
  await p.fill('#passportExpiryDate', lead.passport.expiryDate, 'Passport expiry date');
  await p.shot('applicant');
  await p.click('#btn-app', 'Continue button');
  await p.advance('#s-trip.on', '#msg-app:not(.ok)', 'Applicant details');
  await p.end();

  // 7. Trip and family members
  await p.begin('furtherInformation');
  const processing = input.product === 'evisa-express' ? 'express' : 'standard';
  await p.expectPage('Trip page', [
    { selector: '#purpose', what: 'Purpose list', options: [input.trip.purpose], by: 'value' },
    { selector: '#processing', what: 'Processing list', options: [processing], by: 'value' },
    { selector: '#addressInMorocco', what: 'Address in Morocco' },
    { selector: '#arrivalDate', what: 'Arrival date' },
    { selector: '#departureDate', what: 'Departure date' },
    { selector: '#bSurname', what: 'Family member surname' },
    { selector: '#bGiven', what: 'Family member given names' },
    { selector: '#bDob', what: 'Family member date of birth' },
    { selector: '#bPassport', what: 'Family member passport number' },
    { selector: '#btn-ben', what: 'Add beneficiary button' },
    { selector: '#btn-trip', what: 'Continue button' },
  ]);
  await p.select('#purpose', { value: input.trip.purpose }, 'Purpose');
  await p.fill('#addressInMorocco', input.trip.addressInMorocco || STAND_IN.address, 'Address in Morocco');
  await p.fill('#arrivalDate', input.trip.arrivalDate, 'Arrival date');
  await p.fill('#departureDate', input.trip.departureDate, 'Departure date');
  await p.select('#processing', { value: processing }, 'Processing');
  for (const [i, b] of input.travelers.slice(1).entries()) {
    await p.fill('#bSurname', b.surname, `Family member ${i + 1} surname`);
    await p.fill('#bGiven', b.givenNames, `Family member ${i + 1} given names`);
    await p.fill('#bDob', b.dateOfBirth, `Family member ${i + 1} date of birth`);
    await p.fill('#bPassport', b.passport.number, `Family member ${i + 1} passport number`);
    await p.click('#btn-ben', 'Add beneficiary button');
    const added = await page
      .waitForFunction(([name, n]) => {
        const el = document.querySelector('#benList');
        return !!el && el.classList.contains('ok') && (el.textContent ?? '').split(name).length - 1 >= n;
      }, [b.givenNames, input.travelers.slice(1, i + 2).filter((x) => x.givenNames === b.givenNames).length] as const, { timeout: p.stepTimeoutMs })
      .then(() => true, () => false);
    if (!added) {
      const msg = ((await page.locator('#benList').textContent()) ?? '').trim().slice(0, 200);
      p.stop('formChanged', `family member ${i + 1} was not added${msg ? `: ${msg}` : ''}`);
    }
  }
  await p.shot('trip');
  await p.click('#btn-trip', 'Continue button');
  await p.advance('#s-docs.on', '#msg-trip:not(.ok)', 'Trip details');
  await p.end();

  // 8. Attachments (the mock keeps one set per application file: the applicant's)
  await p.begin('attachments');
  await p.expectPage('Documents page', [
    { selector: '#f-passport_bio', what: 'Passport page upload' },
    { selector: '#f-photo', what: 'Photo upload' },
    { selector: '#btn-docs', what: 'Continue button' },
  ]);
  await p.upload('#f-passport_bio', lead.files.passportPage!, 'Passport page upload');
  await p.upload('#f-photo', lead.files.photo!, 'Photo upload');
  await p.click('#btn-docs', 'Continue button');
  await p.advance('#s-review.on', '#msg-docs:not(.ok)', 'Documents');
  await p.end();

  // 9. Review, declaration and submit: covered by the traveler's consent
  await p.begin('finalSubmit');
  if (!input.consent.submitToGovernment) p.stop('noConsent', 'the order has no consent to submit to the government');
  await p.expectPage('Review page', [
    { selector: '#s-review.on', what: 'Review page' },
    { selector: '#declaration', what: 'Declaration box' },
    { selector: '#btn-submit', what: 'Submit button' },
  ]);
  await p.shot('review');
  await p.tick('#declaration', 'Declaration box');
  if (!opts.allowSubmit) p.stop('submitDisabled', 'submitting is switched off for this run; everything before it is filled');
  await p.click('#btn-submit', 'Submit button');
  await p.advance('#s-pay.on', '#msg-submit:not(.ok)', 'Submit');
  const reference = await mockRequestCode(p);
  if (reference) await p.emit({ type: 'reference', reference });
  await p.end();

  // 10. Payment: always a person
  await p.begin('payment');
  try {
    await p.handoff('payment', 'Pay the government fee on this page with the agency card.', () => page.locator('#s-done.on').isVisible(), opts.paymentTimeoutMs ?? 30 * 60_000);
  } catch (e) {
    if ((e as { reason?: string }).reason === 'timeout') return { status: 'awaitingPayment', reference };
    throw e;
  }
  const number = ((await page.locator('#appNumber').textContent()) ?? '').trim();
  if (number && number !== reference) await p.emit({ type: 'reference', reference: number });
  await p.end();
  await p.banner('Automatic filing finished: submitted and paid.', 'info');
  return { status: 'paid', reference: number || reference };
}

/** The mock's request code (UTO-26-017002, from the person code UTO-26-017002-01). Read only. */
async function mockRequestCode(p: Portal): Promise<string | null> {
  // The mock's page keeps its state in a top-level `const S` (not a window property).
  const appId = (await p.page.evaluate("typeof S !== 'undefined' && S.appId ? String(S.appId) : null").catch(() => null)) as string | null;
  if (!appId || !/^[\w-]{1,64}$/.test(appId)) return null;
  const codes = await p.page
    .evaluate(async (id) => {
      const r = await fetch(`/api/v1/applications/${id}`, { credentials: 'include' });
      return r.ok ? ((await r.json()) as { personCodes?: string[] }).personCodes ?? null : null;
    }, appId)
    .catch(() => null);
  const first = codes?.[0];
  return first ? first.replace(/-\d{2}$/, '') : null;
}
