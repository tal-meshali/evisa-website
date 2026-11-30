/**
 * The risky paths of review S12, mostly at the HTTP level: no user or order before the sign-in code (B1), the
 * rate limits and a spoofed X-Forwarded-For (S1), wrong, locked and per-address code lockout (S2, N6),
 * `next` validation, and another traveler replaying Server Actions and form posts with foreign ids.
 *
 * The runner starts the server with TRUSTED_PROXY_HOPS=1, RATE_LIMIT_EMAIL=5 and RATE_LIMIT_IP=20, so each
 * test picks its own client address with X-Forwarded-For. All data is fake.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type APIRequestContext, type Request } from '@playwright/test';
import pg from 'pg';
import { countries, expectAccessible, fillField, inDays, latestCode, signIn, valueFor } from './helpers';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const ORIGIN = { Origin: BASE };
const EMAIL_LIMIT = 5;
const IP_LIMIT = 20;

async function q<T extends Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

async function footprint(email: string): Promise<{ users: number; orders: number }> {
  const [row] = await q<{ users: string; orders: string }>(
    `SELECT (SELECT count(*) FROM users WHERE lower(email) = $1) AS users,
            (SELECT count(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE lower(u.email) = $1) AS orders`,
    [email],
  );
  return { users: Number(row!.users), orders: Number(row!.orders) };
}

function codesMailedTo(email: string): number {
  const dir = process.env.E2E_OUTBOX_DIR!;
  return readdirSync(dir)
    .filter((f) => f.endsWith('-sign_in_code.json'))
    .filter((f) => (JSON.parse(readFileSync(join(dir, f), 'utf8')) as { to: string }).to === email).length;
}

/** The headers a browser sent with a Server Action, to send it again from another place. */
async function actionHeaders(request: Request): Promise<Record<string, string>> {
  const all = await request.allHeaders();
  const keep: Record<string, string> = {};
  for (const [k, v] of Object.entries(all)) if (!['content-length', 'host', 'cookie', 'connection'].includes(k) && !k.startsWith(':')) keep[k] = v;
  return keep;
}

async function send(request: APIRequestContext, email: string, ip: string, next?: string) {
  const res = await request.post('/sign-in/send', { form: { email, ...(next ? { next } : {}) }, headers: { ...ORIGIN, 'X-Forwarded-For': ip }, maxRedirects: 0 });
  expect(res.status()).toBe(303);
  return res.headers().location ?? '';
}
async function verify(request: APIRequestContext, code: string, ip: string) {
  const res = await request.post('/sign-in/verify', { form: { code }, headers: { ...ORIGIN, 'X-Forwarded-For': ip }, maxRedirects: 0 });
  expect(res.status()).toBe(303);
  return res.headers().location ?? '';
}

/** Set by the first test: an order created through the code, and a captured save of its answers. */
let victim: { email: string; orderId: string; applicationId: string; save: { url: string; headers: Record<string, string>; body: Buffer } } | undefined;

test.describe.configure({ mode: 'serial' });

test('B1: no user or order before the code is verified, the limit comes first, the order comes after', async ({ page }) => {
  const country = countries().LK!;
  const email = `b1-${Date.now()}@example.test`;
  const arrival = inDays(30);
  await page.goto('/apply/new?country=LK');
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) {
    await fillField(page, 'trip', f, valueFor(f, { arrival, exit: inDays(38) }, country.dateKeys));
  }
  // The email hint links to the privacy page (review S10).
  await expect(page.locator('#f-trip-email-hint a[href="/legal/privacy"]')).toHaveCount(1);
  const since = Date.now() - 1000;
  const captured = page.waitForRequest((r) => r.method() === 'POST' && !!r.headers()['next-action']);
  await page.getByRole('button', { name: 'Continue' }).click();
  const start = await captured;
  await page.waitForURL(/\/sign-in\/code/);
  expect(await footprint(email), 'nothing in the database before the code').toEqual({ users: 0, orders: 0 });

  // The same start posted again from other addresses: the address limit refuses the sixth, and none of
  // them writes a user or an order.
  const headers = await actionHeaders(start);
  const body = start.postDataBuffer()!;
  let last = '';
  for (let i = 1; i <= EMAIL_LIMIT; i++) {
    const res = await page.request.post(start.url(), { headers: { ...headers, 'X-Forwarded-For': `10.20.${Date.now() % 200}.${i}` }, data: body, maxRedirects: 0 });
    last = await res.text();
  }
  expect(last).toContain('We have sent too many codes for this email address');
  expect(codesMailedTo(email)).toBe(EMAIL_LIMIT);
  expect(await footprint(email), 'nothing in the database after the limit either').toEqual({ users: 0, orders: 0 });

  // The right code creates exactly one order, with the trip answers, and opens the Travelers step.
  await page.getByLabel('6-digit code').fill(await latestCode(email, since));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  expect(await footprint(email)).toEqual({ users: 1, orders: 1 });
  const [order] = await q<{ arrival: string }>(`SELECT arrival_date::text AS arrival FROM orders WHERE id = $1`, [orderId]);
  expect(order!.arrival).toBe(arrival);
  await expectAccessible(page, 'travelers after B1 start');

  // Capture one save of the traveler's answers, for the replay test below.
  const givenId = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!;
  const applicationId = givenId.slice(2, 2 + 36);
  const saving = page.waitForRequest((r) => r.method() === 'POST' && !!r.headers()['next-action'] && (r.postData() ?? '').includes(applicationId));
  await page.locator(`#${givenId}`).fill('NOA');
  await page.locator(`#${givenId}`).press('Tab');
  const save = await saving;
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  victim = { email, orderId, applicationId, save: { url: save.url(), headers: await actionHeaders(save), body: save.postDataBuffer()! } };
});

