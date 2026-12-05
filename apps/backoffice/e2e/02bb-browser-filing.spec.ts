/**
 * Automatic filing (Tal 2026-12-05): "when a user submits a request, it should already start the process of
 * creating the request ... after the CAPTCHA the next screen the worker should meet is the payment".
 *
 * The seed's last order (SEED_AUTO_FILING_ORDER, e2e only) is a Morocco family of two, paid with passing checks:
 * the system marks both travelers ready, and the back office starts a browser run on its own against the local
 * Morocco mock (headless here). Nobody presses Start. The run fills the eligibility check and the agency mailbox
 * and waits on the CAPTCHA; the queue says so. The worker takes the CAPTCHA, solves it in the filing browser
 * (this test plays the person through the mock browser's debugging port, mock only), and the run fills every
 * page, submits, and stops on the portal's payment page, where the worker pays. Nothing reaches a real portal.
 */
import { chromium, expect, test, type Page } from '@playwright/test';
import { axe, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });
test.skip(!process.env.E2E_MA_MOCK_URL, 'the Morocco mock is not available');

const mock = () => process.env.E2E_MA_MOCK_URL!;

async function autoOrder() {
  const [o] = await sql<{ public_no: string; id: string }>(
    `SELECT public_no, id FROM orders WHERE country_code = 'MA' AND product_code <> 'evisa-express' AND paid_at IS NOT NULL ORDER BY created_at DESC LIMIT 1`);
  expect(o, 'the seed has the automatic-filing order').toBeTruthy();
  return o!;
}

/** The filing browser's page on the mock (loopback only), through the run's debugging port. */
async function filingBrowserPage(port: number): Promise<Page> {
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
  const page = browser.contexts().flatMap((c) => c.pages()).find((p) => p.url().startsWith(mock()));
  expect(page, 'the filing browser is on the mock portal').toBeTruthy();
  return page!;
}

test('paid → ready by the system → the run starts on its own → CAPTCHA → the payment page', async ({ page }) => {
  test.setTimeout(240_000);
  const o = await autoOrder();
  // Ready without any staff "mark ready": the payment's checks passed.
  const apps = await sql<{ status: string }>('SELECT status FROM applications WHERE order_id = $1', [o.id]);
  expect(apps.map((a) => a.status)).toEqual(['ready_to_submit', 'ready_to_submit']);
  const ready = await sql<{ actor_id: string }>(`SELECT actor_id FROM activity_log WHERE order_id = $1 AND action = 'status.markReady'`, [o.id]);
  expect(ready.map((r) => r.actor_id)).toEqual(['auto-ready', 'auto-ready']);

  // The queue shows the run waiting on the CAPTCHA (the back office started it on its own).
  await signIn(page, 'agent@staff.test');
  const row = page.locator(`[data-testid="browser-waiting-row"][data-order="${o.public_no}"]`);
  await expect(async () => {
    await page.goto('/applications');
    await expect(row).toHaveAttribute('data-kind', 'captcha', { timeout: 2_000 });
  }).toPass({ timeout: 120_000, intervals: [2_000, 3_000] });
  const started = await sql<{ actor_id: string }>(`SELECT actor_id FROM activity_log WHERE order_id = $1 AND action = 'filing.auto_run_started'`, [o.id]);
  expect(started.map((r) => r.actor_id)).toEqual(['browser-filing']);
  await axe(page, 'queue with a filing browser waiting');

  await row.getByTestId('browser-waiting-open').click();
  await expect(page.getByTestId('browser-status')).toHaveAttribute('data-status', 'running');
  await expect(page.getByTestId('browser-status')).toContainText('Started on its own');
  await expect(page.getByTestId('browser-waiting')).toContainText('security code');
  await expect(page.getByTestId('browser-start')).toHaveCount(0);

  // The worker takes the CAPTCHA, then solves it in the filing browser.
  await page.getByTestId('browser-claim').click();
  await expect(page.getByTestId('browser-status')).toHaveAttribute('data-claimed', 'me');
  await expect(page.getByTestId('browser-claimed')).toContainText('You took this CAPTCHA');
  await axe(page, 'submission tab, CAPTCHA taken');
  const port = Number(await page.getByTestId('browser-status').getAttribute('data-debug-port'));
  const filing = await filingBrowserPage(port);
  const id = (await filing.evaluate('S.captchaId')) as string;
  const { answer } = (await (await fetch(new URL(`/_mock/captcha/${id}`, mock()))).json()) as { answer: string };
  await filing.fill('#captcha', answer);
  await filing.click('#btn-email');

  // The next screen in the filing browser is the portal's payment page: every page in between was filled.
  await expect(filing.locator('#cardNumber')).toBeVisible({ timeout: 120_000 });
  await expect(async () => {
    await page.reload();
    await expect(page.getByTestId('browser-waiting')).toContainText(/pay/i, { timeout: 2_000 });
  }).toPass({ timeout: 60_000, intervals: [1_000, 2_000] });
  await expect(page.getByTestId('browser-status')).toContainText(/Portal reference: \S+/);
  // Recorded as it happened: the CAPTCHA as this worker, the emailed link by the system, the portal's reference.
  const steps = await sql<{ step_key: string; done_by_kind: string | null }>(
    `SELECT s.step_key, s.done_by_kind FROM filing_steps s JOIN filings f ON f.id = s.filing_id WHERE f.order_id = $1 AND s.step_key IN ('captcha', 'openEmailLink')`, [o.id]);
  expect(Object.fromEntries(steps.map((s) => [s.step_key, s.done_by_kind]))).toEqual({ captcha: 'staff', openEmailLink: 'system' });
  const [f] = await sql<{ gov_reference: string | null }>('SELECT gov_reference FROM filings WHERE order_id = $1', [o.id]);
  expect(f!.gov_reference).toBeTruthy();
  await page.goto('/applications');
  await expect(row).toHaveAttribute('data-kind', 'payment');
});
