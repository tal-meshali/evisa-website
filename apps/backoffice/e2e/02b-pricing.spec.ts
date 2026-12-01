/**
 * Pricing platform (pricing squad): agents read, admins edit with step-up, the preview shows the service lines
 * of the rule next to the untouched government lines, every save is a version in the history and the log.
 * Runs before 03-attacks, which pauses the admin's step-up on purpose.
 */
import { expect, test, type Page } from '@playwright/test';
import { axe, freshCode, keys, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });

const ADMIN = 'admin@staff.test';

async function fillRule(page: Page, v: { base: string; urgent?: string; minorAge?: string; minorPercent?: string; note?: string }) {
  const form = page.getByTestId('pricing-form');
  await form.locator('input[name="base"]').fill(v.base);
  const urgent = form.locator('input[name="urgent.on"]');
  if (v.urgent) {
    await urgent.check();
    await form.locator('select[name="urgent.mode"]').selectOption('flat');
    await form.locator('input[name="urgent.value"]').fill(v.urgent);
  } else await urgent.uncheck();
  await form.locator('input[name="minor0.age"]').fill(v.minorAge ?? '');
  if (v.minorPercent !== undefined) {
    await form.locator('select[name="minor0.mode"]').selectOption('percent');
    await form.locator('input[name="minor0.value"]').fill(v.minorPercent);
  }
  if (v.note !== undefined) await form.locator('textarea[name="note"]').fill(v.note);
}

test('an agent sees prices and the preview, but no edit form', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await page.goto('/pricing');
  await expect(page.getByTestId('pricing-table')).toBeVisible();
  await expect(page.getByTestId('pricing-LK')).toContainText(/per traveler/);
  await axe(page, 'pricing list (agent)');
  await page.getByTestId('pricing-LK').getByRole('link').click();
  await page.waitForURL(/\/pricing\/LK/);
  await expect(page.getByTestId('view-only')).toBeVisible();
  await expect(page.getByTestId('pricing-form')).toHaveCount(0);
  await page.getByTestId('preview-submit').click();
  await expect(page.getByTestId('preview-table')).toBeVisible();
  await axe(page, 'pricing country (agent)');
});

test('admin: edit with modifiers, preview urgent + child, version history and activity log', async ({ page }) => {
  await signIn(page, ADMIN);
  await page.goto('/pricing/LK');
  await expect(page.getByTestId('pricing-history')).toContainText(/No version saved yet/);
  await axe(page, 'pricing country (admin)');

  // An out-of-range percent is refused on its field, and nothing is saved.
  await fillRule(page, { base: '10', minorAge: '12', minorPercent: '-150' });
  await page.getByTestId('save-pricing').click();
  await expect(page.getByTestId('pricing-form')).toContainText('Enter a whole percent between -100 and 200.');
  expect(await sql(`SELECT 1 FROM service_price_rules`)).toEqual([]);
  await fillRule(page, { base: '120', urgent: '50', minorAge: '12', minorPercent: '-50', note: 'End-to-end test price' });
  await page.getByTestId('save-pricing').click();
  await expect(page.getByTestId('done-notice')).toContainText('Version 1 saved');
  await expect(page.getByTestId('current-base')).toHaveText(/ILS 120\.00 per traveler/);
  await expect(page.getByTestId('current-modifiers')).toContainText('Urgent track: +ILS 50.00');
  await expect(page.getByTestId('current-modifiers')).toContainText('Under 12 on arrival: −50% of the base');
  await expect(page.getByTestId('version-1')).toContainText('Admin A. (fake)');
  await expect(page.getByTestId('version-1')).toContainText('End-to-end test price');

  // Preview: two travelers, one 7 on arrival, urgent asked. Service lines follow the rule; Sri Lanka's fee is
  // zero, the child is on the government's under-12 band, and Sri Lanka has no urgent track (nothing added).
  await page.locator('#pv-n').fill('2');
  await page.locator('#pv-ages').fill('40, 7');
  await page.locator('input[name="urgent"]').check();
  await page.getByTestId('preview-submit').click();
  await expect(page.getByTestId('preview-table')).toBeVisible();
  await expect(page.getByText('The government has no urgent track for this visa')).toBeVisible();
  await expect(page.getByTestId('preview-service-1')).toContainText('ILS 120.00');
  await expect(page.getByTestId('preview-service-2')).toContainText('ILS 60.00');
  await expect(page.getByTestId('preview-service-2')).toContainText('Under 12 on arrival: −ILS 60.00');
  await expect(page.getByTestId('preview-service-2').locator('[data-sub="urgent"]')).toHaveCount(0);
  await expect(page.getByTestId('preview-service-total')).toHaveText('ILS 180.00');
  await expect(page.getByTestId('preview-gov-2')).toContainText('Government fee, child under 12');
  await expect(page.getByTestId('preview-gov-1')).toContainText('ILS 0.00');
  await expect(page.getByTestId('preview-gov-total')).toHaveText('ILS 0.00');
  await axe(page, 'pricing preview');

  const log = await sql<{ meta: { countryCode: string; version: number } }>(`SELECT meta FROM activity_log WHERE action = 'pricing.rule_saved' ORDER BY at`);
  expect(log.map((l) => [l.meta.countryCode, l.meta.version])).toEqual([['LK', 1]]);
  await page.goto('/pricing');
  await expect(page.getByTestId('pricing-LK')).toContainText('Version 1');
});

test('admin: saving needs a fresh authenticator code (step-up), then saves version 2', async ({ page }) => {
  await signIn(page, ADMIN);
  await sql(`UPDATE bo_auth."session" SET "mfaVerifiedAt" = now() - interval '20 minutes' WHERE "userId" = (SELECT "id" FROM bo_auth."user" WHERE "email" = $1)`, [ADMIN]);
  await page.goto('/pricing/LK');
  await fillRule(page, { base: '130', urgent: '50', minorAge: '12', minorPercent: '-50', note: '' });
  await page.getByTestId('save-pricing').click();
  await expect(page.getByTestId('form-error')).toContainText(/fresh authenticator code/);
  await expect(page.getByTestId('step-up')).toBeVisible();
  expect((await sql(`SELECT 1 FROM service_price_rules WHERE country_code = 'LK'`)).length).toBe(1);
  await page.locator('#step-up-code').fill(await freshCode(keys[ADMIN]!));
  await page.getByTestId('step-up').getByRole('button').click();
  await expect(page.getByTestId('step-up-done')).toBeVisible();
  await page.getByTestId('save-pricing').click();
  await expect(page.getByTestId('done-notice')).toContainText('Version 2 saved');
  await expect(page.getByTestId('version-2')).toBeVisible();
  await expect(page.getByTestId('version-1')).toBeVisible();
  await expect(page.getByTestId('current-base')).toHaveText(/ILS 130\.00 per traveler/);
});
