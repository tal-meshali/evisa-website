/**
 * Pricing platform (pricing squad): with an admin-saved rule for Sri Lanka (urgent filing +₪50, under 12 on
 * arrival −50%), the review step offers urgent filing, and an urgent order for a child is quoted, shown and
 * charged exactly as the rule says, with the government fee as its own line. Named zz- so it runs after the
 * other specs (it changes Sri Lanka's price for the rest of the run).
 */
import pg from 'pg';
import { expect, test } from '@playwright/test';
import { consentIfAsked, countries, expectAccessible, fillField, greyPng, inDays, latestCode, valueFor } from './helpers';

test.describe.configure({ mode: 'serial' });

async function sql<T extends Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try { return (await client.query<T>(text, params)).rows; } finally { await client.end(); }
}

/** A date of birth that makes the traveler 7 on arrival. */
const childDob = (arrival: string) => `${Number(arrival.slice(0, 4)) - 7}${arrival.slice(4)}`;

test('urgent + child: the quote, the charge and the receipt follow the admin rule', async ({ page }) => {
  // The admin's rule, as the back office saves it (version 1, by the seeded admin).
  const [admin] = await sql<{ id: string }>(`SELECT id FROM staff WHERE role = 'admin' ORDER BY created_at LIMIT 1`);
  await sql(`INSERT INTO service_price_rules (country_code, version, base_minor, per, modifiers, note, created_by) VALUES ('LK', 1, 12000, 'traveler', $1, 'e2e', $2)`, [
    JSON.stringify([{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 5000 } }, { kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -50 } }]), admin!.id,
  ]);

  const country = countries().LK!;
  const email = `e2e-pricing-${Date.now()}@example.test`;
  const arrival = inDays(30);
  const dates = { arrival, exit: inDays(38) };
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/apply/new?country=LK');
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  const since = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, since));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  // One traveler, a child of 7 on the arrival date.
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  const givenId = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!;
  const scope = givenId.slice(2, 2 + 36);
  await consentIfAsked(page, scope, country); // Sri Lanka's COVID-19 question asks for consent first
  for (const f of country.fields.filter((x) => x.level === 'traveler' && x.required !== false)) {
    await fillField(page, scope, f, f.key === 'dateOfBirth' ? childDob(arrival) : valueFor(f, dates, country.dateKeys));
  }
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL(/\/documents/);
  for (const doc of country.documents.filter((x) => x.required)) {
    await page.locator(`#doc-${scope}-${doc.kind}-file`).setInputFiles({ name: `${doc.kind}.png`, mimeType: 'image/png', buffer: greyPng(doc.kind === 'photo' ? 450 : 1200, doc.kind === 'photo' ? 580 : 900) });
    await expect(page.locator(`#doc-${scope}-${doc.kind} .dv-upload--done`)).toBeVisible({ timeout: 60_000 });
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  // Review: the child price applies; urgent is offered because the rule has an urgent modifier.
  await page.waitForURL(/\/review/);
  const fees = page.locator('.dv-only-wide [data-fee="service_fee"]');
  await expect(fees).toContainText('60.00');
  await expect(page.locator('.dv-only-wide [data-fee-sub="minor"]')).toContainText('Traveler under 12 on arrival');
  await expect(page.getByTestId('urgent-form')).toBeVisible();
  await page.getByTestId('urgent-form').getByLabel('Urgent').check();
  await page.getByTestId('urgent-form').getByRole('button', { name: 'Update price' }).click();
  await page.waitForURL(/urgent=saved/);
  await expect(page.getByText('Your filing speed is saved')).toBeVisible();
  // 120 − 60 (child) + 50 (urgent) = 110. Sri Lanka's government fee for Israelis is zero, on its own line.
  await expect(fees.locator('.dv-fees__amount').first()).toHaveText(/110\.00/);
  await expect(page.locator('.dv-only-wide [data-fee-sub="urgent"]')).toContainText(/Urgent filing: .*50\.00/);
  await expect(page.locator('.dv-only-wide [data-fee-sub="minor"]')).toContainText(/−.*60\.00/);
  await expect(page.locator('.dv-only-wide [data-fee="government_fee"] .dv-fees__amount')).toHaveText(/0\.00/);
  await expect(page.locator('.dv-only-wide [data-fee="total"]')).toContainText('110.00');
  // The brand is still a placeholder, so the sample-fee note stays.
  await expect(page.locator('.dv-only-wide').getByText('Sample service fee')).toBeVisible();
  await expect(page.getByTestId('urgent-form').getByLabel('Urgent')).toBeChecked();
  await expectAccessible(page, 'review with urgent choice');

  for (const decl of country.declarations) await page.locator(`input[name="decl.${decl.key}"]`).check();
  // Tal's decision 1 (auth follow-ups): every detail confirmed before paying.
  await page.locator('input[name="detailsAccurate"]').check();
  await page.getByRole('button', { name: /Continue to payment/ }).click();
  await page.waitForURL(/\/stub-gateway\/checkout/);
  await page.getByRole('button', { name: 'Pay (test)' }).click();
  await page.waitForURL(/\/confirmation/, { timeout: 90_000 });

  // The frozen price: rule version 1, urgent, two separate lines with the service sub-lines kept.
  const [snap] = await sql<{ service_rule_version: number; urgent: boolean; service_total_minor: string; government_total_minor: string; service_placeholder: boolean }>(
    `SELECT service_rule_version, urgent, service_total_minor, government_total_minor, service_placeholder FROM price_snapshots WHERE order_id = $1 AND superseded_at IS NULL`, [orderId]);
  expect(snap).toMatchObject({ service_rule_version: 1, urgent: true, service_total_minor: '11000', government_total_minor: '0', service_placeholder: false });
  const lines = await sql<{ kind: string; amount_minor: string; components: Array<{ code: string; amountMinor: number }> }>(`SELECT kind, amount_minor, components FROM order_lines l JOIN price_snapshots s ON s.id = l.price_snapshot_id WHERE l.order_id = $1 AND s.superseded_at IS NULL ORDER BY kind`, [orderId]);
  expect(lines.map((l) => [l.kind, l.amount_minor])).toEqual([['government_fee', '0'], ['service_fee', '11000']]);
  expect(lines[1]!.components.map((c) => [c.code, c.amountMinor])).toEqual([['base', 12000], ['minor', -6000], ['urgent', 5000]]);
  // The receipt shows the paid lines with the same sub-lines.
  await expect(page.locator('[data-fee="service_fee"]').first()).toContainText('110.00');
  await expect(page.locator('[data-fee-sub="urgent"]').first()).toBeVisible();
});
