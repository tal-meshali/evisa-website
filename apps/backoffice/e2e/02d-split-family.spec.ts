/**
 * A Morocco family larger than the portal takes in one request (12 travelers, 10 per request) is filed in two
 * parts. The seed's order is paid and not ready yet, so no automatic run starts on it. Fake data only.
 */
import { expect, test } from '@playwright/test';
import { axe, signIn, sql } from './helpers';

test('a family of 12: two filings, each with its own applicant, one switch between them', async ({ page }) => {
  const rows = await sql<{ public_no: string; application_id: string; position: number; filing: number }>(
    `SELECT o.public_no, a.id AS application_id, a.position, f.position AS filing FROM orders o JOIN applications a ON a.order_id = o.id JOIN filings f ON f.id = a.filing_id
      WHERE o.id = (SELECT order_id FROM applications GROUP BY order_id HAVING count(*) = 12) ORDER BY a.position`);
  expect(rows.map((r) => r.filing)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1]);
  await signIn(page, 'agent@staff.test');
  const at = (i: number) => `/orders/${rows[i]!.public_no}/${rows[i]!.application_id}`;

  await page.goto(at(11));
  await expect(page.getByText(`Order ${rows[0]!.public_no} is filed in 2 parts. This is part 2.`)).toBeVisible();

  await page.goto(`${at(11)}?tab=submission`);
  const parts = page.getByRole('navigation', { name: 'Filings on this order' }).getByRole('link');
  await expect(parts).toHaveCount(2);
  await expect(parts.nth(0)).toContainText('and 9 more');
  await expect(parts.nth(1)).toContainText('and 1 more');
  await expect(parts.nth(1)).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText(/One file for the family: .* \(applicant\) and 1 family member\(s\)/)).toBeVisible();
  await axe(page, 'submission tab of a split family');
  await parts.nth(0).click();
  await expect(page).toHaveURL(new RegExp(`${rows[0]!.application_id}.*tab=submission`));
  await expect(page.getByText(/One file for the family: .* \(applicant\) and 9 family member\(s\)/)).toBeVisible();
});
