import { expect, test } from '@playwright/test';
import { acceptInvite, axe, signIn } from './helpers';

test.describe.configure({ mode: 'serial' });

test('invited staff set a password, enrol an authenticator and reach the queue', async ({ page }) => {
  await acceptInvite(page, 'admin', 'admin@staff.test');
  await expect(page.locator('h1')).toBeVisible();
  await page.context().clearCookies();
  await acceptInvite(page, 'agent', 'agent@staff.test');
});

test('sign-in needs the password and a current authenticator code', async ({ page }) => {
  await page.goto('/applications');
  await expect(page).toHaveURL(/\/sign-in/);
  await axe(page, 'sign-in');
  await page.locator('input[name="email"]').fill('agent@staff.test');
  await page.locator('input[name="password"]').fill('wrong password (fake)');
  await page.locator('input[name="password"]').press('Enter');
  await expect(page.getByTestId('form-error')).toBeVisible();
  await signIn(page, 'agent@staff.test');
  await axe(page, 'queue');
});
