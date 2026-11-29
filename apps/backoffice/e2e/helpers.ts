import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'correct horse battery staple (fake)';
export const staffFixture = (): { invites: Record<'admin' | 'agent', string> } => JSON.parse(readFileSync(process.env.E2E_STAFF!, 'utf8'));

function base32(s: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const c of s.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, '0');
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

/** RFC 6238 code from the enrolment key, as an authenticator app would show it. */
export function totp(key: string, at = Date.now()): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 1000 / 30)));
  const h = createHmac('sha1', base32(key)).update(counter).digest();
  const o = h[h.length - 1]! & 0xf;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

const used = new Map<string, number>();
/** A code from a 30-second window not used before for this key (a code is accepted once). */
export async function freshCode(key: string): Promise<string> {
  let step = Math.floor(Date.now() / 30_000);
  if (used.get(key) === step) {
    await new Promise((r) => setTimeout(r, 30_000 - (Date.now() % 30_000) + 500));
    step = Math.floor(Date.now() / 30_000);
  }
  used.set(key, step);
  return totp(key);
}

export const keys: Record<string, string> = {};

/** Invite link → password → sign in → authenticator set-up → recovery codes → queue. Returns the key. */
export async function acceptInvite(page: Page, role: 'admin' | 'agent', email: string): Promise<string> {
  await page.goto(staffFixture().invites[role]);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('input[name="passwordAgain"]').fill(PASSWORD);
  await page.locator('form button[type="submit"]').first().click();
  await page.waitForURL(/\/sign-in/);
  await signInPassword(page, email);
  await page.waitForURL(/\/enrol/);
  const key = (await page.getByTestId('totp-key').textContent())!.trim();
  keys[email] = key;
  await page.locator('input[name="code"]').fill(await freshCode(key));
  await page.locator('input[name="code"]').press('Enter');
  await expect(page.getByTestId('recovery-codes')).toBeVisible();
  await page.locator('input[name="saved"]').check();
  await page.locator('form button[type="submit"]').filter({ hasNotText: /sign out/i }).first().click();
  await page.waitForURL(/\/applications/);
  return key;
}

async function signInPassword(page: Page, email: string) {
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('input[name="password"]').press('Enter');
}

export async function signIn(page: Page, email: string): Promise<void> {
  await page.goto('/sign-in');
  await signInPassword(page, email);
  await page.waitForURL(/\/sign-in\/code/);
  await page.locator('input[name="code"]').fill(await freshCode(keys[email]!));
  await page.locator('input[name="code"]').press('Enter');
  await page.waitForURL(/\/applications/);
}

/** Every URL the browser asked for, to prove no passport number ever reached one. */
export function recordUrls(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  page.on('framenavigated', (f) => urls.push(f.url()));
  return urls;
}

/** axe at 1440 px; WCAG 2.1 A and AA rules. */
export async function axe(page: Page, label: string): Promise<void> {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const bad = r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);
  expect(bad, `axe on ${label}`).toEqual([]);
}
