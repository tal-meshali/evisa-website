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
import { ageOn, BENEFICIARY_AUTOMATION_CONFIRMED, defaultChromium, defaultOccupation, looksLikeTestData, maLiveDriver, maMockDriver, preflight, RunRefused, runFiling, type RunEvent, type RunInput } from '../src/index';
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
    browser = await chromium.launch({ headless: true, executablePath: defaultChromium() });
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
    return {
      events,
      hooks: {
        event: async (e: RunEvent) => {
          events.push(e);
          if (e.type !== 'handoff' || e.state !== 'waiting') return;
          if (e.step === 'captcha') await page.click('#enter');
        },
        mailbox: async (kind: 'emailLink' | 'otp', { signal }: { since: Date; signal: AbortSignal }) => {
          if (kind === 'otp') return { value: '482913', messageId: '<otp@fixture>' };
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

  /** The lead plus family members (invented): Noa with her own mobile, Omer aged 10 with none. */
  function family(): RunInput {
    const input = realLooking();
    const lead = input.travelers[0]!;
    const arrival = input.trip.arrivalDate;
    input.travelers.push(
      { ...lead, ref: 'app-2', role: 'beneficiary', givenNames: 'Noa', mobile: '+972 55-555-0111', passport: { ...lead.passport, number: '31234568' }, files: { photo: PHOTO, passportPage: PAGE } },
      { ...lead, ref: 'app-3', role: 'beneficiary', surname: 'Cohen', givenNames: 'Omer', occupation: '', mobile: '', dateOfBirth: `${Number(arrival.slice(0, 4)) - 10}${arrival.slice(4)}`, passport: { ...lead.passport, number: '31234569' }, files: { photo: PHOTO, passportPage: PAGE } },
    );
    return input;
  }
  const runFamily = (page: Page, input: RunInput, who: ReturnType<typeof person>, confirmed: boolean) =>
    runFiling(input, who.hooks, { driver: maLiveDriver({ beneficiaryAutomationConfirmed: confirmed }), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
  const summaryOf = (who: ReturnType<typeof person>) => who.events.find((e) => e.type === 'pageSummary') as Extract<RunEvent, { type: 'pageSummary' }> | undefined;

  it('family members, beneficiary pages unconfirmed (the default): saves the lead, clicks Add beneficiary once, records the page and hands over', async () => {
    expect(BENEFICIARY_AUTOMATION_CONFIRMED).toBe(false);
    const { context, page } = await fixturePage();
    const who = person(page);
    const r = await runFiling(family(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'handedOver', step: 'addBeneficiary', reference: 'ISR-26-000123' });
    expect(r.detail).toContain('traveler 2 of 3: the beneficiary form is not confirmed live yet');
    expect(r.detail).toContain('Saved on the file page: ISR-26-000123-01');
    expect(await page.textContent('#rowName')).toBe('LEVI');
    expect(await page.isVisible('#pers')).toBe(true);
    expect(await page.inputValue('[name="nomBeneficiaire"]')).toBe(''); // nothing typed for the family member
    const summary = summaryOf(who)!;
    expect(summary).toMatchObject({ step: 'addBeneficiary', where: '/#/e-visa/formulaire' });
    expect(summary.fields.map((f) => f.name)).toEqual(expect.arrayContaining(['nomBeneficiaire', 'prenomBeneficiaire', 'telephoneBeneficiaire', 'mailBeneficiaire']));
    expect(summary.buttons.map((b) => b.click)).toContain('eVisaCrtl.goToInfoVoyage()');
    expect(JSON.stringify(summary)).not.toMatch(/31234567|LEVI|agency-mail/); // never a value
    expect(await page.evaluate('window.__validated')).toBe(false);
    await context.close();
  });

  for (const start of ['pers', 'cond'] as const) {
    it(`family members, beneficiary automation switched on (ASSUMED flow from ${start === 'pers' ? 'personal information' : 'travel conditions'}): every row saved and checked, dry run stops on review`, async () => {
      const { context, page } = await fixturePage((h) => h.replace("window.__beneficiaryStart = 'pers'", `window.__beneficiaryStart = '${start}'`).replace('window.__phoneRequired = false', 'window.__phoneRequired = true'));
      const who = person(page);
      const r = await runFamily(page, family(), who, true);
      expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
      expect(r.detail).toContain('3 travelers, ISR-26-000123-01, ISR-26-000123-02, ISR-26-000123-03');
      const rows = await page.locator('#dossier tr:has(td)').evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].slice(0, 4).map((td) => td.textContent)));
      expect(rows).toEqual([
        ['ISR-26-000123-01', 'LEVI', 'DANA', '31234567'],
        ['ISR-26-000123-02', 'LEVI', 'NOA', '31234568'],
        ['ISR-26-000123-03', 'COHEN', 'OMER', '31234569'],
      ]);
      // Omer (10, no mobile): Unemployed, and the required telephone took the lead's number, with a note.
      expect(await page.inputValue('[ng-model="eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.refProfession"]')).toBe('PR99');
      expect(await page.inputValue('[name="telephoneBeneficiaire"]')).toBe('0555550110');
      expect(await page.inputValue('[name="mailBeneficiaire"]')).toBe('filing-dv00001@agency-mail.co.il');
      expect(who.events).toContainEqual(expect.objectContaining({ type: 'note', message: expect.stringContaining("traveler 3 has no mobile number and the telephone field is required: the lead traveler's number was entered") }));
      expect(who.events.some((e) => e.type === 'step' && e.step === 'personalInformation (traveler 2)')).toBe(true);
      expect(who.events.some((e) => e.type === 'step' && e.step === 'travelConditions (traveler 2)')).toBe(start === 'cond');
      expect(who.events.some((e) => e.type === 'handoff' && e.kind !== 'captcha')).toBe(false);
      expect(await page.evaluate('window.__validated')).toBe(false);
      await context.close();
    });
  }

  it('family members, automation on: an unknown page after Add beneficiary hands over with the page recorded', async () => {
    const { context, page } = await fixturePage((h) => h.replace("window.__beneficiaryStart = 'pers'", "window.__beneficiaryStart = 'unknown'"));
    const who = person(page);
    const r = await runFamily(page, family(), who, true);
    expect(r).toMatchObject({ status: 'handedOver', step: 'addBeneficiary', reference: 'ISR-26-000123' });
    expect(r.detail).toContain('traveler 2 of 3: the beneficiary form is not confirmed live yet; the page after "Add beneficiary" matches none of the known form pages');
    expect(summaryOf(who)!.fields).toContainEqual(expect.objectContaining({ name: 'lienParente', label: 'Relationship *', required: true, options: 2 }));
    expect(await page.inputValue('#lien')).toBe('');
    expect(await page.evaluate('window.__validated')).toBe(false);
    await context.close();
  });

  it('a family member\'s bad file stops the run before the portal is touched', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const input = family();
    input.travelers[2]!.files = { photo: tmpFile('omer.jpg', 1_048_577, '\xff\xd8'), passportPage: PAGE };
    const r = await runFamily(page, input, who, true);
    expect(r).toMatchObject({ status: 'stopped', reason: 'badInput' });
    expect(r.detail).toContain("traveler 3: Photo: 1048577 bytes, over the portal's 1 Mo limit");
    expect(await page.inputValue('[ng-model="IndexCtrl.nationaliteSelected"]')).toBe('');
    expect(who.events.some((e) => e.type === 'step' && e.step === 'eligibilityCheck')).toBe(false);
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
    const r1 = await run(refused.page, realLooking(), person(refused.page));
    expect(r1).toMatchObject({ status: 'stopped', reason: 'badInput', step: 'attachments' });
    expect(r1.detail).toContain('Passport page: the portal did not take the file: "The file extension is not allowed"');
    expect(await refused.page.isVisible('#dossier')).toBe(false);
    await refused.context.close();
    const silent = await fixturePage((h) => h.replace("window.__uploadSilent = ''", "window.__uploadSilent = 'PHT'"));
    const r2 = await run(silent.page, realLooking(), person(silent.page));
    expect(r2).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'attachments' });
    expect(r2.detail).toContain('Photo: the upload was not confirmed');
    await silent.context.close();
  });

  it('stops with the portal\'s own message when it finds the passport valid for 90 days or less', async () => {
    const { context, page } = await fixturePage((h) => h.replace('window.__passport90 = false', 'window.__passport90 = true'));
    const who = person(page);
    const r = await run(page, realLooking(), who);
    expect(r).toMatchObject({ status: 'stopped', reason: 'badInput', step: 'personalInformation' });
    expect(r.detail).toContain('The validity of your passport must be greater than 90 days');
    await context.close();
  });

  it('reloads once when the eligibility lists fail to load, and stops quoting the toast when the reload does not help', async () => {
    const once = await fixturePage((h) => h.replace("window.__listsFail = 'never'", "window.__listsFail = 'once'"));
    const r1 = await run(once.page, realLooking(), person(once.page));
    expect(r1).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'review' });
    await once.context.close();
    const always = await fixturePage((h) => h.replace("window.__listsFail = 'never'", "window.__listsFail = 'always'"));
    const r2 = await run(always.page, realLooking(), person(always.page));
    expect(r2).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'confirmEligibility' });
    expect(r2.detail).toContain('Technical error occurred');
    await always.context.close();
  });

  it('names the invalid fields when Next stays disabled, instead of timing out on the click', async () => {
    const { context, page } = await fixturePage((h) => h.replace('window.__dobRejected = false', 'window.__dobRejected = true'));
    const r = await run(page, realLooking(), person(page));
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'confirmEligibility' });
    expect(r.detail).toContain('dateNaissance (required)');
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

  it('stops when the emailed link points somewhere else', async () => {
    const { context, page } = await fixturePage();
    const who = person(page);
    const r = await runFiling(realLooking(), { ...who.hooks, mailbox: async () => ({ value: 'https://evil.example/#/e-visa/formulaire', messageId: '<x>' }) }, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'offPortal', step: 'openEmailLink' });
    await context.close();
  });
});
