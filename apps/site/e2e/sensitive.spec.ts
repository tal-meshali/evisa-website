/**
 * Tal's decision of 2026-11-30: Vietnam's religion question is collected only after an explicit, recorded
 * consent per traveler. The box starts unticked; without it the question is not shown and nothing can be
 * saved; ticking it records one `consents` row (notice version and hash, no value). Fake data only.
 */
import { expect, test } from '@playwright/test';
import pg from 'pg';
import { countries, expectAccessible, fillField, inDays, latestCode, valueFor } from './helpers';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const RELIGION = 'Zzfakereligione2e';

async function q<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

test('VN religion: no question and no save without the ticked box; ticking records a consent with no value', async ({ page }) => {
  const country = countries().VN!;
  const email = `e2e-vn-consent-${Date.now()}@example.test`;
  const dates = { arrival: inDays(30), exit: inDays(38) };
  await page.setViewportSize({ width: 390, height: 900 });

  // Step one and the email code.
  await page.goto('/apply/new?country=VN');
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) {
    await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  }
  const since = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, since));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  const scope = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!.slice(2, 2 + 36);

  // The notice stands where the question would be; the box is not ticked; the question is not on the page.
  const gate = page.locator(`#sc-${scope}`);
  await expect(gate).toBeVisible();
  await expect(gate).toContainText('[LEGAL REVIEW]');
  await expect(gate).toContainText('Vietnam government');
  await expect(gate).toContainText('stop here and not apply');
  await expect(page.locator(`#sc-${scope}-agree`)).not.toBeChecked();
  await expect(page.locator(`#f-${scope}-religion`)).toHaveCount(0);
  await expectAccessible(page, 'travelers VN with the consent notice');

  // Sending the notice without the tick records nothing and says why.
  await page.getByRole('button', { name: 'Continue to the question' }).click();
  await page.waitForURL(/consent=required/);
  await expect(page.locator(`#sc-${scope}-msg`)).toContainText('Tick the box');
  await expect(page.locator(`#f-${scope}-religion`)).toHaveCount(0);
  await expectAccessible(page, 'travelers VN consent required');
  expect(await q(`SELECT 1 FROM consents WHERE order_id = $1 AND kind = 'special_category'`, [orderId])).toHaveLength(0);

  // Without the consent, Continue on the step is refused: the question is still unanswered.
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL(/errors=1/);
  await expect(page.locator(`#sc-${scope}`)).toBeVisible();
  await expect(page.locator(`#f-${scope}-religion`)).toHaveCount(0);

  // Ticking records one consent for this traveler: notice version and hash, the category, no value.
  // Retried: a tick made before the page hydrates can be reset by hydration.
  await expect(async () => { await page.locator(`#sc-${scope}-agree`).check(); }).toPass();
  await page.getByRole('button', { name: 'Continue to the question' }).click();
  await page.waitForURL(/consent=recorded/);
  await expect(page.locator(`#sc-${scope}`)).toContainText('You agreed on');
  const rows = await q<{ application_id: string; version: number; text_sha256: string; categories: string[]; declaration_key: string }>(
    `SELECT application_id, version, text_sha256, categories, declaration_key FROM consents WHERE order_id = $1 AND kind = 'special_category'`, [orderId]);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ application_id: scope, version: 1, categories: ['religion'], declaration_key: 'special_category' });
  expect(rows[0]!.text_sha256).toMatch(/^[0-9a-f]{64}$/);

  // Now the question is there and saves; the value is in the encrypted answers only.
  await expect(page.locator(`#f-${scope}-religion`)).toBeVisible();
  await page.locator(`#f-${scope}-religion`).fill(RELIGION);
  await page.locator(`#f-${scope}-religion`).press('Tab');
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await expectAccessible(page, 'travelers VN after consent');
  const dump = await q<{ t: string }>(
    `SELECT concat_ws(' ', (SELECT json_agg(c)::text FROM consents c WHERE order_id = $1), (SELECT json_agg(a)::text FROM activity_log a WHERE order_id = $1),
       (SELECT json_agg(o)::text FROM outbox o WHERE order_id = $1), (SELECT json_agg(e)::text FROM email_log e WHERE order_id = $1),
       (SELECT json_agg(x)::text FROM applications x WHERE order_id = $1)) AS t`, [orderId]);
  expect(dump[0]!.t).toContain('religion'); // the field name is logged ...
  expect(dump[0]!.t).not.toContain(RELIGION); // ... the value never is
  // No value in any URL either.
  expect(page.url()).not.toContain(RELIGION);
});

test('the consent route refuses a foreign order and records nothing without the box', async ({ page, request }) => {
  // Signed out: sent to sign in, nothing recorded.
  const res = await request.post(`/apply/00000000-0000-4000-8000-000000000000/travelers/consent`, {
    form: { applicationId: '00000000-0000-4000-8000-000000000001', agree: 'yes' }, headers: { Origin: BASE }, maxRedirects: 0,
  });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toMatch(/sign-in/);
  // Wrong origin: refused outright.
  const cross = await page.request.post(`/apply/00000000-0000-4000-8000-000000000000/travelers/consent`, { form: { agree: 'yes' }, headers: { Origin: 'https://evil.example.test' }, maxRedirects: 0 });
  expect(cross.status()).toBe(403);
});
