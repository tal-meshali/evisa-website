/**
 * Automatic filing (Tal 2026-12-03): the submission panel starts a browser run on the ready Morocco filing,
 * here against the local Morocco mock (BO_BROWSER_FILING=mock, headless, started by e2e/run.ts). The run fills
 * the eligibility check and the agency mailbox, then waits for a person to solve the CAPTCHA, which the panel
 * shows. The person-only steps are covered end to end by the portal-runner package's tests; here the run is
 * stopped at the CAPTCHA, which leaves the filing exactly as it was (02c then goes on with the same order).
 */
import { expect, test } from '@playwright/test';
import { axe, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });
test.skip(!process.env.E2E_MA_MOCK_URL, 'the Morocco mock is not available');

test('the panel starts automatic filing, shows the CAPTCHA hand-off, and can stop the run', async ({ page }) => {
  const [o] = await sql<{ public_no: string }>(`SELECT public_no FROM orders WHERE product_code = 'evisa-express' AND paid_at IS NOT NULL ORDER BY created_at DESC LIMIT 1`);
  expect(o, 'the seed has a ready Morocco order').toBeTruthy();
  await signIn(page, 'agent@staff.test');
  await page.goto(`/orders/${o!.public_no}`);
  await page.waitForURL(new RegExp(`/orders/${o!.public_no}/[0-9a-f-]{36}`));
  await page.goto(`${new URL(page.url()).pathname}?tab=submission`);
  const card = page.getByTestId('browser-filing');
  await expect(card).toContainText('Automatic filing');
  await expect(card).toContainText('Local mock portal');
  await card.getByTestId('browser-start').click();
  // The run goes on in the background; the panel shows where it is.
  await expect(async () => {
    await page.reload();
    await expect(page.getByTestId('browser-waiting')).toContainText('security code', { timeout: 2_000 });
  }).toPass({ timeout: 90_000, intervals: [1_000, 2_000] });
  await expect(page.getByTestId('browser-status')).toHaveAttribute('data-status', 'running');
  await expect(page.getByTestId('browser-status')).toContainText('Running: captcha');
  await axe(page, 'submission tab with an automatic filing run');
  await page.getByTestId('browser-cancel').click();
  await expect(async () => {
    await page.reload();
    await expect(page.getByTestId('browser-status')).toHaveAttribute('data-status', 'stopped', { timeout: 2_000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByTestId('browser-status')).toHaveAttribute('data-reason', 'closed');
  // Nothing was recorded: the CAPTCHA is still the person's tick, and a new run can start.
  await expect(page.getByTestId('tick-captcha')).toBeVisible();
  await expect(page.getByTestId('browser-start')).toBeVisible();
});
