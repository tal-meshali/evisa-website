/**
 * The site in Hebrew (Tal, 2026-12-26): the default in Israel, English elsewhere, the visitor's own choice on top,
 * and one whole order in Hebrew down to the recorded consents and the emails. Fake data only.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Browser, type BrowserContextOptions, type Page } from '@playwright/test';
import pg from 'pg';
import { countries, expectAccessible, fillField, greyPng, inDays, latestCode, signIn, valueFor } from './helpers';

const PAID_TITLE = 'התשלום התקבל';

async function query<T extends pg.QueryResultRow>(sql: string, params: unknown[]): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query<T>(sql, params)).rows;
  } finally {
    await client.end();
  }
}

function mailsTo(email: string): { subject: string; text: string; html?: string }[] {
  const dir = process.env.E2E_OUTBOX_DIR!;
  return readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))).filter((m) => m.to === email);
}

/** Visible text with an English word in it, less what is written in Latin letters in every language. */
async function englishLeft(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const known = /Discovery Visas|English|\bEN\b|DV-\d+|[\w.+-]+@[\w.-]+|https?:\S+|NOA|TESTER|FAKE development rate, not a real quote|FAKE[\w -]*|Test sign-in|Test Hotel 1 Beach Road|Testville|MINISTRY OF INTERIOR|1 Test Street|Israel|Tan Son Nhat|Ha Noi|\bZZ\d+|parent|sibling|friend|SMS|CAPTCHA|COVID-19|\bETA\b|\bPDF\b|\bJPE?G\b|\bPNG\b|\bHEIC\b|\bMB\b|\bUSD\b|\bMAD\b|\bILS\b|\be-?[Vv]isa\b/g;
    const out: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement!;
      if (el.closest('script,style,noscript,nextjs-portal') || !el.checkVisibility()) continue;
      // Square brackets hold the decisions still open; quotes hold what is printed in the passport.
      const text = (node.textContent ?? '').replace(/\[[^\]]*\]/g, '').replace(/"[^"]*"/g, '').replace(known, '').trim();
      if (/[A-Za-z]{2,}/.test(text)) out.push(text.slice(0, 120));
    }
    for (const el of document.querySelectorAll('[aria-label],[placeholder],[title],[alt]'))
      for (const a of ['aria-label', 'placeholder', 'title', 'alt']) if (/[A-Za-z]{3,}/.test((el.getAttribute(a) ?? '').replace(known, ''))) out.push(`${a}: ${el.getAttribute(a)}`);
    return [...new Set(out)];
  });
}

async function expectHebrew(page: Page, screen: string): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  expect.soft(await englishLeft(page), `English text on ${screen}`).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect.soft(overflow, `sideways scroll on ${screen}`).toBeLessThanOrEqual(0);
  await expectAccessible(page, `Hebrew ${screen}`);
  if (process.env.E2E_SHOTS) await page.screenshot({ path: join(process.env.E2E_SHOTS, `${screen.replace(/\W+/g, '-')}.png`), fullPage: true });
}

async function visit(browser: Browser, options: BrowserContextOptions, path = '/'): Promise<Page> {
  const page = await (await browser.newContext(options)).newPage();
  await page.goto(path);
  return page;
}

