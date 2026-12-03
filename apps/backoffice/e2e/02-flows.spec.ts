import { expect, test, type Page } from '@playwright/test';
import { axe, postAction, recordUrls, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });

const PASSPORT_IN_URL = /ZZ\d{7}/i;
const FAKE_PDF = Buffer.from('%PDF-1.4\n% FAKE government decision for an end-to-end test. Not a real document.\n%%EOF\n');

async function travelerLinks(page: Page, orderNo: string): Promise<string[]> {
  await page.goto(`/orders/${orderNo}`);
  await page.waitForURL(new RegExp(`/orders/${orderNo}/[0-9a-f-]{36}`));
  await expect(page.locator('#page-title')).toBeVisible();
  await page.waitForLoadState('networkidle');
  const links = page.locator('.bo-person');
  const n = await links.count();
  if (n === 0) return [new URL(page.url()).pathname];
  const out: string[] = [];
  for (let i = 0; i < n; i++) out.push(new URL((await links.nth(i).getAttribute('href'))!, page.url()).pathname);
  return out;
}

/** Details tab → (run checks if needed) → Mark ready → confirm. */
async function markReady(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('.bo-detail__aside')).toBeVisible();
  // Failed checks on fake data: an agent overrides each one with a reason (DESIGN.md 5.3).
  for (let guard = 0; guard < 10 && (await page.getByTestId('open-override').count()); guard++) {
    await page.getByTestId('open-override').first().click();
    await page.locator('textarea[name="reason"]').fill('Checked against the passport page by hand (end-to-end test).');
    await page.getByTestId('confirm-override').click();
    await expect(page.getByTestId('done-notice')).toBeVisible();
    await page.goto(path);
    await expect(page.locator('.bo-detail__aside')).toBeVisible();
  }
  if (!(await page.getByTestId('open-mark-ready').isVisible())) {
    if (/ready to submit/i.test(await page.locator('.dv-app__header').innerText())) return;
    throw new Error(`Mark ready not offered: ${await page.locator('.bo-detail__aside').innerText()}`);
  }
  await page.getByTestId('open-mark-ready').click();
  await page.getByTestId('confirm-ready').click();
  const done = page.getByTestId('done-notice');
  const err = page.getByTestId('form-error');
  await expect(done.or(err)).toBeVisible();
  if (await err.isVisible()) {
    // Checks older than the answers: run them again and retry once.
    await page.goto(path);
    await page.getByRole('button', { name: /run checks/i }).click();
    await expect(page.getByTestId('done-notice')).toBeVisible();
    await page.getByTestId('open-mark-ready').click();
    await page.getByTestId('confirm-ready').click();
    await expect(done).toBeVisible();
  }
  await expect(page.locator('.dv-app__header')).toContainText(/ready/i);
}

/** Ticks every current step (one button each, by a person in this staff session) and records the fee, until none is left. */
async function tickAll(page: Page) {
  for (let guard = 0; guard < 30; guard++) {
    const tick = page.locator('[data-testid^="tick-"]').first();
    const pay = page.getByTestId('payment-form');
    if (await tick.isVisible().catch(() => false)) {
      const key = (await tick.getAttribute('data-testid'))!.slice(5);
      await tick.click();
      await expect(page.getByTestId(`tick-${key}`)).toHaveCount(0);
      continue;
    }
    if (await pay.isVisible().catch(() => false)) {
      const amount = pay.locator('input[name="amount"]:not([type="hidden"])');
      if (await amount.count()) { if (!(await amount.inputValue())) await amount.fill('50.00'); }
      const noPayment = page.getByTestId('fee-no-payment');
      if (await noPayment.count()) await noPayment.check();
      await page.getByTestId('save-payment').click();
      await expect(page.getByTestId('payment-form')).toHaveCount(0);
      continue;
    }
    return;
  }
  throw new Error('steps did not finish');
}

async function submitFiling(page: Page, reference: string) {
  // Refused without the ticks: the service's refusal is shown as its own sentence.
  await page.getByTestId('mark-submitted').click();
  await expect(page.getByTestId('form-error')).toContainText(/not submitted/i);
  await tickAll(page);
  // Refused without the reference.
  await page.getByTestId('mark-submitted').click();
  await expect(page.getByTestId('form-error')).toContainText(/reference/i);
  await page.getByTestId('reference-input').fill(reference);
  await page.getByTestId('reference-input').press('Enter');
  await expect(page.getByTestId('saved-reference')).toHaveText(reference);
  await page.getByTestId('mark-submitted').click();
  await axe(page, 'mark as submitted dialog');
  await page.getByTestId('confirm-submit').click();
  await expect(page.getByTestId('done-notice')).toBeVisible();
  await expect(page.getByTestId('filed-notice')).toBeVisible();
}

