/**
 * Requests a signed-in staff member can send by hand from devtools (review B1, S1, S3, S7, S9 and the
 * "agent calls an admin action" gap). Runs after 02-flows on the same seeded, fake-data database.
 */
import { expect, test, type Browser, type Page } from '@playwright/test';
import { freshCode, keys, PASSWORD, postAction, signIn, sql, totp } from './helpers';

test.describe.configure({ mode: 'serial' });

const accessRows = async (orderNo: string) =>
  Number((await sql<{ n: number }>('SELECT count(*)::int AS n FROM access_log l JOIN orders o ON o.id = l.order_id WHERE o.public_no = $1', [orderNo]))[0]!.n);
const userIdOf = async (email: string) => (await sql<{ id: string }>('SELECT "id" FROM bo_auth."user" WHERE "email" = $1', [email]))[0]!.id;
const sessionsOf = async (email: string) => sql<{ id: string; expiresAt: Date }>('SELECT s."id", s."expiresAt" FROM bo_auth."session" s JOIN bo_auth."user" u ON u."id" = s."userId" WHERE u."email" = $1 ORDER BY s."createdAt" DESC', [email]);

test('unpaid orders: 404 for pages, refusal for actions, no access-log row (review S3)', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  const [unpaid] = await sql<{ order_no: string; app: string; doc: string }>(
    `SELECT o.public_no AS order_no, a.id AS app, d.id AS doc FROM orders o JOIN applications a ON a.order_id = o.id JOIN documents d ON d.application_id = a.id
      WHERE o.paid_at IS NULL ORDER BY o.public_no, a.position LIMIT 1`);
  expect(unpaid).toBeTruthy();
  const before = await accessRows(unpaid!.order_no);

  for (const path of [`/orders/${unpaid!.order_no}`, `/orders/${unpaid!.order_no}/${unpaid!.app}`, `/orders/${unpaid!.order_no}/${unpaid!.app}?tab=submission`]) {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveText('This page does not exist');
    expect(await page.content()).not.toMatch(/ZZ\d{7}/);
  }
  // An application of an unpaid order behind a paid order's number is refused too.
  const [paid] = await sql<{ order_no: string; app: string }>("SELECT o.public_no AS order_no, a.id AS app FROM orders o JOIN applications a ON a.order_id = o.id WHERE o.public_no = 'DV-20002' LIMIT 1");
  await page.goto(`/orders/${paid!.order_no}/${unpaid!.app}`);
  await expect(page.locator('h1')).toHaveText('This page does not exist');

  // Actions, sent directly: a document link and a run of the checks.
  await page.goto(`/orders/${paid!.order_no}/${paid!.app}`);
  const open = await postAction(page, `/orders/${paid!.order_no}/${paid!.app}`, 'openDocumentAction', { documentId: unpaid!.doc });
  expect(open.body).toContain('The document could not be opened.');
  expect(open.body).not.toContain('/files?');
  const checks = await postAction(page, `/orders/${paid!.order_no}/${paid!.app}`, 'runChecksAction', { orderNo: unpaid!.order_no, applicationId: unpaid!.app });
  expect(checks.redirect).toBeNull();
  expect(checks.body).toContain('This page does not exist');
  expect(await accessRows(unpaid!.order_no)).toBe(before);
});

test('an agent calling admin actions directly is refused (review: test gap)', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  const [app] = await sql<{ app: string; check_id: string | null }>(
    `SELECT a.id AS app FROM orders o JOIN applications a ON a.order_id = o.id WHERE o.public_no = 'DV-20002' ORDER BY a.position LIMIT 1`);
  const detail = `/orders/DV-20002/${app!.app}`;
  await page.goto(detail);
  const refundsBefore = Number((await sql<{ n: number }>('SELECT count(*)::int AS n FROM refunds'))[0]!.n);
  const statesBefore = await sql('SELECT country_code, state FROM country_state ORDER BY country_code');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date());

  const refund = await postAction(page, detail, 'refundAction', {
    orderNo: 'DV-20002', travelerRef: app!.app, line: 'service', amount: '1.00', reason: 'ourError', gatewayRef: 'GW-E2E-AGENT', refundedOn: today, confirmed: 'yes',
  });
  const sw = await postAction(page, '/countries', 'switchCountryAction', { countryCode: 'LK', state: 'draft' });
  const override = await postAction(page, detail, 'overrideAction', { orderNo: 'DV-20002', applicationId: app!.app, checkResultId: app!.app, reason: 'Agent tries an override by hand (end-to-end test).' });
  const report = await postAction(page, '/countries', 'resolveReportAction', { formReportId: app!.app, countryCode: 'LK' });
  for (const r of [refund, sw, override, report]) {
    expect(r.redirect).toBeNull();
    expect(r.body).toContain('Only an admin can open this');
  }
  expect(Number((await sql<{ n: number }>('SELECT count(*)::int AS n FROM refunds'))[0]!.n)).toBe(refundsBefore);
  expect(await sql('SELECT country_code, state FROM country_state ORDER BY country_code')).toEqual(statesBefore);
});

