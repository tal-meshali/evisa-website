/**
 * The live Morocco driver's guards, and its page logic against a FIXTURE served in place of the portal by
 * route interception (every request is answered locally or aborted: nothing reaches acces-maroc.ma).
 * The fixture is built from the ng-model names recorded in Tal's own application; it proves the driver's
 * mechanics and its form-change stops, not that the live portal still looks like this.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright-core';
import { ageOn, defaultChromium, defaultOccupation, isRetryable, looksLikeTestData, maLiveDriver, maMockDriver, preflight, quotePortal, resumeInput, RunRefused, runFiling, type RunEvent, type RunInput } from '../src/index';
import { attachmentProblems, phoneParts } from '../src/morocco/live';
import { fakeInput } from './stand-in';

const FIXTURE = fs.readFileSync(path.join(import.meta.dirname, 'live-fixture.html'), 'utf8');

/** Tiny generated upload files (a JPEG header, a PDF header), in a temp folder: no real document. */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ma-live-'));
function tmpFile(name: string, bytes: number, head: string): string {
  const f = path.join(TMP, name);
  const b = Buffer.alloc(bytes, 0x20);
  Buffer.from(head, 'latin1').copy(b);
  fs.writeFileSync(f, b);
  return f;
}
const PHOTO = tmpFile('photo.jpg', 2_000, '\xff\xd8\xff\xe0');
const PAGE = tmpFile('page.pdf', 3_000, '%PDF-1.4\n');

/** Looks like a real filing (so the live guards let it through) but is invented, and never leaves the test. */
function realLooking(): RunInput {
  const base = fakeInput();
  return {
    ...base,
    mailbox: 'filing-dv00001@agency-mail.co.il',
    travelers: base.travelers.slice(0, 1).map((t) => ({ ...t, surname: 'Levi', givenNames: 'Dana', passport: { ...t.passport, number: '31234567' }, files: { photo: PHOTO, passportPage: PAGE } })),
  };
}

describe('live driver guards (no browser)', () => {
  it('refuses to run live unless live filing is switched on', () => {
    expect(() => preflight(realLooking(), { driver: maLiveDriver() })).toThrow(RunRefused);
    expect(() => preflight(realLooking(), { driver: maLiveDriver(), allowLive: true })).not.toThrow();
    expect(() => preflight(realLooking(), { driver: maLiveDriver(), allowLive: true, launchArgs: ['--remote-debugging-port=9333'] })).toThrow(/debugging port/);
  });
  it('never sends test data to the real portal', () => {
    expect(looksLikeTestData(fakeInput())).toBe(true);
    expect(looksLikeTestData(realLooking())).toBe(false);
    expect(() => preflight(fakeInput(), { driver: maLiveDriver(), allowLive: true })).toThrow(/test data/);
    expect(looksLikeTestData({ ...realLooking(), mailbox: 'x@agency.example.com' })).toBe(true);
  });
  it('the mock driver runs on loopback only and takes only fake data', () => {
    expect(() => maMockDriver('https://www.acces-maroc.ma/')).toThrow(/127\.0\.0\.1/);
    expect(() => maMockDriver('http://10.0.0.5:8212/')).toThrow();
    expect(() => preflight(realLooking(), { driver: maMockDriver() })).toThrow(/fake passports/);
  });
  it('refuses a filing it cannot file (no consent is a stop, bad data a refusal)', () => {
    const bad = realLooking();
    bad.travelers[0]!.passport.type = 'diplomatic';
    bad.travelers[0]!.mobile = '055-555';
    expect(() => preflight(bad, { driver: maLiveDriver(), allowLive: true })).toThrow(/ordinary passports.*international number|international number.*ordinary/);
    const uk = realLooking();
    uk.travelers[0]!.mobile = '+44 20 7946 0000';
    expect(maLiveDriver().check(uk).join()).toMatch(/telephone country/);
  });
  it('resumes only a request number like ISR-26-NNNNNN, and only on the live driver', () => {
    expect(() => preflight(resumeInput(realLooking(), ' isr-26-000123 '), { driver: maLiveDriver(), allowLive: true })).not.toThrow();
    expect(() => preflight(resumeInput(realLooking(), 'ISR-26-123'), { driver: maLiveDriver(), allowLive: true })).toThrow(/request number to resume/);
    expect(maMockDriver().check(resumeInput(fakeInput(), 'ISR-26-000123')).join()).toMatch(/cannot resume/);
  });
});