async function recordDecision(page: Page, path: string, outcome: 'approved' | 'rejected', reference: string, opts: { tryWithoutOpening?: boolean } = {}) {
  await page.goto(`${path}?dialog=record-decision`);
  await expect(page.getByTestId('decision-form')).toBeVisible();
  await axe(page, 'record decision dialog');
  await page.getByTestId(`outcome-${outcome}`).check({ force: true });
  await page.locator('#rd-reference').fill(reference);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());
  await page.getByTestId('decision-date').fill(today);
  await page.getByTestId('decision-file').setInputFiles({ name: 'decision.pdf', mimeType: 'application/pdf', buffer: FAKE_PDF });
  await expect(page.getByTestId('decision-continue')).toBeEnabled();
  await page.getByTestId('decision-continue').click();
  await expect(page.getByTestId('decision-confirm')).toBeVisible();
  await expect(page.getByTestId('decision-checked')).toBeDisabled();
  if (opts.tryWithoutOpening) {
    // Review S5: a direct POST that claims the box was ticked, without the file ever being opened, is refused
    // by the server (it looks for this person's `document_open` access row for the stored file).
    const [, , orderNo, applicationId] = path.split('/');
    const documentId = await page.getByTestId('decision-confirm').locator('input[name="documentId"]').inputValue();
    const today = await page.getByTestId('decision-confirm').locator('input[name="decisionDate"]').inputValue();
    const fields = { orderNo: orderNo!, applicationId: applicationId!, documentId, outcome, reference, decisionDate: today, checked: 'yes' };
    const r = await postAction(page, path, 'recordDecisionAction', fields);
    expect(r.redirect).toBeNull();
    expect(r.body).toContain('Open the stored file first.');
    expect((await sql<{ status: string }>('SELECT status FROM applications WHERE id = $1', [applicationId]))[0]!.status).toBe('submitted');
  }
  await page.getByTestId('open-stored-file').click();
  await expect(page.getByTestId('viewer')).toBeVisible();
  await expect(page.getByTestId('viewer-frame').or(page.getByTestId('viewer').getByRole('alert'))).toBeVisible();
  await expect(page.getByTestId('viewer').getByRole('alert')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('viewer')).toHaveCount(0);
  await page.getByTestId('decision-checked').check();
  await page.getByTestId('record-decision').click();
  await expect(page.getByTestId('done-notice')).toBeVisible();
  await expect(page.locator('.dv-app__header')).toContainText(outcome === 'approved' ? /approved/i : /refused|rejected/i);
}

test('Sri Lanka group order: Draft → Ready → Submitted → decisions', async ({ page }) => {
  const urls = recordUrls(page);
  await signIn(page, 'agent@staff.test');
  const people = await travelerLinks(page, 'DV-20002');
  expect(people).toHaveLength(2);
  await page.goto(people[0]!);
  await axe(page, 'detail: details tab');
  await page.goto(`${people[0]}?tab=documents`);
  await axe(page, 'detail: documents tab');
  await page.goto(`${people[0]}?tab=activity`);
  await axe(page, 'detail: activity tab');

  // The submission tab stays locked until both are ready.
  await page.goto(`${people[0]}?tab=submission`);
  await expect(page.getByTestId('submission-locked')).toBeVisible();
  for (const p of people) await markReady(page, p);

  await page.goto(`${people[0]}?tab=submission`);
  await expect(page.getByTestId('assist-panel')).toBeVisible();
  await axe(page, 'submission tab with assist panel');
  // The pop-out window shows the same filing without the navigation.
  const filingId = await page.locator('input[name="filingId"]').first().inputValue();
  await page.goto(`/filings/${filingId}/assist`);
  await expect(page.getByTestId('assist-panel')).toBeVisible();
  await expect(page.getByTestId('submission-card')).toBeVisible();
  await expect(page.locator('nav[aria-label="Back office"]')).toHaveCount(0);
  await axe(page, 'assist pop-out');
  await page.goto(`${people[0]}?tab=submission`);
  await submitFiling(page, 'LK-ETA-E2E-0001');

  await recordDecision(page, people[0]!, 'approved', 'LK-ETA-E2E-0001', { tryWithoutOpening: true });
  await recordDecision(page, people[1]!, 'rejected', 'LK-ETA-E2E-0001');
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
});