async function passwordStep(page: Page, email: string) {
  await page.goto('/sign-in');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('input[name="password"]').press('Enter');
  await page.waitForURL(/\/sign-in\/code/);
}

test('a sign-in code works once (review S1)', async ({ browser }: { browser: Browser }) => {
  const a = await (await browser.newContext()).newPage();
  const b = await (await browser.newContext()).newPage();
  await passwordStep(a, 'agent@staff.test');
  await passwordStep(b, 'agent@staff.test');
  const code = await freshCode(keys['agent@staff.test']!);
  await a.locator('input[name="code"]').fill(code);
  await a.locator('input[name="code"]').press('Enter');
  await a.waitForURL(/\/applications/);
  await b.locator('input[name="code"]').fill(code);
  await b.locator('input[name="code"]').press('Enter');
  await expect(b.getByTestId('form-error')).toBeVisible();
  expect(b.url()).toMatch(/\/sign-in\/code/);
  await a.context().close();
  await b.context().close();
});

test('the idle window is kept on the server; page loads do not extend it (review S7)', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  // The idle guard's own keep-alive (a server action from the browser) is held back so only this test acts.
  await page.route('**/*', (r) => (r.request().method() === 'POST' && r.request().headers()['next-action'] ? r.abort() : r.continue()));
  const [s] = await sessionsOf('agent@staff.test');
  // Ten minutes left: two page loads leave it alone, an action (the keep-alive) moves it to thirty.
  await sql(`UPDATE bo_auth."session" SET "expiresAt" = now() + interval '10 minutes' WHERE "id" = $1`, [s!.id]);
  const at = async () => new Date((await sql<{ e: Date }>('SELECT "expiresAt" AS e FROM bo_auth."session" WHERE "id" = $1', [s!.id]))[0]!.e).getTime();
  const t0 = await at();
  await page.goto('/applications');
  await page.goto('/countries');
  expect(await at()).toBe(t0);
  await page.unroute('**/*');
  await postAction(page, '/applications', 'keepAliveAction', {});
  expect((await at()) - Date.now()).toBeGreaterThan(29 * 60_000);
  // Thirty minutes without an action: the next request goes to sign-in, whatever the browser does.
  await sql(`UPDATE bo_auth."session" SET "expiresAt" = now() - interval '1 second' WHERE "id" = $1`, [s!.id]);
  await page.goto('/applications');
  await expect(page).toHaveURL(/\/sign-in/);
});

test('admin: new recovery codes need a fresh code; step-up codes are used once and limited (review S9, S1, B1)', async ({ page }) => {
  const email = 'admin@staff.test';
  const key = keys[email]!;
  await signIn(page, email);

  // S9: the count is shown; the form needs an authenticator code as well as the password.
  await page.goto('/account');
  await expect(page.getByTestId('codes-left')).toHaveText('10 recovery codes left');
  const form = page.getByTestId('new-codes-form');
  await form.locator('input[name="code"]').fill('000000');
  await form.locator('input[name="password"]').fill(PASSWORD);
  await form.locator('button[type="submit"]').click();
  await expect(page.getByTestId('error-code')).toBeVisible();
  await form.locator('input[name="code"]').fill(await freshCode(key));
  await form.locator('input[name="password"]').fill(PASSWORD);
  await form.locator('button[type="submit"]').click();
  await expect(page.getByTestId('new-codes')).toBeVisible();
  await expect(page.getByTestId('new-codes').locator('li')).toHaveCount(10);

  // S1: a step-up code is accepted once.
  const makeOld = async () => sql(`UPDATE bo_auth."session" SET "mfaVerifiedAt" = now() - interval '20 minutes' WHERE "userId" = $1`, [await userIdOf(email)]);
  await makeOld();
  const code = await freshCode(key);
  const first = await postAction(page, '/account', 'stepUpAction', { code });
  expect(first.body).toContain('Confirmed. Try the action again.');
  await makeOld();
  const again = await postAction(page, '/account', 'stepUpAction', { code });
  expect(again.body).toContain('That code is not right');

  // B1: five failed step-up codes (the reused one above is the first) end every session of the person.
  const wrong = totp(key) === '000000' ? '111111' : '000000';
  const answers = [];
  for (let i = 0; i < 4; i++) answers.push(await postAction(page, '/account', 'stepUpAction', { code: wrong }));
  for (const r of answers.slice(0, 3)) expect(r.body).toContain('That code is not right');
  expect(answers[3]!.redirect).toMatch(/\/sign-in\?locked=1/);
  expect(await sessionsOf(email)).toHaveLength(0);
  await page.goto('/applications');
  await expect(page).toHaveURL(/\/sign-in/);

  // Signing in again is possible (password and sign-in code have their own limits); step-up stays paused.
  await signIn(page, email);
  await makeOld();
  const paused = await postAction(page, '/account', 'stepUpAction', { code: await freshCode(key) });
  expect(paused.redirect).toMatch(/\/sign-in\?locked=1/);
});
