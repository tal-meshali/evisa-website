/**
 * "Continue with …" (Tal's decision 6) against the local mock provider (e2e/mock-oidc.ts on 127.0.0.1:3990,
 * started by e2e/run.ts). Google and Apple are never contacted: the runner leaves their variables empty, so
 * their buttons are hidden and only the test provider is on. All data is fake.
 *
 * Proves: a provider sign-in makes a session; a verified address is linked to the existing email-code account;
 * the Trip step's order is created only after the callback (B1); an unverified address is refused and leaves
 * nothing behind; an address locked for codes can still sign in with a provider; the CSP allows the provider's
 * origin for form posts and nothing else.
 */
import { expect, test, type Page } from '@playwright/test';
import pg from 'pg';
import { countries, expectAccessible, fillField, inDays, latestCode, signIn, valueFor } from './helpers';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const MOCK = 'http://127.0.0.1:3990';
const BUTTON = 'Continue with Test sign-in';

async function q<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

async function authRows(email: string) {
  const users = await q<{ id: string; verified: boolean }>(`SELECT id, "emailVerified" AS verified FROM site_auth."user" WHERE email = $1`, [email]);
  const accounts = await q<{ provider: string; user_id: string }>(
    `SELECT a."providerId" AS provider, a."userId" AS user_id FROM site_auth.account a JOIN site_auth."user" u ON u.id = a."userId" WHERE u.email = $1 ORDER BY a."providerId"`, [email]);
  const orders = await q<{ n: string }>(`SELECT count(*) AS n FROM orders o JOIN users u ON u.id = o.user_id WHERE lower(u.email) = $1`, [email]);
  return { users, accounts, orders: Number(orders[0]!.n) };
}

/** On the mock provider's page: type the identity and approve. */
async function approveAtProvider(page: Page, email: string, verified = true) {
  await page.waitForURL((u) => u.origin === MOCK && u.pathname === '/authorize');
  await page.locator('#email').fill(email);
  if (!verified) await page.getByLabel('Email verified').uncheck();
  await page.getByRole('button', { name: 'Approve' }).click();
}

test.describe.configure({ mode: 'serial' });

