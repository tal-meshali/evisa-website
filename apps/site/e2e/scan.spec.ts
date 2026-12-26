/**
 * Passport scan prefill (DESIGN 4.9) on the Travelers step: a photo is read in the browser, the traveler checks
 * what was read, the fields are filled and saved, and the photo is kept as the passport page.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { DATE_OF_BIRTH, PASSPORT_NUMBER, consentIfAsked, countries, expectAccessible, fieldId, fillField, greyPng, inDays, latestCode, recordUrls, valueFor } from './helpers';

/** E2E_SHOTS=<dir>: also save screenshots of the scan states (for a walkthrough). */
const shot = async (page: import('@playwright/test').Page, name: string) => {
  if (process.env.E2E_SHOTS) await page.locator('.site-scan').screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png` });
};

const PHOTO = readFileSync(fileURLToPath(new URL('./fixtures/passport-photo.jpg', import.meta.url)));

test('a passport photo fills the traveler form after the traveler confirms', async ({ page }) => {
  const country = countries().LK!;
  const email = `e2e-scan-${Date.now()}@example.test`;
  const dates = { arrival: inDays(30), exit: inDays(38) };
  const urls = recordUrls(page);
  await page.setViewportSize({ width: 390, height: 900 });

  await page.goto(`/apply/new?country=LK`);
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) {
    await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  }
  const codeSince = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, codeSince));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  const givenId = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!;
  const scope = givenId.slice(2, 2 + 36);
  await consentIfAsked(page, scope, country);
  const id = (key: string) => `#${fieldId(scope, key)}`;

  // Something typed before the scan is shown as replaced, not silently overwritten.
  await page.locator(id('surname')).fill('OTHER');
  await page.locator(id('surname')).press('Tab');
  await expect(page.getByText(/Saved at/).first()).toBeVisible();

  await shot(page, '1-offer');
  // An image without a passport: the traveler is told so and can type instead.
  await page.locator(`#scan-${scope}-upload`).setInputFiles({ name: 'blank.png', mimeType: 'image/png', buffer: greyPng(1200, 900) });
  await expect(page.getByText('We could not read this photo')).toBeVisible({ timeout: 90_000 });
  await shot(page, '4-unreadable');

  // The passport photo.
  await page.locator(`#scan-${scope}-upload`).setInputFiles({ name: 'passport.jpg', mimeType: 'image/jpeg', buffer: PHOTO });
  await expect(page.getByRole('heading', { name: 'Check what we read' })).toBeVisible({ timeout: 90_000 });
  await expect(page.getByRole('heading', { name: 'Check what we read' })).toBeFocused();
  const read = page.locator('.site-scan-read');
  await expect(read).toContainText('TESTER');
  await expect(read).toContainText(PASSPORT_NUMBER);
  await expect(read).toContainText('15 Mar 1990');
  await expect(read).toContainText('Replaces what you typed: OTHER');
  await expect(page.getByText(/do not include .*Passport issue date/)).toBeVisible();
  // Nothing is filled until the traveler confirms.
  await expect(page.locator(id('surname'))).toHaveValue('OTHER');
  await expectAccessible(page, 'scan confirm');
  await shot(page, '2-check-what-we-read');

  await page.getByRole('button', { name: 'Use these details' }).click();
  await expect(page.getByText(/fields filled in from the passport scan/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("The photo is saved as this traveler's passport page.")).toBeVisible();
  await expect(page.locator(id('surname'))).toHaveValue('TESTER');
  await expect(page.locator(id('givenNames'))).toHaveValue('NOA');
  await expect(page.locator(id('passport.number'))).toHaveValue(PASSPORT_NUMBER);
  await expect(page.locator(id('nationality'))).toHaveValue('ISR');
  await expect(page.locator(id('sex'))).toHaveValue('F');
  await expect(page.locator(id('passport.type'))).toHaveCount(0); // Sri Lanka does not ask for it, so a scan does not add it
  await expect(page.locator(`${id('dateOfBirth')}-day`)).toHaveValue('15');
  await expect(page.locator(id('surname'))).toHaveAccessibleDescription(/Read from the passport scan/);
  await expectAccessible(page, 'scan applied');
  await shot(page, '3-applied');
  if (process.env.E2E_SHOTS) await page.locator(`[data-field="surname"]`).locator('..').screenshot({ path: `${process.env.E2E_SHOTS}/3b-filled-fields.png` });

  // Saved on the server like typed answers.
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.reload();
  await expect(page.locator(id('surname'))).toHaveValue('TESTER');
  await expect(page.locator(id('passport.number'))).toHaveValue(PASSPORT_NUMBER);
  await expect(page.locator(`${id('dateOfBirth')}-year`)).toHaveValue(DATE_OF_BIRTH.slice(0, 4));

  // Uploaded once: after the rest is typed, the Documents step already has the passport page.
  const scanned = new Set(['surname', 'givenNames', 'passport.number', 'nationality', 'sex', 'dateOfBirth', 'passport.expiryDate', 'passport.type']);
  for (const f of country.fields.filter((x) => x.level === 'traveler' && x.required !== false && !scanned.has(x.key))) {
    await fillField(page, scope, f, valueFor(f, dates, country.dateKeys));
  }
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.waitForURL(new RegExp(`/apply/${orderId}/documents`));
  await expect(page.locator(`#doc-${scope}-passportPage .dv-upload--done`)).toBeVisible();

  // The passport number never appears in a URL.
  expect(urls.some((u) => u.includes(PASSPORT_NUMBER))).toBe(false);
});
