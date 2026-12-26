/**
 * The notification bell: open "needs attention" flags, read per staff member. Flags are written straight into the
 * scratch database (fake wording only) and closed again at the end, so the specs after this one see no extra tasks.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { axe, signIn, sql } from './helpers';

test.describe.configure({ mode: 'serial' });

const BY = 'system:e2e-notifications';
const bell = (page: Page) => page.getByTestId('notifications-button');
const badge = (page: Page) => page.getByTestId('notifications-badge');
const popup = (page: Page) => page.getByTestId('notifications');
const items = (page: Page) => popup(page).getByRole('listitem');
const mailboxFlags = (n: number) => sql(
  `INSERT INTO attention_flags (kind, basis, detail, raised_by, created_at)
   SELECT 'mailbox_unreadable', 'e2e-bell:' || gen_random_uuid(), 'The agency mailbox could not be read by the status watcher.', $2, now() - make_interval(days => $1 - i) FROM generate_series(1, $1) i`, [n, BY]);
const accessRows = async () => Number((await sql<{ n: string }>(`SELECT count(*) AS n FROM access_log`))[0]!.n);
/** Screenshots for a review, only when asked for (E2E_SHOTS_DIR). */
const shot = async (page: Page, name: string) => {
  const dir = process.env.E2E_SHOTS_DIR;
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  await page.locator('h1').waitFor();
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.querySelectorAll('nextjs-portal').forEach((x) => x.remove())); // the dev server's own badge
  await page.screenshot({ path: join(dir, `${name}.png`) });
};

let order: { public_no: string; order_id: string; application_id: string };

test.beforeAll(async () => {
  // What the earlier specs left open counts as read by everyone, so the counts here are this spec's own.
  await sql(`INSERT INTO attention_reads (attention_id, staff_id) SELECT f.id, s.id FROM attention_flags f CROSS JOIN staff s WHERE f.resolved_at IS NULL ON CONFLICT DO NOTHING`);
  [order] = await sql<typeof order>(
    `SELECT o.public_no, o.id AS order_id, a.id AS application_id FROM orders o JOIN applications a ON a.order_id = o.id
      WHERE o.paid_at IS NOT NULL AND NOT EXISTS (SELECT 1 FROM attention_flags f WHERE f.order_id = o.id AND f.resolved_at IS NULL) ORDER BY o.public_no, a.position LIMIT 1`) as [typeof order];
  await mailboxFlags(4);
  await sql(`INSERT INTO attention_flags (kind, order_id, application_id, detail, raised_by) VALUES ('run_stopped', $1, $2, 'Stopped at "Further information": a field is missing.', $3)`, [order.order_id, order.application_id, BY]);
});
test.afterAll(async () => { await sql(`UPDATE attention_flags SET resolved_at = now() WHERE raised_by = $1 AND resolved_at IS NULL`, [BY]); });

test('the bell counts what is unread; the queue page has no stack of warnings', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await expect(badge(page)).toHaveText('5');
  await expect(bell(page)).toHaveAccessibleName('Notifications, 5 unread');
  await expect(page.getByTestId('attention-panel')).toHaveCount(0);
  await expect(popup(page)).toHaveCount(0);
  const box = (await bell(page).boundingBox())!;
  expect(box.x + box.width).toBeGreaterThan(1380);
  expect(box.y).toBeLessThan(40);

  await bell(page).click();
  await expect(popup(page)).toBeFocused();
  await expect(items(page)).toHaveCount(5);
  // Newest first; the detail shows only where it says more than the text.
  await expect(items(page).first()).toContainText('Filing run stopped');
  await expect(items(page).first()).toContainText('a field is missing');
  await expect(items(page).nth(1)).toContainText('Mailbox cannot be read');
  await expect(items(page).nth(1)).not.toContainText('status watcher');
  await axe(page, 'queue with the notifications open');

  // Escape closes and gives the focus back; so does the button; a click elsewhere closes.
  await page.keyboard.press('Escape');
  await expect(popup(page)).toHaveCount(0);
  await expect(bell(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(popup(page)).toBeVisible();
  await page.locator('h1').click();
  await expect(popup(page)).toHaveCount(0);

  // On a phone-sized window the pop-up stays inside the window and scrolls.
  await page.setViewportSize({ width: 375, height: 600 });
  await bell(page).click();
  const p = (await popup(page).boundingBox())!;
  expect(p.x).toBeGreaterThanOrEqual(0);
  expect(p.x + p.width).toBeLessThanOrEqual(375);
  expect(p.y + p.height).toBeLessThanOrEqual(600);
  await shot(page, 'narrow');
});

test('reading one takes it off this person\'s bell for good, by keyboard too, and a slow refresh does not bring it back', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await bell(page).click();
  await expect(items(page)).toHaveCount(5);
  const second = items(page).nth(1);
  const id = (await second.getAttribute('data-notification'))!;
  const nextId = (await items(page).nth(2).getAttribute('data-notification'))!;

  // A refresh asked for before the item is read and answered long after it.
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  await page.route('**/api/notifications', async (route) => { const r = await route.fetch(); await held; await route.fulfill({ response: r }); });
  const slow = page.waitForResponse('**/api/notifications');
  const askedFor = page.waitForRequest('**/api/notifications');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await askedFor;
  await page.waitForTimeout(1500); // the held answer has been read from the server by now, with all five in it

  await second.getByRole('button').focus();
  await page.keyboard.press('Enter');
  await expect(items(page)).toHaveCount(4);
  await expect(badge(page)).toHaveText('4');
  await expect(popup(page).locator(`[data-notification="${nextId}"]`).getByRole('button')).toBeFocused();
  await expect(page.getByTestId('live-region')).toHaveText('Marked as read. 4 unread.');
  release();
  expect(((await (await slow).json()) as { total: number }).total).toBe(5);
  await page.waitForTimeout(500);
  await expect(items(page)).toHaveCount(4);
  await expect(badge(page)).toHaveText('4');
  await page.unroute('**/api/notifications');

  await page.reload();
  await expect(badge(page)).toHaveText('4');
  await bell(page).click();
  await expect(popup(page).locator(`[data-notification="${id}"]`)).toHaveCount(0);
  await expect(items(page)).toHaveCount(4);
});

