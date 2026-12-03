/**
 * The Morocco driver end to end against the LOCAL MOCK (127.0.0.1), headless. A test stand-in plays the
 * person for the CAPTCHA and the payment; everything else is the runner. Skips when the mock is missing.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright-core';
import { defaultChromium, maMockDriver, runFiling, type RunEvent } from '../src/index';
import { mockAvailable, startMock, type RunningMock } from './mock-server';
import { fakeInput, mockMailbox, personStandIn } from './stand-in';

const available = mockAvailable();
if (!available.ok) console.warn(`SKIPPED: Morocco runner tests: ${available.reason}`);

describe.skipIf(!available.ok)('Morocco runner against the local mock', () => {
  let mock: RunningMock;
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    browser = await chromium.launch({ headless: true, executablePath: defaultChromium() });
  });
  afterAll(async () => {
    await browser?.close();
  });
  // A fresh mock per test: its email step allows 5 verification emails a minute.
  beforeEach(async () => {
    mock = await startMock();
    page = await (await browser.newContext()).newPage();
  });
  afterEach(async () => {
    await page.context().close();
    await mock.stop();
  });

  const steps = (events: RunEvent[]) => events.filter((e) => e.type === 'step' && e.state === 'done').map((e) => (e as { step: string }).step);

  it('files a family of two: fills, ticks, submits, and hands only the CAPTCHA and the payment to the person', async () => {
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput({ product: 'evisa-express' }), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'paid' });
    expect(r.reference).toMatch(/^MA\d{10}$/);
    expect(steps(person.events)).toEqual(['eligibilityCheck', 'enterEmail', 'captcha', 'openEmailLink', 'travelConditions', 'personalInformation', 'furtherInformation', 'attachments', 'finalSubmit', 'payment']);
    const handoffs = person.events.filter((e) => e.type === 'handoff' && e.state === 'waiting').map((e) => (e as { kind: string }).kind);
    expect(handoffs).toEqual(['captcha', 'payment']);
    const refs = person.events.filter((e) => e.type === 'reference').map((e) => (e as { reference: string }).reference);
    expect(refs[0]).toMatch(/^ISR-\d{2}-\d{6}$/); // the request code, read right after submitting
    expect(refs.at(-1)).toBe(r.reference);
    // The mock stored both travelers and the express track.
    const id = (await page.evaluate('S.appId')) as string;
    const app = (await page.evaluate(async (id) => (await fetch(`/api/v1/applications/${id}`, { credentials: 'include' })).json(), id)) as Record<string, unknown>;
    expect(JSON.stringify(app)).toContain('express');
    expect((app['beneficiaries'] as unknown[]).length).toBe(1);
  });

  it('stops on the review page, before submitting, when submitting is switched off', async () => {
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput(), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: false, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'submitDisabled', step: 'finalSubmit' });
    expect(await page.locator('#s-review.on').isVisible()).toBe(true);
    expect(await page.locator('#s-pay.on').count()).toBe(0);
    expect(await page.locator('#evisa-runner-banner').textContent()).toContain('STOPPED');
  });

  it('stops safely when a field of the portal is renamed, and does nothing after it', async () => {
    await page.route((u) => u.pathname === '/', async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace('id="passportNumber"', 'id="passportNo"') });
    });
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput(), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'personalInformation' });
    expect(r.detail).toContain('passportNumber: missing');
    // Nothing was typed on the page before the check failed, and the run never moved on.
    expect(await page.inputValue('#surname')).toBe('');
    expect(await page.locator('#s-trip.on').count()).toBe(0);
    expect(person.events.at(-1)).toMatchObject({ type: 'stopped', reason: 'formChanged' });
  });

  it('stops when an option the filing needs is no longer offered', async () => {
    await page.route((u) => u.pathname === '/', async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<option value="express">[^<]*<\/option>/, '') });
    });
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput({ product: 'evisa-express' }), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'furtherInformation' });
    expect(r.detail).toContain('option "express" not offered');
  });

  it('stops when the number of travel conditions changes (new sworn statement)', async () => {
    await page.route('**/app.js', async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace('S.ref.travelConditions.map(', '[...S.ref.travelConditions, "newStatement"].map(') });
    });
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput(), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'formChanged', step: 'travelConditions' });
    expect(r.detail).toContain('expected 6, found 7');
    expect(await page.locator('#conds input:checked').count()).toBe(0);
  });

  it('makes no statement without the traveler\'s consent', async () => {
    const person = personStandIn(page, mock.baseUrl);
    const r = await runFiling(fakeInput({ consent: { submitToGovernment: false, agencyMailbox: true } }), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(r).toMatchObject({ status: 'stopped', reason: 'noConsent', step: 'travelConditions' });
    expect(await page.locator('#conds input:checked').count()).toBe(0);
  });

  it('ends as awaiting payment when nobody pays in time, with the browser still on the payment page', async () => {
    const person = personStandIn(page, mock.baseUrl, { pay: false });
    const r = await runFiling(fakeInput(), { event: person.event, mailbox: mockMailbox(mock.baseUrl) }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000, paymentTimeoutMs: 2_000 });
    expect(r.status).toBe('awaitingPayment');
    expect(r.reference).toMatch(/^ISR-\d{2}-\d{6}$/);
    expect(await page.locator('#s-pay.on').isVisible()).toBe(true);
  });

  it('cannot reach anything but the mock from the mock run', async () => {
    const person = personStandIn(page, mock.baseUrl);
    let outside = 'not tried';
    const r = await runFiling(fakeInput(), {
      event: async (e) => {
        await person.event(e);
        if (e.type === 'step' && e.step === 'eligibilityCheck' && e.state === 'started')
          outside = await page.evaluate(() => fetch('https://example.com/').then(() => 'reached', () => 'blocked'));
      },
      mailbox: mockMailbox(mock.baseUrl),
    }, { driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: false, stepTimeoutMs: 15_000, handoffTimeoutMs: 30_000, mailboxTimeoutMs: 30_000 });
    expect(outside).toBe('blocked');
    expect(r.reason).toBe('submitDisabled');
  });
});
