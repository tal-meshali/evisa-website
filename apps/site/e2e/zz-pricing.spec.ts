/**
 * Pricing (pricing squad). Admin-saved rules for Sri Lanka (under 12 on arrival −50%) and Morocco (urgent
 * track +₪50). Tal's decisions: urgent = the government's urgent track (Morocco's Express: its own product and
 * government fee); government child prices are age bands (Sri Lanka's under-12 band, official Visa Fees page);
 * the public pricing page lists the adjustments. Round 3: the government's stated processing time (Morocco 72 /
 * 24 working hours) appears as the government's statement, never as our promise. Named zz- so it runs after the other specs (it changes
 * prices for the rest of the run).
 */
import pg from 'pg';
import { expect, test, type Page } from '@playwright/test';
import { consentIfAsked, countries, expectAccessible, fillField, greyPng, inDays, latestCode, valueFor } from './helpers';

test.describe.configure({ mode: 'serial' });

async function sql<T extends Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try { return (await client.query<T>(text, params)).rows; } finally { await client.end(); }
}

/** A date of birth that makes the traveler 7 on arrival. */
const childDob = (arrival: string) => `${Number(arrival.slice(0, 4)) - 7}${arrival.slice(4)}`;

async function saveRule(code: string, baseMinor: number, modifiers: unknown[]) {
  // The admin's rule, as the back office saves it (next version, by the seeded admin).
  const [admin] = await sql<{ id: string }>(`SELECT id FROM staff WHERE role = 'admin' ORDER BY created_at LIMIT 1`);
  const [v] = await sql<{ n: number }>(`SELECT coalesce(max(version), 0)::int AS n FROM service_price_rules WHERE country_code = $1`, [code]);
  await sql(`INSERT INTO service_price_rules (country_code, version, base_minor, per, modifiers, note, created_by) VALUES ($1, $2, $3, 'traveler', $4, 'e2e', $5)`, [
    code, v!.n + 1, baseMinor, JSON.stringify(modifiers), admin!.id,
  ]);
}

/** One traveler from the trip step to Review. Returns the order id. */
async function toReview(page: Page, code: 'LK' | 'MA', dob?: (arrival: string) => string): Promise<string> {
  const country = countries()[code]!;
  const email = `e2e-pricing-${code.toLowerCase()}-${Date.now()}@example.test`;
  const arrival = inDays(30);
  const dates = { arrival, exit: inDays(38) };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/apply/new?country=${code}`);
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  const since = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, since));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  const givenId = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!;
  const scope = givenId.slice(2, 2 + 36);
  await consentIfAsked(page, scope, country);
  for (const f of country.fields.filter((x) => x.level === 'traveler' && x.required !== false)) {
    await fillField(page, scope, f, f.key === 'dateOfBirth' && dob ? dob(arrival) : valueFor(f, dates, country.dateKeys));
  }
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL(/\/documents/);
  for (const doc of country.documents.filter((x) => x.required)) {
    await page.locator(`#doc-${scope}-${doc.kind}-file`).setInputFiles({ name: `${doc.kind}.png`, mimeType: 'image/png', buffer: greyPng(doc.kind === 'photo' ? 450 : 1200, doc.kind === 'photo' ? 580 : 900) });
    await expect(page.locator(`#doc-${scope}-${doc.kind} .dv-upload--done`)).toBeVisible({ timeout: 60_000 });
  }
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL(/\/review/);
  return orderId;
}

async function pay(page: Page, code: 'LK' | 'MA') {
  for (const decl of countries()[code]!.declarations) await page.locator(`input[name="decl.${decl.key}"]`).check();
  await page.locator('input[name="detailsAccurate"]').check();
  await page.getByRole('button', { name: /Continue to payment/ }).click();
  await page.waitForURL(/\/stub-gateway\/checkout/);
  await page.getByRole('button', { name: 'Pay (test)' }).click();
  await page.waitForURL(/\/confirmation/, { timeout: 90_000 });
}