test('Vietnam one-filing-per-person order: each filing submitted and decided', async ({ page }) => {
  const urls = recordUrls(page);
  await signIn(page, 'agent@staff.test');
  const people = await travelerLinks(page, 'DV-20004');
  expect(people).toHaveLength(2);
  for (const p of people) await markReady(page, p);

  // Decision 1 (Tal): the traveler confirmed every detail before paying; the aside says when.
  await page.goto(people[0]!);
  await expect(page.getByTestId('details-confirmed')).toContainText(/Traveler confirmed details on/);
  // Tal's decision A: the religion answer was collected with the traveler's recorded consent; the header says when.
  await expect(page.getByTestId('special-category-badge')).toContainText(/Sensitive data: consent recorded/);

  // Review S4, after decision 1 (no first-person statement any more): whether a step is by hand comes from the
  // filing's step row, never from the form, so a direct POST with the old `byHand=0` field cannot skip ahead to a
  // later by-hand step, and a caller without a staff session cannot tick one at all.
  const [, , orderNo, firstApp] = people[0]!.split('/');
  const steps = await sql<{ filing_id: string; step_key: string; by_hand: boolean; done_at: Date | null }>(
    `SELECT fs.filing_id, fs.step_key, fs.by_hand, fs.done_at FROM filing_steps fs JOIN applications a ON a.filing_id = fs.filing_id
      WHERE a.id = $1 ORDER BY fs.position`, [firstApp]);
  // Tal 2026-12-03: only the CAPTCHA and the payment (and the reference / bank code, done by those) stay by hand.
  const open = steps.filter((x) => !x.done_at && x.by_hand);
  const later = open[1];
  expect(later).toBeTruthy();
  const ticked = async (x: { filing_id: string; step_key: string }) =>
    (await sql('SELECT 1 FROM filing_steps WHERE filing_id = $1 AND step_key = $2 AND done_at IS NOT NULL', [x.filing_id, x.step_key])).length > 0;
  await page.goto(`${people[0]}?tab=submission`);
  const skip = await postAction(page, people[0]!, 'tickStepAction', { orderNo: orderNo!, applicationId: firstApp!, filingId: later!.filing_id, stepKey: later!.step_key, byHand: '0' });
  expect(skip.redirect).toBeNull();
  expect(await ticked(later!)).toBe(false);
  // No staff session: the action never reaches the service.
  const stranger = await page.context().browser()!.newContext({ baseURL: new URL(page.url()).origin });
  const anon = await stranger.newPage();
  await anon.goto('/sign-in');
  const current = open[0]!;
  const anonTick = await postAction(anon, people[0]!, 'tickStepAction', { orderNo: orderNo!, applicationId: firstApp!, filingId: current.filing_id, stepKey: current.step_key, byHand: '0' });
  expect(anonTick.body).not.toContain('"ticked"');
  expect(await ticked(current)).toBe(false);
  await stranger.close();
  // And "mark as submitted" is refused while a by-hand step is open (submitFiling below starts with that).

  for (const [i, p] of people.entries()) {
    await page.goto(`${p}?tab=submission`);
    await submitFiling(page, `VN-E2E-000${i + 1}`);
    await recordDecision(page, p, 'approved', `VN-E2E-000${i + 1}`);
  }
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
});

const passportSearches = async () => Number((await sql<{ n: number }>("SELECT count(*)::int AS n FROM access_log WHERE purpose = 'passport_search'"))[0]!.n);

test('a passport-number search never reaches the address bar', async ({ page }) => {
  const urls = recordUrls(page);
  await signIn(page, 'agent@staff.test');
  const before = await passportSearches();
  const search = page.locator('form[role="search"] input[name="term"]');
  // The seeded fake passport of DV-20002's lead traveler.
  await search.fill('ZZ1000020');
  await search.press('Enter');
  await expect(page.getByTestId('passport-notice')).toBeVisible();
  await expect(page.locator('main')).toContainText('DV-20002');
  await expect(search).toHaveValue('');
  await page.waitForLoadState('networkidle');
  expect(page.url()).not.toMatch(PASSPORT_IN_URL);
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
  expect(await page.content()).not.toMatch(PASSPORT_IN_URL);
  expect(await passportSearches()).toBe(before + 1);
});

