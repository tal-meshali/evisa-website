/** "Use another traveler's …" on the Travelers step: the number and the whole home address, saved as if typed. */
import { expect, test } from '@playwright/test';
import { browserStorage, countries, expectAccessible, fieldId, fillField, inDays, latestCode, recordUrls, valueFor } from './helpers';

test('a second traveler takes the number and the home address of the first', async ({ page }) => {
  const country = countries().MA!;
  const email = `e2e-reuse-${Date.now()}@example.test`;
  const dates = { arrival: inDays(30), exit: inDays(38) };
  const urls = recordUrls(page);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/apply/new?country=MA');
  await expect(page.getByText('You answer this page once, for every traveler on the order.')).toBeVisible();
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  const since = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, since));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);

  const scopeNow = async () => (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!.slice(2, 2 + 36);
  const field = (key: string) => country.fields.find((f) => f.key === key)!;
  const first = await scopeNow();
  await expect(page.locator('[data-reuse]')).toHaveCount(0); // nobody else yet
  const filled = ['givenNames', 'surname', 'mobile', 'home.line1', 'home.city', 'home.state', 'home.country', 'homeAddress'];
  for (const key of filled) await fillField(page, first, field(key), valueFor(field(key), dates, country.dateKeys));
  await expect(page.getByText(/Saved at/).first()).toBeVisible();

  await page.getByRole('button', { name: 'Add a traveler' }).click();
  await page.waitForURL((u) => !!u.searchParams.get('t') && u.searchParams.get('t') !== first);
  const second = await scopeNow();
  const id = (key: string) => `#${fieldId(second, key)}`;
  // Something of their own that the other traveler left empty: it is cleared with the rest of the address.
  await fillField(page, second, field('home.line2'), 'Apt 9');
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await expectAccessible(page, 'travelers with the reuse boxes');

  const number = page.getByLabel("Use another traveler's number");
  await number.focus(); // selectOption alone does not move the focus, a person's does
  await number.selectOption({ label: 'NOA TESTER: +972501234567' });
  await expect(page.locator(id('mobile'))).toHaveValue('+972501234567');
  await expect(number).toBeFocused();
  await expect(page.locator('[data-reuse="mobile"] [role="status"]')).toHaveText('Filled in below. You can still change it.');
  await page.getByLabel("Use another traveler's home address").focus();
  await page.getByLabel("Use another traveler's home address").selectOption({ index: 1 });
  await expect(number).toHaveCount(0); // used up, and the focus moved on
  await expect(page.locator(id('home.line1'))).toHaveValue('1 Test Street');
  await expect(page.locator(id('home.line2'))).toHaveValue('');
  await expect(page.locator(id('home.country'))).toHaveValue('ISR');
  await expectAccessible(page, 'travelers after reuse');

  // Saved on the server like typed answers, and still editable.
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.locator(id('mobile'))).toHaveValue('+972501234567');
  await expect(page.locator(id('homeAddress'))).toHaveValue('1 Test Street, Testville, Israel');
  await expect(page.locator(id('home.line2'))).toHaveValue('');
  await expect(page.locator('[data-reuse]')).toHaveCount(0);
  await fillField(page, second, field('mobile'), '+972507654321');
  await expect(page.getByLabel("Use another traveler's number")).toBeVisible();

  for (const text of [urls.join('\n'), await browserStorage(page)]) expect(text).not.toMatch(/972501234567|Test(%20|\+| )Street/);
});