const wide = (page: Page, sel: string) => page.locator(`.dv-only-wide ${sel}`);

test('child: our child modifier and the government child band, each on its own line; no urgent where the government has none', async ({ page }) => {
  await saveRule('LK', 12000, [{ kind: 'minor', underAge: 12, adjust: { mode: 'percent', percent: -50 } }]);
  const orderId = await toReview(page, 'LK', childDob);
  // Sri Lanka has no government urgent track: no urgent choice.
  await expect(page.getByTestId('urgent-form')).toHaveCount(0);
  await expect(wide(page, '[data-fee="service_fee"] .dv-fees__amount').first()).toHaveText(/60\.00/);
  await expect(wide(page, '[data-fee-sub="minor"]')).toContainText('Traveler under 12 on arrival');
  // The government child band is its own explained government line (ground rule 2: never in our row).
  await expect(wide(page, '[data-fee="government_fee"] [data-fee-sub="gov:band:12"]')).toContainText('Government fee, child under 12');
  await expect(wide(page, '[data-fee="service_fee"] [data-fee-sub^="gov:"]')).toHaveCount(0);
  await expect(wide(page, '[data-fee="government_fee"] .dv-fees__amount').first()).toHaveText(/0\.00/);
  await expect(wide(page, '').getByText('Sample service fee')).toBeVisible();
  await expectAccessible(page, 'review with a government child band');
  await pay(page, 'LK');

  const lines = await sql<{ kind: string; amount_minor: string; age_band_under: number | null; components: Array<{ code: string; amountMinor: number }> }>(
    `SELECT kind, amount_minor, age_band_under, components FROM order_lines l JOIN price_snapshots s ON s.id = l.price_snapshot_id WHERE l.order_id = $1 AND s.superseded_at IS NULL ORDER BY kind`, [orderId]);
  expect(lines.map((l) => [l.kind, l.amount_minor, l.age_band_under])).toEqual([['government_fee', '0', 12], ['service_fee', '6000', null]]);
  expect(lines[1]!.components.map((c) => [c.code, c.amountMinor])).toEqual([['base', 12000], ['minor', -6000]]);
  // The receipt keeps the band line.
  await expect(page.locator('[data-fee-sub="gov:band:12"]').first()).toBeVisible();
});

test('urgent Morocco: the government urgent track (Express) and its fee, our urgent amount, calm copy, filed on Express', async ({ page }) => {
  await saveRule('MA', 9900, [{ kind: 'urgent', adjust: { mode: 'flat', amountMinor: 5000 } }]);
  const orderId = await toReview(page, 'MA');
  const govAmount = wide(page, '[data-fee="government_fee"] .dv-fees__amount').first();
  const standardGov = (await govAmount.textContent())!;
  await expect(page.getByTestId('urgent-form')).toBeVisible();
  await expect(page.getByTestId('urgent-hint')).toContainText("We file on the government's urgent track");
  await expect(page.getByTestId('urgent-stated')).toHaveText('The Moroccan government states about 24 working hours for urgent processing. The government decides.');
  await expect(page.getByTestId('standard-stated')).toContainText('about 72 working hours for standard processing');
  await expect(page.getByTestId('urgent-hint')).toContainText("We can't promise a date.");
  await expect(page.getByTestId('urgent-hint')).toContainText('50.00');
  await page.getByTestId('urgent-form').getByLabel('Urgent track').check();
  await page.getByTestId('urgent-form').getByRole('button', { name: 'Update price' }).click();
  await page.waitForURL(/urgent=saved/);
  await expect(page.getByText('Your choice is saved')).toBeVisible();
  await expect(page.getByTestId('urgent-form').getByLabel('Urgent track')).toBeChecked();
  // The government line is Morocco's Express fee (MAD 1,100 instead of 770), labelled as the urgent track.
  await expect(wide(page, '[data-fee="government_fee"]')).toContainText('Government fee, urgent track');
  await expect(wide(page, '[data-fee="government_fee"]')).toContainText(/1,100\.00/);
  await expect(govAmount).not.toHaveText(standardGov);
  await expect(wide(page, '[data-fee-sub="urgent"]')).toContainText(/Urgent track: .*50\.00/);
  await expect(wide(page, '[data-fee="service_fee"] .dv-fees__amount').first()).toHaveText(/149\.00/);
  // The visa row names the product we file.
  await expect(page.getByText('urgent track (Express)').first()).toBeVisible();
  await expectAccessible(page, 'review on the urgent track');
  await pay(page, 'MA');
  const [snap] = await sql<{ product_code: string; urgent: boolean }>(`SELECT product_code, urgent FROM price_snapshots WHERE order_id = $1 AND superseded_at IS NULL`, [orderId]);
  expect(snap).toEqual({ product_code: 'evisa-express', urgent: true });
  const [order] = await sql<{ product_code: string }>(`SELECT product_code FROM orders WHERE id = $1`, [orderId]);
  expect(order!.product_code).toBe('evisa-express');
  await expect(page.getByText("We file it on the government's urgent track")).toBeVisible();
  await expect(page.getByText('The Moroccan government states about 24 working hours for urgent processing. The government decides. No date is promised.')).toBeVisible();
});