test('the default follows the visitor’s country, without asking for the location', async ({ browser }) => {
  // The host says the country.
  const israel = await visit(browser, { extraHTTPHeaders: { 'x-vercel-ip-country': 'IL' } });
  await expect(israel.locator('html')).toHaveAttribute('lang', 'he');
  const france = await visit(browser, { extraHTTPHeaders: { 'x-vercel-ip-country': 'FR' }, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  await expect(france.locator('html')).toHaveAttribute('lang', 'en');
  // It does not: the browser's time zone, then its language.
  const zone = await visit(browser, { timezoneId: 'Asia/Jerusalem' });
  await expect(zone.locator('html')).toHaveAttribute('lang', 'he');
  await expect(zone.locator('html')).toHaveAttribute('dir', 'rtl');
  const hebrewBrowser = await visit(browser, { locale: 'he-IL' });
  await expect(hebrewBrowser.locator('html')).toHaveAttribute('lang', 'he');
  const elsewhere = await visit(browser, { timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  await expect(elsewhere.locator('html')).toHaveAttribute('lang', 'en');
  for (const p of [israel, france, zone, hebrewBrowser, elsewhere]) await p.context().close();
});

test('the switch wins over the location and is remembered; ?lang= opens in that language', async ({ browser }) => {
  const page = await visit(browser, { extraHTTPHeaders: { 'x-vercel-ip-country': 'IL' } }, '/pricing');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.goto('/help');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // A Hebrew link shows Hebrew; the switch leaves that address behind.
  await page.goto('/pricing?lang=he');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/pricing\?lang=he$/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/pricing\?lang=en$/);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/\/pricing$/);
  await page.context().close();
});

test('the switch works without JavaScript', async ({ browser }) => {
  const page = await visit(browser, { javaScriptEnabled: false }, '/visa/morocco?lang=he');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/\/visa\/morocco$/);
  await page.context().close();
});

for (const width of [360, 1440]) {
  test(`public pages in Hebrew at ${width}px`, async ({ browser }) => {
    const page = await visit(browser, { extraHTTPHeaders: { 'x-vercel-ip-country': 'IL' }, viewport: { width, height: 900 } });
    for (const path of ['/', '/pricing', '/help', '/visa/morocco', '/visa/vietnam', '/visa/sri-lanka', '/visa/india', '/apply/new?country=MA', '/sign-in', '/legal/privacy', '/legal/terms', '/legal/refunds', '/legal/accessibility', '/legal/sub-processors', '/no-such-page']) {
      await page.goto(path);
      await expectHebrew(page, `${path} ${width}`);
    }
    await page.context().close();
  });
}

for (const code of ['MA', 'VN'] as const) {
  test(`${code}: a whole order in Hebrew, with Hebrew consents and emails`, async ({ browser }) => {
    const width = code === 'MA' ? 390 : 1440;
    const country = countries()[code]!;
    const email = `e2e-he-${code.toLowerCase()}-${Date.now()}@example.test`;
    const dates = { arrival: inDays(30), exit: inDays(38) };
    const page = await visit(browser, { extraHTTPHeaders: { 'x-vercel-ip-country': 'IL' }, viewport: { width, height: 900 } }, `/apply/new?country=${code}`);

    await page.locator('#f-trip-email').fill(email);
    for (const f of country.fields.filter((x) => x.level === 'trip' && x.key !== 'email' && x.required !== false)) await fillField(page, 'trip', f, valueFor(f, dates, country.dateKeys));
    const since = Date.now() - 1000;
    await page.locator('main form button[type="submit"]').last().click();
    await page.waitForURL(/\/sign-in\/code/);
    await expectHebrew(page, `code ${code}`);
    await page.locator('main input[inputmode="numeric"]').fill(await latestCode(email, since));
    await page.locator('main form:has(input[inputmode="numeric"]) button[type="submit"]').click();

    await page.waitForURL(/\/travelers/);
    const orderId = /\/apply\/([0-9a-f-]{36})\//.exec(page.url())![1]!;
    const scope = (await page.locator('[id$="-givenNames"]').first().getAttribute('id'))!.slice(2, 2 + 36);
    await expectHebrew(page, `travelers ${code}`);
    if (country.fields.some((f) => f.level === 'traveler' && f.specialCategory)) {
      await expect(async () => { await page.locator(`#sc-${scope}-agree`).check(); }).toPass();
      await page.locator(`form:has(#sc-${scope}-agree) button[type="submit"]`).click();
      await page.waitForURL(/consent=recorded/);
    }
    if (code === 'MA') {
      // Switching in the middle of the form keeps what was typed, and changes an error already on screen.
      const surname = page.locator(`#f-${scope}-surname`);
      await surname.fill('');
      await surname.press('Tab');
      const error = page.locator(`#f-${scope}-surname-msg, #f-${scope}-surname-error`).first();
      await page.locator(`#f-${scope}-givenNames`).fill('NOA');
      await page.getByRole('button', { name: 'English' }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator(`#f-${scope}-givenNames`)).toHaveValue('NOA');
      if (await error.count()) await expect(error).not.toHaveText(/[א-ת]/);
      await page.getByRole('button', { name: 'עברית' }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'he');
    }
    for (const f of country.fields.filter((x) => x.level === 'traveler' && x.required !== false)) await fillField(page, scope, f, valueFor(f, dates, country.dateKeys));
    await expect(page.getByText(/נשמר ב/).first()).toBeVisible();
    await expectHebrew(page, `travelers filled ${code}`);
    await page.getByRole('button', { name: 'המשך', exact: true }).click();

    await page.waitForURL(/\/documents/);
    for (const doc of country.documents.filter((x) => x.required)) {
      const png = greyPng(doc.kind === 'photo' ? 600 : 1200, doc.kind === 'photo' ? 901 : 900);
      await page.locator(`#doc-${scope}-${doc.kind}-file`).setInputFiles({ name: `${doc.kind}.png`, mimeType: 'image/png', buffer: png });
      await expect(page.locator(`#doc-${scope}-${doc.kind} .dv-upload--done`)).toBeVisible({ timeout: 60_000 });
    }
    await expectHebrew(page, `documents ${code}`);
    await page.getByRole('button', { name: 'המשך', exact: true }).click();

    await page.waitForURL(/\/review/);
    await expectHebrew(page, `review ${code}`);
    await expect(async () => {
      await page.getByRole('button', { name: 'תנאי הבקשה לוויזה' }).click();
      await expect(page.getByTestId('terms-dialog')).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expectHebrew(page, `terms ${code}`);
    await page.getByTestId('terms-dialog').getByRole('button').last().click();
    await page.locator('input[name="acceptTerms"]').check();
    await page.locator('form[action$="/pay"] button[type="submit"]').click();
    await page.waitForURL(/\/stub-gateway\/checkout/);
    await page.locator('button').first().click();
    await page.waitForURL(/\/confirmation/, { timeout: 90_000 });
    await expect(page.getByRole('heading', { level: 1, name: PAID_TITLE })).toBeVisible();
    await expectHebrew(page, `confirmation ${code}`);
    await page.goto('/trips');
    await expectHebrew(page, `trips ${code}`);

    // What was accepted is recorded as the Hebrew text that was shown.
    const consents = await query<{ locale: string; kind: string }>('SELECT locale, kind FROM consents WHERE order_id = $1', [orderId]);
    expect(consents.length).toBeGreaterThan(country.declarations.length);
    expect(consents.filter((c) => c.locale !== 'he')).toEqual([]);
    expect(await query('SELECT locale FROM orders WHERE id = $1', [orderId])).toEqual([{ locale: 'he' }]);
    // The sign-in code and the receipt.
    await expect(() => expect(mailsTo(email).length).toBeGreaterThanOrEqual(2)).toPass({ timeout: 20_000 });
    for (const mail of mailsTo(email)) {
      expect(mail.subject).toMatch(/[א-ת]/);
      if (mail.html) expect(mail.html).toMatch(/dir="rtl"/);
    }

    // Emails follow a later change of language.
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await query('SELECT locale FROM orders WHERE id = $1', [orderId])).toEqual([{ locale: 'en' }]);
    await page.context().close();
  });
}

test('My trips and the fix page of seeded orders in Hebrew', async ({ page }) => {
  await signIn(page, 'traveler3@example.test');
  await page.getByRole('button', { name: 'עברית' }).click();
  await expectHebrew(page, 'trips needs fixes');
  await page.locator('a[href*="/fix/"]').first().click();
  await page.waitForURL(/\/fix\//);
  // What our agent wrote by hand stays as written.
  await page.locator('.site-preline').evaluate((el) => el.remove());
  await expectHebrew(page, 'fix page');
  await page.context().clearCookies();
  await page.goto('/sign-in?lang=en');
  await signIn(page, 'traveler6@example.test');
  await page.getByRole('button', { name: 'עברית' }).click();
  await expectHebrew(page, 'trips approved');
});
