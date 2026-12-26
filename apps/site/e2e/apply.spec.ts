/**
 * Full orders from home to confirmation for Sri Lanka and Morocco at 390 and 1440 pixels, with axe on every
 * screen; a second user cannot open the first user's order; no passport value in any URL or browser storage.
 */
import { expect, test, type Page } from '@playwright/test';
import {
  DATE_OF_BIRTH,
  PASSPORT_NUMBER,
  browserStorage,
  consentIfAsked,
  countries,
  expectAccessible,
  fillField,
  greyPng,
  inDays,
  latestCode,
  recordUrls,
  signIn,
  valueFor,
  type FixtureCountry,
} from './helpers';

const placed: { orderId: string; orderNo: string; email: string }[] = [];
const SENSITIVE = [PASSPORT_NUMBER, DATE_OF_BIRTH, '15/03/1990', '1990-3-15'];

function expectNoSensitive(text: string, where: string) {
  for (const value of SENSITIVE) expect(text.includes(value), `${value} found in ${where}`).toBe(false);
}

async function fullOrder(page: Page, code: 'LK' | 'MA', width: number) {
  const country: FixtureCountry = countries()[code]!;
  const email = `e2e-${code.toLowerCase()}-${width}-${Date.now()}@example.test`;
  const arrival = inDays(30);
  const dates = { arrival, exit: inDays(38) };
  const urls = recordUrls(page);
  if (process.env.E2E_DEBUG) {
    page.on('console', (m) => console.log('[console]', m.type(), m.text()));
    page.on('dialog', (d) => console.log('[dialog]', d.type(), d.message()));
    page.on('pageerror', (e) => console.log('[pageerror]', e.message));
    page.on('response', (r) => r.request().method() === 'POST' && console.log('[post]', r.status(), r.url()));
  }
  await page.setViewportSize({ width, height: 900 });

  // Home: the requirements check.
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText(/not a government site/i).first()).toBeVisible();
  await expectAccessible(page, 'home');
  await page.locator('#check-destination').selectOption({ label: country.name });
  const [y, m, d] = arrival.split('-');
  await page.locator('#check-arrival-day').fill(String(Number(d)));
  await page.locator('#check-arrival-month').selectOption(String(Number(m)));
  await page.locator('#check-arrival-year').fill(y!);
  await page.getByRole('button', { name: 'Check my trip' }).click();

  // Country page.
  await page.waitForURL(new RegExp(`/visa/${country.slug}`));
  await expect(page.locator('#check-result')).toBeVisible();
  await expectAccessible(page, `country ${code}`);
  await page.getByRole('button', { name: 'Start application' }).click();

  // Step 1 before an order exists.
  await page.waitForURL(/\/apply\/new/);
  await expectAccessible(page, `apply/new ${code}`);
  await page.locator('#f-trip-email').fill(email);
  for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) {
    await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
  }
  const codeSince = Date.now() - 1000;
  await page.getByRole('button', { name: 'Continue' }).click();

  // The code that proves the email.
  await page.waitForURL(/\/sign-in\/code/);
  await expectAccessible(page, `sign-in code ${code}`);
  await page.getByLabel('6-digit code').fill(await latestCode(email, codeSince));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  // Travelers.
  await page.waitForURL(/\/apply\/[0-9a-f-]{36}\/travelers/);
  const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
  await expectAccessible(page, `travelers ${code}`);
  const givenId = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!;
  const scope = givenId.slice(2, 2 + 36);
  await consentIfAsked(page, scope, country);
  for (const f of country.fields.filter((x) => x.level === 'traveler' && x.required !== false)) {
    await fillField(page, scope, f, valueFor(f, dates, country.dateKeys));
  }
  await expect(page.getByText(/Saved at/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  // Documents.
  await page.waitForURL(/\/documents/);
  await expectAccessible(page, `documents ${code}`);
  for (const doc of country.documents.filter((x) => x.required)) {
    const png = greyPng(doc.kind === 'photo' ? 450 : 1200, doc.kind === 'photo' ? 580 : 900);
    await page.locator(`#doc-${scope}-${doc.kind}-file`).setInputFiles({ name: `${doc.kind}.png`, mimeType: 'image/png', buffer: png });
    await expect(page.locator(`#doc-${scope}-${doc.kind} .dv-upload--done`)).toBeVisible({ timeout: 60_000 });
  }
  await expectAccessible(page, `documents uploaded ${code}`);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();

  // Review and pay: one unticked box for every statement, and a link that lists them (Tal, 2026-12-26).
  await page.waitForURL(/\/review/);
  await expectAccessible(page, `review ${code}`);
  await expect(page.getByText('Government fee').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('Our service fee').filter({ visible: true }).first()).toBeVisible();
  await expect(page.locator('form[action$="/pay"] input[type="checkbox"]')).toHaveCount(1);
  const box = page.locator('input[name="acceptTerms"]');
  await expect(box).not.toBeChecked();
  if (code === 'LK' && width === 390) {
    // Refused server-side without the tick, and tied to the answers the page showed.
    const revision = Number(await page.locator('input[name="detailsRevision"]').getAttribute('value'));
    const form: Record<string, string> = { shownTotalMinor: (await page.locator('input[name="shownTotalMinor"]').getAttribute('value'))!, detailsRevision: String(revision) };
    for (const decl of country.declarations) form[`declv.${decl.key}`] = (await page.locator(`input[name="declv.${decl.key}"]`).getAttribute('value'))!;
    const post = (extra: Record<string, string>) => page.request.post(`/apply/${orderId}/pay`, { form: { ...form, ...extra }, headers: { Origin: new URL(page.url()).origin }, maxRedirects: 0 });
    const missing = await post({});
    expect(missing.status()).toBe(303);
    expect(missing.headers().location).toContain('e=terms-missing');
    const stale = await post({ acceptTerms: 'on', detailsRevision: String(revision - 1) });
    expect(stale.headers().location).toContain('e=details-changed');
    await page.goto(`/apply/${orderId}/review?e=terms-missing`);
    await expect(page.locator('#accept-terms-msg')).toBeVisible();
  }
  if (code === 'MA') {
    // Occupation: never asked, filled in from the age, changeable here.
    await expect(page.getByTestId('occupation')).toHaveText('Employee');
    await page.getByText('Change', { exact: true }).click();
    await page.getByRole('combobox', { name: /Occupation of/ }).selectOption('Unemployed');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByTestId('occupation')).toHaveText('Unemployed');
  } else await expect(page.getByTestId('occupation')).toHaveCount(0);
  const dialog = page.getByTestId('terms-dialog');
  await expect(async () => {
    await page.getByRole('button', { name: 'terms of the visa application' }).click();
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass(); // a click before hydration does nothing
  await expect(box).not.toBeChecked(); // opening the list accepts nothing
  await expect(dialog.locator('[data-statement]')).toHaveCount(country.declarations.length + 1);
  for (const decl of country.declarations) await expect(dialog.locator(`[data-statement="${decl.key}"]`)).toHaveCount(1);
  await expectAccessible(page, `terms ${code}`);
  await dialog.getByRole('button', { name: 'Close' }).last().click();
  await expect(dialog).toHaveCount(0);
  await expect(box).not.toBeChecked();
  if (width === 390) await box.check();
  else {
    await page.getByRole('button', { name: 'terms of the visa application' }).click();
    await dialog.getByRole('button', { name: 'Accept all' }).click();
  }
  await expect(box).toBeChecked();
  await page.getByRole('button', { name: /Continue to payment/ }).click();

  // The stub gateway's page (the payments package's HTML).
  await page.waitForURL(/\/stub-gateway\/checkout/);
  await expect(page).toHaveTitle(/no real card is charged/);
  await expectAccessible(page, `stub checkout ${code}`);
  await page.getByRole('button', { name: 'Pay (test)' }).click();

  // Return page polls until the webhook has marked the order paid, then confirmation.
  await page.waitForURL(/\/confirmation/, { timeout: 90_000 });
  await expect(page.getByRole('heading', { level: 1, name: 'Payment received' })).toBeVisible();
  await expectAccessible(page, `confirmation ${code}`);
  const orderNo = (await page.getByText(/DV-\d{5,}/).first().textContent())!.match(/DV-\d{5,}/)![0];

  // My trips lists it.
  await page.goto('/trips');
  await expect(page.locator(`[id="${orderNo}"]`)).toBeVisible();
  await expectAccessible(page, `trips ${code}`);

  // Rule 5: no passport-grade value in a URL or in browser storage.
  expectNoSensitive(urls.join('\n'), 'a URL');
  expectNoSensitive(await browserStorage(page), 'browser storage');
  const cookies = await page.context().cookies();
  expectNoSensitive(cookies.map((c) => `${c.name}=${c.value}`).join('\n'), 'cookies');
  placed.push({ orderId, orderNo, email });
}

test.describe.configure({ mode: 'serial' });

for (const code of ['LK', 'MA'] as const) {
  for (const width of [390, 1440]) {
    test(`${code} order from home to confirmation at ${width}px`, async ({ page }) => {
      await fullOrder(page, code, width);
    });
  }
}

test('a second user cannot open the first user’s order', async ({ page }) => {
  const first = placed[0];
  test.skip(!first, 'needs an order from the tests above');
  await signIn(page, 'traveler1@example.test');
  for (const path of [`/apply/${first!.orderId}/trip`, `/apply/${first!.orderId}/review`, `/apply/${first!.orderId}/confirmation`]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: 'We can’t open this application here' }).or(page.getByRole('heading', { level: 1, name: "We can't open this application here" }))).toBeVisible();
    await expect(page.getByText(first!.orderNo)).toHaveCount(0);
  }
  await page.goto('/trips');
  await expect(page.getByText(first!.orderNo)).toHaveCount(0);
  // The owner-only POST routes refuse too: the decision download answers with the unavailable state.
  const res = await page.request.post(`/trips/${first!.orderNo}/decisions/00000000-0000-4000-8000-000000000000/download`, { headers: { Origin: 'http://localhost:3000' }, maxRedirects: 0 });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toContain('download=unavailable');
});
