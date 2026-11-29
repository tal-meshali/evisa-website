import { expect, test, type Page } from '@playwright/test';
import { axe, recordUrls, signIn } from './helpers';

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

/** Ticks every current step (by-hand statements included) and records the fee, until none is left. */
async function tickAll(page: Page) {
  for (let guard = 0; guard < 30; guard++) {
    const tick = page.locator('[data-testid^="tick-"]').first();
    const pay = page.getByTestId('payment-form');
    if (await tick.isVisible().catch(() => false)) {
      const key = (await tick.getAttribute('data-testid'))!.slice(5);
      await tick.check();
      await page.getByTestId(`save-${key}`).click();
      await expect(page.getByTestId(`tick-${key}`)).toHaveCount(0);
      continue;
    }
    if (await pay.isVisible().catch(() => false)) {
      const amount = pay.locator('input[name="amount"]:not([type="hidden"])');
      if (await amount.count()) { if (!(await amount.inputValue())) await amount.fill('50.00'); }
      await page.getByTestId('fee-statement').check();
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

async function recordDecision(page: Page, path: string, outcome: 'approved' | 'rejected', reference: string) {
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

  await recordDecision(page, people[0]!, 'approved', 'LK-ETA-E2E-0001');
  await recordDecision(page, people[1]!, 'rejected', 'LK-ETA-E2E-0001');
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
});

test('Vietnam one-filing-per-person order: each filing submitted and decided', async ({ page }) => {
  const urls = recordUrls(page);
  await signIn(page, 'agent@staff.test');
  const people = await travelerLinks(page, 'DV-20004');
  expect(people).toHaveLength(2);
  for (const p of people) await markReady(page, p);
  for (const [i, p] of people.entries()) {
    await page.goto(`${p}?tab=submission`);
    await submitFiling(page, `VN-E2E-000${i + 1}`);
    await recordDecision(page, p, 'approved', `VN-E2E-000${i + 1}`);
  }
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
});

test('a passport-number search never reaches the address bar', async ({ page }) => {
  const urls = recordUrls(page);
  await signIn(page, 'agent@staff.test');
  const search = page.locator('form[role="search"] input[name="term"]');
  await search.fill('ZZ1000001');
  await search.press('Enter');
  await expect(page.getByTestId('passport-notice').or(page.locator('main'))).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(page.url()).not.toMatch(PASSPORT_IN_URL);
  expect(urls.filter((u) => PASSPORT_IN_URL.test(u))).toEqual([]);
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