test('sign in with the provider: a session, a verified account, and a CSP that allows only that provider', async ({ page }) => {
  const email = `sso-new-${Date.now()}@example.test`;
  const res = await page.goto('/sign-in');
  const csp = res!.headers()['content-security-policy'] ?? '';
  expect(csp).toMatch(new RegExp(`form-action 'self'[^;]*${MOCK.replace(/[.:/]/g, '\\$&')}`));
  expect(csp).not.toContain('accounts.google.com');
  expect(csp).not.toContain('appleid.apple.com');
  // Only the configured provider has a button.
  await expect(page.getByRole('button', { name: /Continue with/ })).toHaveCount(1);
  await expectAccessible(page, 'sign-in with provider buttons');

  await page.getByRole('button', { name: BUTTON }).click();
  await approveAtProvider(page, email);
  await page.waitForURL(`${BASE}/trips`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const rows = await authRows(email);
  expect(rows.users).toEqual([{ id: expect.any(String), verified: true }]);
  expect(rows.accounts.map((a) => a.provider)).toEqual(['test-oidc']);
  // The callback route answers 404 for a provider that is not switched on.
  expect((await page.request.get('/api/auth/callback/google?code=x&state=y', { maxRedirects: 0 })).status()).toBe(404);
});

test('a verified provider address is linked to the existing email-code account', async ({ page, browser }) => {
  const email = `sso-link-${Date.now()}@example.test`;
  await signIn(page, email);
  const before = await authRows(email);
  expect(before.users).toHaveLength(1);
  const travelerId = (await q<{ id: string }>('SELECT id FROM users WHERE lower(email) = $1', [email]))[0]!.id;

  const other = await browser.newContext({ baseURL: BASE });
  const fresh = await other.newPage();
  await fresh.goto('/sign-in?next=/trips');
  await fresh.getByRole('button', { name: BUTTON }).click();
  await approveAtProvider(fresh, email);
  await fresh.waitForURL(`${BASE}/trips`);
  const after = await authRows(email);
  expect(after.users.map((u) => u.id)).toEqual(before.users.map((u) => u.id));
  expect(after.accounts.filter((a) => a.provider === 'test-oidc')).toEqual([{ provider: 'test-oidc', user_id: before.users[0]!.id }]);
  // Same traveler in the service layer: one users row for the address.
  expect(await q('SELECT id FROM users WHERE lower(email) = $1', [email])).toEqual([{ id: travelerId }]);
  await other.close();
});

test('B1 with a provider: the Trip step order is created only after the callback', async ({ page }) => {
  const country = countries().LK!;
  const email = `sso-start-${Date.now()}@example.test`;
  const arrival = inDays(30);
  await page.goto('/apply/new?country=LK');
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) {
    await fillField(page, 'trip', f, valueFor(f, { arrival, exit: inDays(38) }, country.dateKeys));
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  expect((await authRows(email)).orders, 'no order before sign-in').toBe(0);
  // The code page offers the provider instead of the code.
  await page.getByRole('button', { name: BUTTON }).click();
  await approveAtProvider(page, email);
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  expect((await authRows(email)).orders).toBe(1);
  const [order] = await q<{ arrival: string }>('SELECT arrival_date::text AS arrival FROM orders WHERE id = $1', [orderId]);
  expect(order!.arrival).toBe(arrival);
  // The sealed start was used once: signing in again does not create another order.
  expect((await page.context().cookies()).some((c) => c.name === 'dv_site_pending_start' && c.value)).toBe(false);
});

test('an address the provider has not verified is refused and leaves nothing behind', async ({ page }) => {
  const email = `sso-unverified-${Date.now()}@example.test`;
  await page.goto('/sign-in');
  await page.getByRole('button', { name: BUTTON }).click();
  await approveAtProvider(page, email, false);
  await page.waitForURL((u) => u.pathname === '/sign-in');
  await expect(page.getByRole('alert')).toContainText('has not verified its email address');
  expect(await authRows(email)).toEqual({ users: [], accounts: [], orders: 0 });
  const trips = await page.request.get('/trips', { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(trips.status());
  expect(await q('SELECT 1 FROM users WHERE lower(email) = $1', [email])).toEqual([]);
});

test('an address locked for codes can still sign in with the provider, and the message says so', async ({ page }) => {
  const email = `sso-locked-${Date.now()}@example.test`;
  const ip = `10.66.${Date.now() % 200}.1`;
  const headers = { Origin: BASE, 'X-Forwarded-For': ip };
  const send = async () => (await page.request.post('/sign-in/send', { form: { email }, headers, maxRedirects: 0 })).headers().location ?? '';
  const verify = async (code: string) => (await page.request.post('/sign-in/verify', { form: { code }, headers, maxRedirects: 0 })).headers().location ?? '';
  // A stranger burns the address's codes: six tries at the first code (the sixth finds it locked), four at a second one.
  let since = Date.now() - 1000;
  expect(await send()).toContain('/sign-in/code');
  const first = await latestCode(email, since);
  const wrong = first === '000000' ? '111111' : '000000';
  for (let i = 0; i < 6; i++) await verify(wrong);
  since = Date.now() - 1000;
  expect(await send()).toContain('/sign-in/code');
  const second = await latestCode(email, since);
  const wrong2 = second === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) await verify(wrong2);
  expect(await verify(second), 'the right code is refused once the address is locked').toContain('e=locked');
  expect(await send(), 'no new code either').toContain('e=locked');

  await page.goto('/sign-in/code?e=locked');
  await expect(page.locator('main')).toContainText('Sign in with Test sign-in instead, or try again later');
  await page.getByRole('button', { name: BUTTON }).click();
  await approveAtProvider(page, email);
  await page.waitForURL(`${BASE}/trips`);
  const rows = await authRows(email);
  expect(rows.users).toHaveLength(1);
  expect(rows.accounts.map((a) => a.provider)).toEqual(['test-oidc']);
});

test('the start refuses other sites and unknown providers, and `next` stays on this site through the provider', async ({ page }) => {
  const email = `sso-next-${Date.now()}@example.test`;
  await page.goto('/sign-in');
  const cross = await page.request.post('/sign-in/sso', { form: { provider: 'test-oidc' }, headers: { Origin: 'https://evil.test' }, maxRedirects: 0 });
  expect(cross.status()).toBe(403);
  const off = await page.request.post('/sign-in/sso', { form: { provider: 'google' }, headers: { Origin: BASE }, maxRedirects: 0 });
  expect(off.headers().location).toBe(`${BASE}/sign-in`);
  const start = await page.request.post('/sign-in/sso', { form: { provider: 'test-oidc', next: 'https://evil.test/x' }, headers: { Origin: BASE }, maxRedirects: 0 });
  const to = new URL(start.headers().location!);
  expect(to.origin).toBe(MOCK);
  expect(to.searchParams.get('code_challenge_method')).toBe('S256');
  expect(to.searchParams.get('state')).toBeTruthy();
  await page.goto(to.toString());
  await approveAtProvider(page, email);
  await page.waitForURL(`${BASE}/trips`);
  // A callback with a state this browser did not start is refused (no session for another address).
  const forged = await page.request.get(`/api/auth/callback/test-oidc?code=forged&state=${'x'.repeat(32)}`, { maxRedirects: 0 });
  expect(forged.status()).toBe(302);
  expect(forged.headers().location ?? '').toContain('/sign-in?error=');
});