test('S1: the per-IP limit holds against a spoofed first X-Forwarded-For entry; next is validated', async ({ request }) => {
  const stamp = Date.now();
  const proxyAppended = `10.77.${stamp % 200}.1`;
  const locations: string[] = [];
  for (let i = 0; i <= IP_LIMIT; i++) locations.push(await send(request, `ip${i}-${stamp}@example.test`, `203.0.113.${i}, ${proxyAppended}`));
  expect(locations.filter((l) => !l.includes('e=soon'))).toHaveLength(IP_LIMIT);
  expect(locations.at(-1)).toContain('e=soon');

  // An outside or climbing `next` is dropped; the redirect stays on the site.
  for (const next of ['//evil.test/x', 'https://evil.test', '/trips/../../admin', '/\\evil.test']) {
    const location = await send(request, `next-${stamp}@example.test`, `10.78.${stamp % 200}.${next.length}`, next);
    expect(location.startsWith(BASE)).toBe(true);
    expect(location).not.toContain('evil');
    expect(decodeURIComponent(location)).not.toContain('admin');
  }
});

test('S2: wrong codes lock the code, then the address; the lock message stays (N6)', async ({ request }) => {
  const email = `lock-${Date.now()}@example.test`;
  const ip = `10.88.${Date.now() % 200}.1`;
  let since = Date.now() - 1000;
  expect(await send(request, email, ip)).toContain('/sign-in/code');
  const first = await latestCode(email, since);
  const wrong = first === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) expect(await verify(request, wrong, ip)).toMatch(/e=(wrong|locked)/);
  expect(await verify(request, first, ip), 'the right code after five wrong ones').toContain('e=locked');
  expect(await verify(request, wrong, ip), 'still says locked, not wrong').toContain('e=locked');

  // A new code: four more wrong entries reach ten for the address, and then even the right code is refused.
  since = Date.now() - 1000;
  expect(await send(request, email, ip)).not.toContain('e=soon');
  const second = await latestCode(email, since);
  const wrong2 = second === '000000' ? '111111' : '000000';
  const results: string[] = [];
  for (let i = 0; i < 4; i++) results.push(await verify(request, wrong2, ip));
  expect(results.at(-1)).toContain('e=locked');
  expect(await verify(request, second, ip), 'the right code once the address is locked').toContain('e=locked');
  expect(await send(request, email, ip), 'no new code for a locked address').toContain('e=locked');
  // No session was made.
  const trips = await request.get('/trips', { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(trips.status());
  expect(trips.headers().location).toContain('/sign-in');
});

test('another traveler replaying Server Actions and form posts with foreign ids changes nothing', async ({ page }) => {
  test.skip(!victim, 'needs the order from the B1 test');
  const v = victim!;
  const [before] = await q<{ version: number; apps: string }>(
    `SELECT a.answers_version AS version, (SELECT count(*) FROM applications WHERE order_id = $1) AS apps FROM applications a WHERE a.id = $2`,
    [v.orderId, v.applicationId],
  );
  await signIn(page, 'traveler1@example.test');

  // The victim's own save, replayed with the other traveler's session.
  const replay = await page.request.post(v.save.url, { headers: v.save.headers, data: v.save.body, maxRedirects: 0 });
  expect(await replay.text()).toContain('not_found');

  // Form posts with the victim's order id.
  for (const path of ['travelers/add', 'travelers/continue', 'documents/continue', 'pay']) {
    const res = await page.request.post(`/apply/${v.orderId}/${path}`, { form: { applicationId: v.applicationId }, headers: ORIGIN, maxRedirects: 0 });
    expect([303, 403]).toContain(res.status());
    expect(res.headers().location ?? '').not.toContain('stub-gateway');
  }
  const upload = await page.request.post(`/apply/${v.orderId}/documents/upload`, {
    headers: { ...ORIGIN, 'X-Requested-With': 'fetch' },
    multipart: { applicationId: v.applicationId, kind: 'photo', file: { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from('89504e470d0a1a0a', 'hex') } },
  });
  expect([401, 404, 422]).toContain(upload.status());

  const [after] = await q<{ version: number; apps: string; docs: string }>(
    `SELECT a.answers_version AS version, (SELECT count(*) FROM applications WHERE order_id = $1) AS apps,
            (SELECT count(*) FROM documents WHERE order_id = $1) AS docs
       FROM applications a WHERE a.id = $2`,
    [v.orderId, v.applicationId],
  );
  expect({ version: after!.version, apps: after!.apps }).toEqual({ version: before!.version, apps: before!.apps });
  expect(after!.docs).toBe('0');

  // The fix flow of a seeded order that belongs to someone else (traveler3, needs info).
  const [open] = await q<{ id: string; public_no: string }>(
    `SELECT r.id, o.public_no FROM info_requests r JOIN applications a ON a.id = r.application_id JOIN orders o ON o.id = a.order_id
       JOIN users u ON u.id = o.user_id WHERE u.email = 'traveler3@example.test' AND r.resolved_at IS NULL LIMIT 1`,
  );
  expect(open, 'the seed has an open info request for traveler3').toBeTruthy();
  await page.goto(`/trips/${open!.public_no}/fix/${open!.id}`);
  await expect(page.getByRole('heading', { level: 1, name: /We can.t open this application here/ })).toBeVisible();
  const sent = await page.request.post(`/trips/${open!.public_no}/fix/${open!.id}/send`, { headers: ORIGIN, maxRedirects: 0 });
  expect(sent.status()).toBe(303);
  const [still] = await q<{ resolved: string | null }>(`SELECT resolved_at::text AS resolved FROM info_requests WHERE id = $1`, [open!.id]);
  expect(still!.resolved).toBeNull();
});