test('a mark that fails puts the item back and says so; a failed refresh leaves the page alone', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await bell(page).click();
  await expect(items(page)).toHaveCount(4);
  await page.route('**/*', (route) => (route.request().method() === 'POST' || route.request().url().endsWith('/api/notifications') ? route.abort() : route.continue()));
  await items(page).nth(1).getByRole('button').click();
  await expect(page.getByTestId('notifications-error')).toBeVisible();
  await expect(items(page)).toHaveCount(4);
  await expect(badge(page)).toHaveText('4');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(500);
  await expect(items(page)).toHaveCount(4);
  await page.unroute('**/*');
});

test('following the request link reads the item; the request keeps its open flag; reading writes no access rows', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  await bell(page).click();
  await items(page).first().getByRole('link', { name: `Request ${order.public_no}` }).click();
  await expect(page).toHaveURL(new RegExp(`/orders/${order.public_no}/${order.application_id}`));
  await expect(popup(page)).toHaveCount(0);
  await expect(badge(page)).toHaveText('3');
  // Not resolved: the panel and its form are still on the request.
  await expect(page.getByTestId('attention-panel')).toContainText('Filing run stopped');
  await expect(page.getByTestId('resolve-attention')).toBeVisible();
  await expect.poll(async () => (await sql(`SELECT 1 FROM attention_reads r JOIN attention_flags f ON f.id = r.attention_id WHERE f.order_id = $1 AND f.resolved_at IS NULL`, [order.order_id])).length).toBe(1);

  // On a request page neither a refresh of the bell nor a mark renders the page again.
  await page.waitForLoadState('networkidle');
  const before = await accessRows();
  await bell(page).click();
  await items(page).first().getByRole('button').click();
  await expect(page.getByTestId('live-region')).toHaveText('Marked as read. 2 unread.');
  await page.waitForTimeout(1000);
  expect(await accessRows()).toBe(before);
});

test('mark all reads what is listed and nothing newer; then the list is empty', async ({ page }) => {
  await signIn(page, 'agent@staff.test');
  const refreshed = page.waitForResponse('**/api/notifications');
  await bell(page).click();
  await refreshed; // the refresh on opening has read the database
  await expect(items(page)).toHaveCount(2);
  await mailboxFlags(1); // arrives while the pop-up is open, not listed yet
  await page.getByTestId('notifications-read-all').click();
  await expect(page.getByTestId('live-region')).toHaveText(/^2 notifications marked as read/);
  await expect(popup(page)).toBeFocused();
  await expect(page.getByTestId('notifications-empty')).toHaveText('No unread notifications');
  await expect(bell(page)).toHaveAccessibleName('Notifications, none unread');
  await axe(page, 'empty notifications');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(badge(page)).toHaveText('1');
  await expect(items(page)).toHaveCount(1);

  // More than fit: the bell says so, and marking the listed ones brings the rest.
  await mailboxFlags(109);
  await page.reload();
  await expect(badge(page)).toHaveText('99+');
  await expect(bell(page)).toHaveAccessibleName('Notifications, 110 unread');
  await bell(page).click();
  await expect(page.getByTestId('notifications-more')).toHaveText('Showing the newest 50 of 110.');
  await page.getByTestId('notifications-read-all').click();
  await expect(page.getByTestId('notifications-more')).toHaveText('Showing the newest 50 of 60.');
  await page.getByTestId('notifications-read-all').click();
  await expect(items(page)).toHaveCount(10);
  await page.getByTestId('notifications-read-all').click();
  await expect(page.getByTestId('notifications-empty')).toHaveText('No unread notifications');
});

test('another staff member still sees them; without a session the route answers 401', async ({ page, playwright, baseURL }) => {
  await sql(`UPDATE attention_flags SET resolved_at = now() WHERE id IN (SELECT id FROM attention_flags WHERE raised_by = $1 AND order_id IS NULL ORDER BY seq DESC LIMIT 110)`, [BY]);
  await signIn(page, 'admin@staff.test');
  await expect(badge(page)).toHaveText('5');
  const signedIn = await page.request.get('/api/notifications');
  expect([signedIn.status(), signedIn.headers()['cache-control']]).toEqual([200, expect.stringContaining('no-store')]);
  const anon = await playwright.request.newContext({ baseURL });
  const r = await anon.get('/api/notifications', { maxRedirects: 0 });
  expect([r.status(), r.headers()['cache-control']]).toEqual([401, expect.stringContaining('no-store')]);
  await anon.dispose();
});

test('screenshots for a review', async ({ browser }) => {
  test.skip(!process.env.E2E_SHOTS_DIR, 'only when E2E_SHOTS_DIR is set');
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await signIn(page, 'admin@staff.test');
  await expect(badge(page)).toHaveText('5');
  await shot(page, '1-closed');
  await bell(page).click();
  await expect(items(page)).toHaveCount(5);
  await shot(page, '2-open');
  await page.getByTestId('notifications-read-all').click();
  await expect(page.getByTestId('notifications-empty')).toBeVisible();
  await shot(page, '3-empty');
  await context.close();
});