describe('portal messages and retryable stops (no browser)', () => {
  it('quotes the portal trimmed, whitespace collapsed, at most 250 characters', () => {
    expect(quotePortal('  Technical error occurred,\n\t please refresh  ')).toBe('Technical error occurred, please refresh');
    const long = quotePortal('x'.repeat(400));
    expect(long).toHaveLength(250);
    expect(long.endsWith('…')).toBe(true);
  });
  it('marks a portal outage retryable and a refusal (data must change) not', () => {
    expect(isRetryable('portalUnavailable')).toBe(true);
    expect(isRetryable('portalRefused')).toBe(false);
    expect(isRetryable('formChanged')).toBe(false);
    expect(isRetryable('badInput')).toBe(false);
    expect(isRetryable('timeout')).toBe(true);
  });
});

describe('attachment checks (no browser)', () => {
  it('takes JPEG/JPG photos and PDF/JPEG/JPG passport pages up to 1,048,576 bytes', () => {
    expect(attachmentProblems({ photo: PHOTO, passportPage: PAGE })).toEqual([]);
    expect(attachmentProblems({ photo: tmpFile('exact.jpeg', 1_048_576, '\xff\xd8'), passportPage: tmpFile('page.JPG', 10, '\xff\xd8') })).toEqual([]);
    expect(attachmentProblems({ photo: tmpFile('big.jpg', 1_048_577, '\xff\xd8'), passportPage: PAGE }).join()).toMatch(/Photo: 1048577 bytes, over the portal's 1 Mo limit/);
    expect(attachmentProblems({ photo: tmpFile('photo.png', 10, 'PNG'), passportPage: PAGE }).join()).toMatch(/Photo: the portal takes JPG, JPEG only/);
    expect(attachmentProblems({ photo: PHOTO, passportPage: tmpFile('page.pdf.png', 10, 'PNG') }).join()).toMatch(/Passport page: the portal takes PDF, JPG, JPEG only/);
    expect(attachmentProblems({ photo: path.join(TMP, 'nope.jpg') }).join()).toMatch(/Photo: the prepared file is missing.*Passport page: the prepared file is missing/);
  });
});

describe('occupation and telephone rules (no browser)', () => {
  it('counts whole years on the arrival date', () => {
    expect(ageOn('2009-06-15', '2027-06-14')).toBe(17);
    expect(ageOn('2009-06-15', '2027-06-15')).toBe(18);
    expect(ageOn('not a date', '2027-06-15')).toBeNull();
  });
  it('defaults to Employee from 18 on the arrival date, Unemployed under 18', () => {
    expect(defaultOccupation('1990-03-15', '2027-01-10')).toBe('Employee');
    expect(defaultOccupation('2009-06-15', '2027-06-14')).toBe('Unemployed');
    expect(defaultOccupation('', '2027-06-14')).toBeNull();
  });
  it('splits an Israeli mobile into the flag-list entry and the national number; unknown codes are refused', () => {
    expect(phoneParts('+972 55-555-0110')).toEqual({ iso2: 'il', dial: '972', national: '0555550110' });
    expect(phoneParts('00972555550110')).toEqual({ iso2: 'il', dial: '972', national: '0555550110' });
    expect(phoneParts('+44 20 7946 0000')).toBeNull();
  });
});

describe('live driver against a local fixture of the portal pages', () => {
  let browser: Browser;
  beforeAll(async () => {
    // Chromium opens a connection to the host before route interception answers the request: a closed loopback port
    // as the proxy keeps even that connection on this machine.
    browser = await chromium.launch({ headless: true, executablePath: defaultChromium(), proxy: { server: 'http://127.0.0.1:9', bypass: '<-loopback>' } });
  });
  afterAll(async () => {
    await browser?.close();
    fs.rmSync(TMP, { recursive: true, force: true });
  });

  async function fixturePage(edit: (html: string) => string = (h) => h): Promise<{ context: BrowserContext; page: Page; hits: string[] }> {
    const context = await browser.newContext();
    const hits: string[] = [];
    await context.route('**/*', (route) => {
      const u = new URL(route.request().url());
      hits.push(u.hostname);
      if (u.hostname === 'www.acces-maroc.ma' && u.pathname === '/') return route.fulfill({ contentType: 'text/html', body: edit(FIXTURE) });
      return route.abort('blockedbyclient');
    });
    return { context, page: await context.newPage(), hits };
  }

  /** Plays the person on the fixture: the clicks the driver leaves to a person, and the mailbox. */
  function person(page: Page) {
    const events: RunEvent[] = [];
    const mailboxCalls: Array<{ kind: string; exclude?: readonly string[] }> = [];
    let otpNo = 0;
    return {
      events,
      mailboxCalls,
      hooks: {
        event: async (e: RunEvent) => {
          events.push(e);
          if (e.type !== 'handoff' || e.state !== 'waiting') return;
          if (e.step === 'captcha') await page.click('#enter');
        },
        mailbox: async (kind: 'emailLink' | 'otp', { signal, exclude }: { since: Date; signal: AbortSignal; exclude?: readonly string[] }) => {
          mailboxCalls.push({ kind, exclude });
          if (kind === 'otp') return { value: '482913', messageId: `<otp-${++otpNo}@fixture>` };
          while (!signal.aborted && !(await page.evaluate('!!window.__sent').catch(() => false))) await new Promise((r) => setTimeout(r, 200));
          return signal.aborted ? null : { value: 'https://www.acces-maroc.ma/#/e-visa/formulaire?token=fixture', messageId: '<link@fixture>' };
        },
      },
    };
  }

  const run = (page: Page, input: RunInput, who: ReturnType<typeof person>) =>
    runFiling(input, who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });

  it('fills every confirmed page, uploads both files, saves, and a dry run stops on the file page before validation', async () => {
    const { context, page, hits } = await fixturePage();
    const who = person(page);
    const r = await runFiling(realLooking(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
    expect(r.detail).toContain('"Enter" not clicked');
    // Both uploads confirmed, Save done, the validity dialog closed, and the final validation never clicked.
    expect(await page.locator('#pj [ng-click="eVisaCrtl.deleteAttachment(item)"]').count()).toBe(2);
    expect(await page.getAttribute('#imageProfileEVisa', 'src')).toMatch(/^data:/);
    expect(await page.isVisible('#dossier')).toBe(true);
    expect(await page.isVisible('#validity')).toBe(false);
    expect(await page.evaluate('window.__validated')).toBe(false);
    expect(who.events).toContainEqual({ type: 'reference', reference: 'ISR-26-000123' });
    expect(await page.textContent('#rowName')).toBe('LEVI');
    expect(new Set(hits)).toEqual(new Set(['www.acces-maroc.ma']));
    const val = (m: string) => page.inputValue(`[ng-model="${m}"]`);
    expect(await val('eVisaVerifCtrl.mail')).toBe('filing-dv00001@agency-mail.co.il');
    expect(await page.isChecked('[ng-model="eVisaVerifCtrl.cgvAccepted"]')).toBe(true);
    expect(await page.locator('#cond input:checked').count()).toBe(7);
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.nom')).toBe('LEVI');
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoPasseport.refPaysDelivrance')).toBe('ISR');
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.refProfession')).toBe('PR14');
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.mail')).toBe('filing-dv00001@agency-mail.co.il');
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.telephone')).toBe('0555550110');
    expect(await page.getAttribute('.selected-flag', 'title')).toContain('+972');
    expect(await val('eVisaCrtl.demandeIndividuel.refInfoVoyage.dateArrivee')).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    const asked = who.events.filter((e) => e.type === 'handoff' && e.state === 'waiting').map((e) => (e as { kind: string }).kind);
    expect(asked).toEqual(['captcha']);
    await context.close();
  });

  it('picks Unemployed for a 17-year-old who gave no occupation', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const input = realLooking();
    const arrival = input.trip.arrivalDate;
    input.travelers[0]!.dateOfBirth = `${Number(arrival.slice(0, 4)) - 17}${arrival.slice(4)}`;
    input.travelers[0]!.occupation = '';
    const r = await run(page, input, who);
    expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
    expect(await page.inputValue('[ng-model="eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.refProfession"]')).toBe('PR99');
    await context.close();
  });

  it('with submitting allowed, still never validates: it hands over on the file page', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const r = await runFiling(realLooking(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: true, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'handedOver', step: 'review', reference: 'ISR-26-000123' });
    expect(r.detail).toContain('a person validates on the file page');
    expect(await page.evaluate('window.__validated')).toBe(false);
    await context.close();
  });

  it('hands over before Save when the filing has family members (Add beneficiary is not automated)', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const input = realLooking();
    input.travelers.push({ ...input.travelers[0]!, ref: 'app-2', role: 'beneficiary', givenNames: 'Noa', passport: { ...input.travelers[0]!.passport, number: '31234568' } });
    const r = await run(page, input, who);
    expect(r).toMatchObject({ status: 'handedOver', step: 'attachments' });
    expect(r.detail).toContain('Add beneficiary on the file page: not automated yet');
    expect(await page.locator('#pj [ng-click="eVisaCrtl.deleteAttachment(item)"]').count()).toBe(2);
    expect(await page.isVisible('#dossier')).toBe(false);
    await context.close();
  });

  it('stops before touching the portal when a file is too large or of the wrong type', async () => {
    for (const files of [{ photo: tmpFile('huge.jpg', 1_048_577, '\xff\xd8'), passportPage: PAGE }, { photo: PHOTO, passportPage: tmpFile('page.png', 100, 'PNG') }]) {
      const { context, page } = await fixturePage();
      const who = person(page);
      const input = realLooking();
      input.travelers[0]!.files = files;
      const r = await run(page, input, who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'badInput' });
      expect(r.detail).toMatch(/over the portal's 1 Mo limit|the portal takes PDF, JPG, JPEG only/);
      expect(await page.inputValue('[ng-model="IndexCtrl.nationaliteSelected"]')).toBe('');
      expect(who.events.some((e) => e.type === 'step' && e.step === 'eligibilityCheck')).toBe(false);
      await context.close();
    }
  });

  it('stops quoting the portal when an upload is not confirmed, and says so when there is no message', async () => {
    const refused = await fixturePage((h) => h.replace("window.__uploadRefused = ''", "window.__uploadRefused = 'PSP'"));
    const who = person(refused.page);
    const r1 = await run(refused.page, realLooking(), who);
    expect(r1).toMatchObject({ status: 'stopped', reason: 'portalRefused', step: 'attachments', retryable: false });
    expect(r1.detail).toBe('Passport page: the portal did not take the file: "The file extension is not allowed"');
    expect(who.events.at(-1)).toMatchObject({ type: 'stopped', reason: 'portalRefused', retryable: false });
    expect(await refused.page.isVisible('#dossier')).toBe(false);
    await refused.context.close();
    const silent = await fixturePage((h) => h.replace("window.__uploadSilent = ''", "window.__uploadSilent = 'PHT'"));
    const r2 = await run(silent.page, realLooking(), person(silent.page));
    expect(r2).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'attachments', retryable: false });
    expect(r2.detail).toContain('Photo: the upload was not confirmed');
    await silent.context.close();
  });

  it('calls an upload that fails with the portal\'s technical-error toast a portal outage (retryable), quoted once', async () => {
    const { context, page } = await fixturePage((h) => h.replace("window.__uploadToast = ''", "window.__uploadToast = 'PHT'"));
    const r = await run(page, realLooking(), person(page));
    expect(r).toMatchObject({ status: 'stopped', reason: 'portalUnavailable', step: 'attachments', retryable: true });
    expect(r.detail).toBe('Photo upload: "Technical error occurred, please refresh the page and try again"');
    await context.close();
  });

  it('stops with the portal\'s own message when it finds the passport valid for 90 days or less', async () => {
    const { context, page } = await fixturePage((h) => h.replace('window.__passport90 = false', 'window.__passport90 = true'));
    const who = person(page);
    const r = await run(page, realLooking(), who);
    expect(r).toMatchObject({ status: 'stopped', reason: 'portalRefused', step: 'personalInformation', retryable: false });
    expect(r.detail).toBe('Passport expiry date: "The validity of your passport must be greater than 90 days"');
    await context.close();
  });

  it('reloads once when the eligibility lists fail to load, and stops quoting the toast when the reload does not help', async () => {
    const once = await fixturePage((h) => h.replace("window.__listsFail = 'never'", "window.__listsFail = 'once'"));
    const r1 = await run(once.page, realLooking(), person(once.page));
    expect(r1).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
    await once.context.close();
    const always = await fixturePage((h) => h.replace("window.__listsFail = 'never'", "window.__listsFail = 'always'"));
    const r2 = await run(always.page, realLooking(), person(always.page));
    expect(r2).toMatchObject({ status: 'stopped', reason: 'portalUnavailable', step: 'confirmEligibility', retryable: true });
    expect(r2.detail).toBe('Eligibility step: the portal\'s lists did not load, also after a reload: "Technical error occurred, please refresh the page and try again"');
    await always.context.close();
  });

  it('names the invalid fields when Next stays disabled, instead of timing out on the click', async () => {
    const { context, page } = await fixturePage((h) => h.replace('window.__dobRejected = false', 'window.__dobRejected = true'));
    const r = await run(page, realLooking(), person(page));
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'confirmEligibility', retryable: false });
    expect(r.detail).toContain('dateNaissance (required)');
    await context.close();
  });

  it('quotes the portal\'s message next to an invalid field when Next stays disabled (portalRefused)', async () => {
    const { context, page } = await fixturePage((h) => h.replace('window.__dobRejected = false', 'window.__dobRejected = true').replace("window.__dobMessage = ''", "window.__dobMessage = '  The date of birth\\n is not valid '"));
    const r = await run(page, realLooking(), person(page));
    expect(r).toMatchObject({ status: 'stopped', reason: 'portalRefused', step: 'confirmEligibility', retryable: false });
    expect(r.detail).toBe('dateNaissance: "The date of birth is not valid" ("Next" stays disabled)');
    await context.close();
  });

  it('stops on the home page when Israel is no longer in the nationality list', async () => {
    const { context, page } = await fixturePage((h) => h.replace('<option value="615">ISRAEL</option>', ''));
    const who = person(page);
    const r = await runFiling(realLooking(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'eligibilityCheck' });
    expect(r.detail).toContain('option "615" not offered');
    await context.close();
  });

  it('stops when a travel condition is added, before ticking any', async () => {
    const { context, page } = await fixturePage((h) => h.replace('i < 7', 'i < 8'));
    const who = person(page);
    const r = await runFiling(realLooking(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'travelConditions' });
    expect(await page.locator('#cond input:checked').count()).toBe(0);
    await context.close();
  });

  describe('what the emailed link opens', () => {
    const linkOpens = (what: string) => fixturePage((h) => h.replace("window.__signIn = 'code'", `window.__signIn = '${what}'`));

    it('goes on without a code when the portal signs in from the link alone', async () => {
      const { context, page } = await linkOpens('direct');
      const who = person(page);
      const r = await run(page, realLooking(), who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
      expect(who.mailboxCalls.map((c) => c.kind)).toEqual(['emailLink']);
      expect(who.events).toContainEqual({ type: 'codeNotAsked' });
      expect(who.events.some((e) => e.type === 'mailbox' && e.kind === 'otp')).toBe(false);
      expect(who.events).toContainEqual({ type: 'step', step: 'oneTimeCode', state: 'done' });
      await context.close();
    });

    it('stops with a clear reason for an expired link, a technical error and a page it does not know', async () => {
      for (const [what, reason, detail] of [
        ['expired', 'timeout', /the emailed link has expired.*start again from the home page/],
        ['error', 'portalUnavailable', /^the emailed link did not open the form: "Technical error occurred/],
        ['blank', 'formChanged', /One-time code page: Code box: missing/],
      ] as const) {
        const { context, page } = await linkOpens(what);
        const who = person(page);
        const r = await run(page, realLooking(), who);
        expect(r).toMatchObject({ status: 'stopped', reason, step: 'oneTimeCode' });
        expect(r.detail).toMatch(detail);
        expect(who.mailboxCalls.map((c) => c.kind)).toEqual(['emailLink']);
        await context.close();
      }
    });
  });

  it('stops when the emailed link points somewhere else', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const r = await runFiling(realLooking(), { ...who.hooks, mailbox: async () => ({ value: 'https://evil.example/#/e-visa/formulaire', messageId: '<x>' }) }, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'offPortal', step: 'openEmailLink' });
    await context.close();
  });

  describe('session expiry', () => {
    const expiring = (at: 'condNext' | 'persNext', times = 1) => fixturePage((h) => h.replace("window.__expireAt = ''", `window.__expireAt = '${at}'`).replace('window.__expireTimes = 1', `window.__expireTimes = ${times}`));
    const steps = (events: RunEvent[]) => events.filter((e) => e.type === 'step' && e.state === 'started').map((e) => (e as { step: string }).step);

    it('resumes through the tracking page when the session expires after Personal information, and finishes on the file page', async () => {
      const { context, page, hits } = await expiring('persNext');
      const who = person(page);
      const r = await run(page, realLooking(), who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
      expect(await page.evaluate('window.__validated')).toBe(false);
      // Resumed once, then the form again from Eligibility; Personal information was empty and is filled again.
      expect(steps(who.events)).toEqual([
        'eligibilityCheck', 'enterEmail', 'captcha', 'openEmailLink', 'oneTimeCode', 'confirmEligibility', 'travelConditions', 'personalInformation',
        'resume', 'confirmEligibility', 'travelConditions', 'personalInformation', 'furtherInformation', 'attachments', 'review',
      ]);
      expect(who.events).toContainEqual({ type: 'step', step: 'resume', state: 'done' });
      expect(who.events.filter((e) => e.type === 'reference')).toEqual([{ type: 'reference', reference: 'ISR-26-000123' }]);
      // A second code, read after Track, with the first one excluded.
      expect(who.events.filter((e) => e.type === 'mailbox' && e.kind === 'otp' && e.state === 'done').map((e) => (e as { messageId?: string }).messageId)).toEqual(['<otp-1@fixture>', '<otp-2@fixture>']);
      expect(who.mailboxCalls.filter((c) => c.kind === 'otp').map((c) => c.exclude)).toEqual([undefined, ['<otp-1@fixture>']]);
      expect(await page.inputValue('#recherche [name="numDossier"]')).toBe('ISR-26-000123');
      expect(await page.inputValue('#recherche [name="email"]')).toBe('filing-dv00001@agency-mail.co.il');
      expect(await page.inputValue('[ng-model="eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.nom"]')).toBe('LEVI');
      expect(await page.locator('#cond input:checked').count()).toBe(7);
      expect(await page.evaluate('window.__uploads')).toBe(2); // the kept files were not uploaded again
      expect(await page.textContent('#rowName')).toBe('LEVI');
      expect(new Set(hits)).toEqual(new Set(['www.acces-maroc.ma']));
      await context.close();
    });

    it('stops with a clear reason when the session expires before a request number exists', async () => {
      const { context, page } = await expiring('condNext');
      const who = person(page);
      const r = await run(page, realLooking(), who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'timeout', step: 'travelConditions' });
      expect(r.detail).toContain('before a request number existed');
      expect(r.detail).toContain('must start again from the home page (with a new CAPTCHA)');
      expect(steps(who.events)).not.toContain('resume');
      expect(await page.inputValue('#recherche [name="numDossier"]')).toBe('');
      await context.close();
    });

    it('resumes at most twice in one run, then stops', async () => {
      const { context, page } = await expiring('persNext', 3);
      const who = person(page);
      const r = await run(page, realLooking(), who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'timeout', step: 'personalInformation' });
      expect(r.detail).toContain('after 2 resumes in this run; request ISR-26-000123');
      expect(steps(who.events).filter((s) => s === 'resume')).toHaveLength(2);
      expect(await page.evaluate('window.__validated')).toBe(false);
      await context.close();
    });

    it('a run in resume mode starts on the tracking page: no home page, no CAPTCHA', async () => {
      const { context, page, hits } = await fixturePage();
      const who = person(page);
      const r = await run(page, resumeInput(realLooking(), 'ISR-26-000123'), who);
      expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
      expect(steps(who.events)).toEqual(['resume', 'confirmEligibility', 'travelConditions', 'personalInformation', 'furtherInformation', 'attachments', 'review']);
      expect(who.events.some((e) => e.type === 'handoff')).toBe(false);
      expect(who.mailboxCalls.map((c) => c.kind)).toEqual(['otp']);
      expect(who.events.filter((e) => e.type === 'reference')).toEqual([]); // the number was known already
      expect(await page.inputValue('[ng-model="IndexCtrl.nationaliteSelected"]')).toBe('');
      expect(await page.evaluate('window.__uploads')).toBe(2);
      expect(await page.evaluate('window.__validated')).toBe(false);
      expect(new Set(hits)).toEqual(new Set(['www.acces-maroc.ma']));
      await context.close();
    });

    it('stops on the tracking page when the portal does not know the request', async () => {
      const { context, page } = await fixturePage();
      const r = await run(page, resumeInput(realLooking(), 'ISR-26-000999'), person(page));
      expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'resume' });
      expect(r.detail).toContain('"Verify" did not lead to the file page; the portal shows "Invalid code or file number"');
      await context.close();
    });
  });
});
