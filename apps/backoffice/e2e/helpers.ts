import { createHmac } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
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

/**
 * Enrolment keys and the last step used per key, kept in a file next to the staff fixture: Playwright starts a
 * new worker after a failed test, and the later specs still need them.
 */
const stateFile = () => `${process.env.E2E_STAFF}.codes.json`;
type CodeState = { keys: Record<string, string>; used: Record<string, number> };
const readState = (): CodeState => { try { return JSON.parse(readFileSync(stateFile(), 'utf8')) as CodeState; } catch { return { keys: {}, used: {} }; } };
const writeState = (s: CodeState) => writeFileSync(stateFile(), JSON.stringify(s));

/** A code from a 30-second window not used before for this key (the server accepts each code once). */
export async function freshCode(key: string): Promise<string> {
  let step = Math.floor(Date.now() / 30_000);
  if ((readState().used[key] ?? -1) >= step) {
    await new Promise((r) => setTimeout(r, 30_000 - (Date.now() % 30_000) + 500));
    step = Math.floor(Date.now() / 30_000);
  }
  const s = readState();
  s.used[key] = step;
  writeState(s);
  return totp(key);
}

/** Enrolment key per email (read from the state file, so it survives a worker restart). */
export const keys: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, email: string) => readState().keys[email],
  set: (_t, email: string, value: string) => { const s = readState(); s.keys[email] = value; writeState(s); return true; },
});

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

// ------------------------------------------------------------------ direct requests (what devtools can send)

/** The id of a server action, from the dev server's manifest (the page that uses it must have been compiled). */
export function actionId(name: string): string {
  const file = join(dirname(fileURLToPath(import.meta.url)), '..', '.next-e2e', 'dev', 'server', 'server-reference-manifest.json');
  const m = JSON.parse(readFileSync(file, 'utf8')) as { node: Record<string, { exportedName?: string }> };
  const hit = Object.entries(m.node).find(([, v]) => v.exportedName === name);
  if (!hit) throw new Error(`action ${name} not in the manifest`);
  return hit[0];
}

/**
 * POSTs a `(prevState, formData)` server action the way React does, from inside the signed-in page (its
 * cookies, its origin): `Next-Action` header, a FormData body with `_1_<field>` entries followed by `0=[{},"$K1"]`.
 * `path` is a page that uses the action. A redirect comes back in `x-action-redirect`.
 */
export async function postAction(page: Page, path: string, name: string, fields: Record<string, string>): Promise<{ status: number; body: string; redirect: string | null }> {
  const id = actionId(name);
  return page.evaluate(async ({ path, id, fields }) => {
    // Field order matters: React sends the FormData entries first and the root `0` last; the server resolves
    // `$K1` when it reads the root.
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(`_1_${k}`, v);
    body.append('0', '[{},"$K1"]');
    const r = await fetch(path, { method: 'POST', headers: { 'Next-Action': id, Accept: 'text/x-component' }, body });
    return { status: r.status, body: await r.text(), redirect: r.headers.get('x-action-redirect') };
  }, { path, id, fields });
}

/** The e2e database as its owner (read-only checks and test set-up only). */
export async function sql<T extends Record<string, unknown> = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const client = new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });
  await client.connect();
  try { return (await client.query<T>(text, params)).rows; } finally { await client.end(); }
}

/**
 * A portal email arriving in the agency mailbox (the back office reads the folder in BO_AGENCY_MAILBOX_DIR).
 * Fake content only: a link on the portal's host, or a one-time code.
 */
export async function dropPortalEmail(what: { link?: string; code?: string }): Promise<string> {
  const { mkdir, writeFile } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const { randomUUID } = await import('node:crypto');
  const dir = process.env.E2E_AGENCY_MAILBOX_DIR!;
  await mkdir(dir, { recursive: true });
  const id = `<${randomUUID()}@portal.example.test>`;
  const body = what.link ? `Please confirm your email address: ${what.link}` : `Your one-time verification code is ${what.code}. It is valid for 10 minutes.`;
  const eml = ['From: eVisa <noreply@acces-maroc.ma>', 'To: filings@agency.example.test', `Subject: ${what.link ? 'Confirm your email' : 'Your verification code'}`,
    `Message-ID: ${id}`, `Date: ${new Date().toUTCString()}`, 'Content-Type: text/plain; charset=utf-8', '', body, ''].join('\r\n');
  await writeFile(join(dir, `${Date.now()}-${randomUUID()}.eml`), eml);
  return id;
}
