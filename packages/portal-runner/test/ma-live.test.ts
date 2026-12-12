/**
 * The live Morocco driver's guards, and its page logic against a FIXTURE served in place of the portal by
 * route interception (every request is answered locally or aborted: nothing reaches acces-maroc.ma).
 * The fixture is built from the ng-model names recorded in Tal's own application; it proves the driver's
 * mechanics and its form-change stops, not that the live portal still looks like this.
 */
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright-core';
import { ageOn, defaultChromium, defaultOccupation, looksLikeTestData, maLiveDriver, maMockDriver, preflight, RunRefused, runFiling, type RunEvent, type RunInput } from '../src/index';
import { phoneParts } from '../src/morocco/live';
import { fakeInput } from './stand-in';

const FIXTURE = fs.readFileSync(path.join(import.meta.dirname, 'live-fixture.html'), 'utf8');

/** Looks like a real filing (so the live guards let it through) but is invented, and never leaves the test. */
function realLooking(): RunInput {
  const base = fakeInput();
  return {
    ...base,
    mailbox: 'filing-dv00001@agency-mail.co.il',
    travelers: base.travelers.slice(0, 1).map((t) => ({ ...t, surname: 'Levi', givenNames: 'Dana', passport: { ...t.passport, number: '31234567' } })),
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
  afterAll(async () => browser?.close());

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

  it('fills every confirmed page (profession, telephone and email included), leaves only the CAPTCHA to the person, and hands over at Further information', async () => {
    const { context, page, hits } = await fixturePage();
    const who = person(page);
    const r = await runFiling(realLooking(), who.hooks, { driver: maLiveDriver(), allowLive: true, page, allowSubmit: false, stepTimeoutMs: 5_000, handoffTimeoutMs: 15_000, mailboxTimeoutMs: 15_000 });
    expect(r).toMatchObject({ status: 'handedOver', step: 'furtherInformation' });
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
    expect(r).toMatchObject({ status: 'handedOver', step: 'furtherInformation' });
    expect(await page.inputValue('[ng-model="eVisaCrtl.demandeIndividuel.refInfoBeneficiairesVisa.refProfession"]')).toBe('PR99');
    await context.close();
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
    expect(r1).toMatchObject({ status: 'handedOver', step: 'furtherInformation' });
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