test('a passport number typed into ?q= is dropped with 303 before any search (review S6)', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  const before = await passportSearches();
  const r = await page.request.get('/applications?status=ready_to_submit&q=ZZ1000020', { maxRedirects: 0, failOnStatusCode: false });
  expect(r.status()).toBe(303);
  expect(r.headers().location).not.toMatch(PASSPORT_IN_URL);
  expect(r.headers().location).toContain('status=ready_to_submit');
  expect(await r.text()).not.toMatch(PASSPORT_IN_URL);
  await page.goto('/applications?q=ZZ1000020');
  expect(page.url()).not.toMatch(PASSPORT_IN_URL);
  expect(await passportSearches()).toBe(before);
});

test('an agent cannot use admin actions', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  // The 403 page (the status code itself is lost once the shell's loading state has started streaming).
  await page.goto('/orders/DV-20002/refunds/new');
  await expect(page.getByTestId('forbidden')).toBeVisible();
  await expect(page.getByTestId('refund-form')).toHaveCount(0);
  await axe(page, 'forbidden page');
  await page.goto('/countries');
  await expect(page.getByTestId('countries-table')).toBeVisible();
  await expect(page.locator('[data-testid^="switch-"]')).toHaveCount(0);
  const r2 = await page.goto('/countries?dialog=switch&code=LK');
  expect(r2?.status()).toBe(200);
  await expect(page.getByTestId('switch-dialog')).toHaveCount(0);
  await axe(page, 'countries (agent)');
});

test('admin: countries, Live refused for an unverified config, refund recorded, account', async ({ page }) => {
  await signIn(page, 'admin@staff.test');
  await page.goto('/countries');
  await axe(page, 'countries (admin)');
  // Review S8: the whole table, the switch included, fits at 1440 px without sideways scrolling.
  const fits = await page.getByTestId('countries-table').evaluate((table) => {
    let box: HTMLElement | null = table as HTMLElement;
    while (box && box.scrollWidth <= box.clientWidth && box.tagName !== 'MAIN') box = box.parentElement;
    return { table: (table as HTMLElement).getBoundingClientRect().right, view: window.innerWidth, scrolls: !!box && box.tagName !== 'MAIN' && box.scrollWidth > box.clientWidth };
  });
  expect(fits.scrolls).toBe(false);
  expect(fits.table).toBeLessThanOrEqual(fits.view);
  await expect(page.getByTestId('switch-LK')).toBeInViewport();
  await page.goto('/countries/LK');
  await axe(page, 'country detail');

  // Every config here is unverified (BO_COUNTRIES_AS_IS=1), so Draft → Live is refused by the service.
  // VN (its orders are all decided by now): Live → Draft is allowed, Draft → Live is then refused.
  await page.goto('/countries');
  if (/draft/i.test(await page.getByTestId('switch-VN').innerText())) {
    await page.getByTestId('switch-VN').click();
    await expect(page.getByTestId('switch-dialog')).toBeVisible();
    await expect(page).toHaveTitle(/Countries/);
    await axe(page, 'switch confirmation');
    await page.getByTestId('confirm-switch').click();
    await expect(page.getByTestId('done-notice')).toBeVisible();
  }
  await expect(page.getByTestId('state-VN')).toHaveText(/draft/i);
  await page.getByTestId('switch-VN').click();
  await page.getByTestId('confirm-switch').click();
  await expect(page.getByTestId('form-error')).toContainText(/cannot go live/i);
  await page.goto('/countries');
  await expect(page.getByTestId('state-VN')).toHaveText(/draft/i);

  await page.goto('/orders/DV-20002/refunds/new');
  await axe(page, 'refund form');
  await page.getByTestId('refund-amount').fill('1.00');
  await page.getByTestId('refund-reason').selectOption('ourError');
  await page.getByTestId('refund-gateway-ref').fill('GW-E2E-REFUND-1');
  await page.getByTestId('refund-review').click();
  await expect(page.getByTestId('refund-confirm')).toBeVisible();
  await page.getByTestId('refund-submit').click();
  await expect(page.getByTestId('done-notice')).toBeVisible();
  await expect(page.getByTestId('refunds-recorded')).toContainText('GW-E2E-REFUND-1');

  await page.goto('/account');
  await axe(page, 'account');
});
