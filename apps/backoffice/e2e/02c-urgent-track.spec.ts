/**
 * The government's urgent track in the back office (pricing squad, Tal: urgent = filed on the government's
 * urgent/express track). The seed's last order is a Morocco order on the urgent track (Express): the queue
 * shows an "Urgent track" badge, the application and the filing say so, and the assist sheet and the payment
 * step use the Express product and its government fee. The price preview switches to the Express fee. Next to
 * the badge: the government's stated time for Express (24 working hours, Morocco's conditions of use), worded
 * as the government's statement (Tal 2026-12-01).
 */
import { expect, test } from '@playwright/test';
import { axe, dropPortalEmail, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });

async function urgentOrder() {
  const [o] = await sql<{ public_no: string; id: string }>(`SELECT public_no, id FROM orders WHERE product_code = 'evisa-express' AND paid_at IS NOT NULL ORDER BY created_at DESC LIMIT 1`);
  expect(o, 'the seed has a paid Morocco order on the urgent track').toBeTruthy();
  return o!;
}

test('queue: the urgent order carries an "Urgent track" badge; standard orders do not', async ({ page }) => {
  const o = await urgentOrder();
  await signIn(page, 'agent@staff.test');
  await page.goto('/applications?country=MA');
  const group = page.locator(`tbody[data-order="${o.public_no}"]`);
  await expect(group.getByTestId('urgent-track-badge')).toHaveText('Urgent track');
  await expect(group.getByTestId('urgent-track-stated')).toHaveText('Government states about 24 working hours');
  // Our own deadline is the country's filing promise on both tracks; urgent orders sort first among open orders.
  const firstOpen = page.locator('tbody[data-order]').first();
  await expect(firstOpen).toHaveAttribute('data-order', o.public_no);
  const others = page.locator(`tbody[data-order]:not([data-order="${o.public_no}"])`);
  await expect(others.getByTestId('urgent-track-badge')).toHaveCount(0);
  await axe(page, 'queue with an urgent-track order');
});

test('application and filing: badge, urgent notice, the assist sheet and the payment step use Express', async ({ page }) => {
  const o = await urgentOrder();
  await signIn(page, 'agent@staff.test');
  await page.goto(`/orders/${o.public_no}`);
  await page.waitForURL(new RegExp(`/orders/${o.public_no}/[0-9a-f-]{36}`));
  await expect(page.locator('.dv-app__header').getByTestId('urgent-track-badge')).toBeVisible();
  await expect(page.locator('.dv-app__header').getByTestId('urgent-track-stated')).toHaveText('Government states about 24 working hours');
  await expect(page.locator('.dv-app__header')).toContainText('urgent track (Express)');
  await page.goto(`${new URL(page.url()).pathname}?tab=submission`);
  await expect(page.getByTestId('urgent-track-notice')).toContainText("File this on the government's urgent track: eVisa · single entry, urgent track (Express)");
  await expect(page.getByTestId('assist-panel')).toBeVisible();
  await expect(page.getByTestId('assist-panel')).toContainText('Official form · eVisa · single entry, urgent track (Express)');
  await expect(page.getByTestId('assist-urgent-track')).toContainText('urgent (express) processing');
  await axe(page, 'submission tab on the urgent track');
  // Tal 2026-12-03: terms, travel conditions, review and validation come from the traveler's consent, so the only
  // tick before the payment is the CAPTCHA. The emailed link and code are read from the agency mailbox.
  await expect(page.locator('[data-testid^="tick-"]')).toHaveCount(1);
  await expect(page.getByTestId('tick-captcha')).toBeVisible();
  await expect(page.locator('[data-step="acceptTerms"]')).toContainText("Covered by the traveler's consent");
  await page.getByTestId('tick-captcha').click();
  await expect(page.getByTestId('tick-captcha')).toHaveCount(0);
  await expect(page.getByTestId('mailbox-wait-openEmailLink')).toContainText("Waiting for the portal's email");
  await expect(page.locator('[data-testid^="tick-"]')).toHaveCount(0);
  await dropPortalEmail({ link: 'https://www.acces-maroc.ma/evisa/verify?token=fake-e2e-token' });
  await page.getByTestId('mailbox-recheck').click();
  await expect(page.getByTestId('mailbox-link-openEmailLink')).toHaveAttribute('href', 'https://www.acces-maroc.ma/evisa/verify?token=fake-e2e-token');
  await expect(page.getByTestId('mailbox-wait-oneTimeCode')).toBeVisible();
  await dropPortalEmail({ code: '604213' });
  await page.reload();
  await expect(page.getByTestId('mailbox-code-oneTimeCode')).toHaveText('604213');
  await axe(page, 'submission tab with mailbox link and code');
  await expect(page.getByTestId('payment-form')).toBeVisible();
  await expect(page.getByText(/Urgent track fee: .*1,100\.00/)).toBeVisible();
  await expect(page.getByTestId('payment-form').locator('input[name="amount"]:not([type="hidden"])')).toHaveValue('1100.00');
});

test('price preview: urgent switches Morocco to the Express government fee', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await page.goto('/pricing/MA?preview=1&n=1&urgent=1');
  await expect(page.getByTestId('preview-table')).toBeVisible();
  await expect(page.getByTestId('preview-product')).toContainText('urgent track (Express)');
  await expect(page.getByTestId('preview-gov-1')).toContainText('Government fee, urgent track');
  await expect(page.getByTestId('preview-gov-1')).toContainText(/1,100\.00/);
  await page.goto('/pricing/MA?preview=1&n=1');
  await expect(page.getByTestId('preview-gov-1')).not.toContainText('urgent track');
  await expect(page.getByTestId('preview-gov-1')).toContainText(/770\.00/);
});
