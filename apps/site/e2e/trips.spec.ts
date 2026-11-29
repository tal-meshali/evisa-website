/**
 * My trips with the seeded orders (packages/db seed, fake data): the fix flow for an info request, the
 * decision download through an owner-only POST, and the payment routes' guards.
 */
import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import pg from 'pg';
import { expectAccessible, signIn } from './helpers';

// Seed order: traveler3 has a Morocco order whose first traveler needs_info (given names);
// traveler6 has an approved Morocco order with a decision file.
const NEEDS_INFO = 'traveler3@example.test';
const APPROVED = 'traveler6@example.test';

test.describe.configure({ mode: 'serial' });

for (const width of [390, 1440]) {
  test(`My trips and the decision download at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await signIn(page, APPROVED);
    await page.waitForURL(/\/trips/);
    await expect(page.getByRole('heading', { level: 1, name: 'My trips' })).toBeVisible();
    await expectAccessible(page, `trips approved ${width}`);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download the government's document/ }).first().click();
    const file = await download;
    const path = await file.path();
    const { readFileSync } = await import('node:fs');
    const bytes = readFileSync(path!);
    expect(bytes.subarray(0, 4).toString('latin1')).toBe('%PDF');
    // DESIGN 8.11: the file is exactly the government's document as stored (review S12).
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
    await client.connect();
    try {
      const { rows } = await client.query<{ sha256: string }>(
        `SELECT d.sha256 FROM decisions x JOIN documents d ON d.id = x.document_id JOIN orders o ON o.id = d.order_id
           JOIN users u ON u.id = o.user_id WHERE u.email = $1`,
        [APPROVED],
      );
      expect(rows.map((r) => r.sha256.toLowerCase())).toContain(sha256);
    } finally {
      await client.end();
    }
  });
}

test('fix flow: replace what the agent asked for and send it back', async ({ page }) => {
  await signIn(page, NEEDS_INFO);
  await page.waitForURL(/\/trips/);
  await expectAccessible(page, 'trips needs info');
  await page.getByRole('link', { name: 'See what is needed' }).first().click();
  await page.waitForURL(/\/fix\//);
  await expect(page.getByRole('heading', { level: 1, name: 'We need something from you' })).toBeVisible();
  await expect(page.getByText('Message from our team')).toBeVisible();
  await expectAccessible(page, 'fix');

  // Sending before anything changed lists what is still open.
  await page.getByRole('button', { name: 'Send to our team' }).click();
  await page.waitForURL(/errors=1/);
  await expect(page.locator('#error-summary')).toBeVisible();
  await expectAccessible(page, 'fix with errors');

  const given = page.locator('[id$="-givenNames"]').first();
  await given.fill('NOAH');
  await given.press('Tab');
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Send to our team' }).click();
  await page.waitForURL(/\/trips\?sent=1/);
  await expect(page.getByRole('status').filter({ hasText: 'We check the application again' })).toBeVisible();
});

test('payment routes refuse what they should', async ({ request }) => {
  // A webhook that does not verify: 400, nothing written.
  const bad = await request.post('/api/payments/webhook', { data: '{"type":"payment.succeeded"}', headers: { 'content-type': 'application/json' } });
  expect(bad.status()).toBe(400);
  // An unknown charge on the stub's page: 404.
  const page = await request.get('/stub-gateway/checkout?ref=nope');
  expect(page.status()).toBe(404);
  // A POST from another origin: 403.
  const cross = await request.post('/stub-gateway/complete', { form: { ref: 'nope', outcome: 'pay' }, headers: { Origin: 'https://attacker.test' } });
  expect(cross.status()).toBe(403);
});