test('the pricing and country pages list the adjustments in plain words', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/pricing');
  const ma = page.getByTestId('adjustments-MA');
  await expect(ma.locator('[data-fee-table="government_fee"]')).toContainText('Government fee, standard track');
  await expect(ma.locator('[data-fee-table="government_fee"] [data-adjust="evisa-express:adult"]')).toContainText(/Government fee, urgent track.*1,100\.00/);
  await expect(ma.locator('[data-fee-table="service_fee"] [data-adjust="urgent"]')).toContainText(/Urgent track.*\+.*50\.00/);
  await expect(ma).toContainText('the government decides');
  await expect(ma.locator('[data-adjust="evisa-standard:adult"] [data-testid="gov-stated"]')).toHaveText('Government states about 72 working hours');
  await expect(ma.locator('[data-adjust="evisa-express:adult"] [data-testid="gov-stated"]')).toHaveText('Government states about 24 working hours');
  await expect(ma).toContainText('Processing times are what the Moroccan government states, not our promise.');
  // Vietnam: the multiple-entry e-visa's under-14 band (Circular 28/2026/TT-BTC); Sri Lanka states no time.
  await expect(page.getByTestId('adjustments-VN').locator('[data-adjust="evisa-multiple:under14"]')).toContainText(/child under 14.*25\.00/);
  const lk = page.getByTestId('adjustments-LK');
  await expect(lk.locator('[data-testid="gov-stated"]')).toHaveCount(0);
  await expect(lk.locator('[data-adjust="tourist-eta-30:under12"]')).toContainText(/child under 12.*Free/);
  await expect(lk.locator('[data-adjust="minor:12"]')).toContainText(/Children under 12.*50% less/);
  await expect(lk.locator('[data-adjust="urgent"]')).toHaveCount(0);
  await expect(page.getByText('Sample service fee').first()).toBeVisible();
  await expectAccessible(page, 'pricing page with adjustments');
  await page.setViewportSize({ width: 390, height: 844 });
  await expectAccessible(page, 'pricing page with adjustments, narrow');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/visa/morocco');
  await expect(page.getByTestId('adjustments-MA').locator('[data-adjust="urgent"]')).toContainText('Urgent track');
  await expect(page.getByTestId('gov-time')).toHaveText(
    'The Moroccan government states about 72 working hours for standard processing and about 24 working hours for urgent processing. The government decides.',
  );
  // The refund policy carries Tal's rule for a government slower than its urgent track.
  await page.goto('/legal/refunds');
  await expect(page.getByText('If it takes longer than the time it states for its urgent track, no fee is refunded for that.')).toBeVisible();
  await expectAccessible(page, 'country page with adjustments');
});
