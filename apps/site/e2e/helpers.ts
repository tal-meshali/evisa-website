/** Shared steps of the end-to-end tests. All data is fake: passports ZZ…, emails ending .test. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export interface FixtureField {
  key: string;
  type: string;
  level: 'trip' | 'traveler';
  required?: boolean;
  options?: { value: string }[];
  rules?: { name: string; params?: Record<string, unknown> }[];
  when?: { field: string; equals: unknown };
  /** Religion / health question: hidden behind a consent notice until the box is ticked (Tal, 2026-11-30). */
  specialCategory?: { category: string };
}
export interface FixtureCountry {
  name: string;
  slug: string;
  dateKeys: { arrival: string; exit: string };
  fields: FixtureField[];
  documents: { kind: string; required: boolean; accept: string[] }[];
  declarations: { key: string }[];
}

export const PASSPORT_NUMBER = 'ZZ1234567';
export const DATE_OF_BIRTH = '1990-03-15';

export function countries(): Record<string, FixtureCountry> {
  const file = process.env.E2E_COUNTRIES;
  if (!file) throw new Error('Run the e2e tests with `pnpm test:e2e` (e2e/run.ts), which prepares the database and server.');
  return JSON.parse(readFileSync(file, 'utf8')) as Record<string, FixtureCountry>;
}

/** YYYY-MM-DD, `days` from today (UTC is close enough for a 30-day margin). */
export function inDays(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

/** Axe on the current screen: no violations of WCAG 2.x A and AA. */
export async function expectAccessible(page: Page, screen: string): Promise<void> {
  // The dev server may reload a page once after compiling it; analyse the settled page.
  let result: Awaited<ReturnType<AxeBuilder['analyze']>> | undefined;
  for (let attempt = 0; !result; attempt++) {
    await page.waitForLoadState('load');
    try {
      result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    } catch (error) {
      if (attempt >= 3 || !String(error).includes('Execution context was destroyed')) throw error;
      await page.waitForTimeout(1000);
    }
  }
  const summary = result.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target.join(' ')}`);
  expect(summary, `axe violations on ${screen}`).toEqual([]);
}

/** The newest sign-in code mailed to `email` by the file mailer. */
export async function latestCode(email: string, after = 0): Promise<string> {
  const dir = process.env.E2E_OUTBOX_DIR!;
  for (let i = 0; i < 60; i++) {
    let files: string[] = [];
    try {
      files = readdirSync(dir).filter((f) => f.endsWith('-sign_in_code.json')).sort().reverse();
    } catch {
      /* not created yet */
    }
    for (const f of files) {
      const mail = JSON.parse(readFileSync(join(dir, f), 'utf8')) as { to: string; text: string; sentAt: string };
      if (mail.to === email && Date.parse(mail.sentAt) >= after) {
        const m = /\b(\d{6})\b/.exec(mail.text);
        if (m) return m[1]!;
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`no sign-in code mailed to ${email}`);
}

export async function signIn(page: Page, email: string, next = '/trips'): Promise<void> {
  const started = Date.now() - 1000;
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send me a code' }).click();
  await page.waitForURL(/\/sign-in\/code/);
  await page.getByLabel('6-digit code').fill(await latestCode(email, started));
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/sign-in'));
}

/** A fake answer that passes the rules the configs use. */
export function valueFor(f: FixtureField, dates: { arrival: string; exit: string }, keys: { arrival: string; exit: string }): string | boolean {
  const special: Record<string, string | boolean> = {
    givenNames: 'NOA', surname: 'TESTER', dateOfBirth: DATE_OF_BIRTH, sex: 'F', nationality: 'ISR', 'passport.type': 'ordinary',
    'passport.number': PASSPORT_NUMBER, 'passport.issueDate': '2022-01-10', 'passport.expiryDate': '2032-01-09',
    'passport.issuingAuthority': 'MINISTRY OF INTERIOR', mobile: '+972501234567', phone: '+972501234567',
    'home.line1': '1 Test Street', 'home.city': 'Testville', 'home.state': 'Center', homeAddress: '1 Test Street, Testville, Israel',
    occupation: 'Engineer', placeOfBirth: 'Testville', [keys.arrival]: dates.arrival, [keys.exit]: dates.exit,
  };
  if (f.key in special) return special[f.key]!;
  const oneOf = f.rules?.find((r) => r.name === 'oneOf')?.params?.values as unknown[] | undefined;
  if (f.type === 'boolean') return oneOf ? (oneOf[0] as boolean) : false;
  if (f.type === 'select') return f.options![0]!.value;
  if (f.type === 'country') return 'ISR';
  if (f.type === 'phone') return '+972501234567';
  if (f.type === 'date') return f.rules?.some((r) => r.name === 'notFuture') ? '2020-01-01' : dates.arrival;
  if (f.type === 'number') return '1';
  return 'Test Hotel 1 Beach Road';
}

export function fieldId(scope: string, key: string): string {
  return `f-${scope}-${key.replace(/\./g, '-')}`;
}

/** Fills one control the way a person does, ending with a blur so the form saves. */
export async function fillField(page: Page, scope: string, f: FixtureField, value: string | boolean): Promise<void> {
  const id = fieldId(scope, f.key);
  if (f.type === 'date') {
    const [y, m, d] = String(value).split('-');
    await page.locator(`#${id}-day`).fill(String(Number(d)));
    await page.locator(`#${id}-month`).selectOption(String(Number(m)));
    await page.locator(`#${id}-year`).fill(y!);
    await page.locator(`#${id}-year`).press('Tab');
  } else if (f.type === 'select' || f.type === 'country') {
    await page.locator(`#${id}`).selectOption(String(value));
  } else if (f.type === 'boolean') {
    await page.locator(`#${id}-${String(value)}`).check();
  } else {
    await page.locator(`#${id}`).fill(String(value));
    await page.locator(`#${id}`).press('Tab');
  }
}

/** A plain grey PNG of the given size: passes the browser's size and brightness checks. */
export function greyPng(width: number, height: number): Buffer {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // greyscale
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width, 150)]);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** Every request URL the page made, to check that no passport-grade value travelled in one. */
export function recordUrls(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  page.on('framenavigated', (f) => urls.push(f.url()));
  return urls;
}

/** localStorage, sessionStorage, script-visible cookies and IndexedDB names of the current origin. */
export async function browserStorage(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const dump = (s: Storage) => Array.from({ length: s.length }, (_, i) => `${s.key(i)}=${s.getItem(s.key(i)!)}`).join('\n');
    const dbs = 'databases' in indexedDB ? (await indexedDB.databases()).map((d) => d.name).join(',') : '';
    return [dump(localStorage), dump(sessionStorage), document.cookie, dbs].join('\n');
  });
}

/**
 * When the country asks a religion or health question, tick the consent box in its notice and send it
 * (one page load), so that the question appears. Does nothing for a country without one.
 */
export async function consentIfAsked(page: Page, scope: string, country: FixtureCountry): Promise<void> {
  if (!country.fields.some((f) => f.level === 'traveler' && f.specialCategory)) return;
  await expect(async () => { await page.locator(`#sc-${scope}-agree`).check(); }).toPass(); // a tick before hydration can be reset
  await page.getByRole('button', { name: 'Continue to the question' }).click();
  await page.waitForURL(/consent=recorded/);
  await expect(page.locator(`#sc-${scope}`)).toContainText('You agreed on');
}
