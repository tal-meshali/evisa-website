import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { allowedHostsFor, extractCode, extractLink, pickMessages, type MailboxMessage } from '@/lib/agency-mailbox/extract';
import { mailboxSource } from '@/lib/agency-mailbox/source';

const hosts = allowedHostsFor(['https://www.acces-maroc.ma', 'http://127.0.0.1:8212/portal']);
const msg = (over: Partial<MailboxMessage>): MailboxMessage => ({
  id: `<${Math.random()}@portal>`, receivedAt: new Date('2026-12-03T10:05:00Z'), to: ['filings@agency.example.test'], from: 'noreply@acces-maroc.ma',
  subject: 'eVisa', text: '', html: null, ...over,
});

describe('agency mailbox: what is read from a portal email', () => {
  it('finds the one-time code next to a word that names it, and nothing else', () => {
    expect(extractCode({ subject: 'Your verification code', text: 'Your verification code is 482913. It is valid for 10 minutes.', html: null })).toBe('482913');
    expect(extractCode({ subject: 'Code', text: 'Votre code de vérification :\n\n  071245\n', html: null })).toBe('071245');
    expect(extractCode({ subject: 'eVisa', text: '', html: '<p>OTP: <b>9087</b></p>' })).toBe('9087');
    // Dates, amounts and phone numbers are not codes.
    expect(extractCode({ subject: 'Welcome', text: 'Your request of 2026-12-03 for 770 MAD was received. Call +212 5221234.', html: null })).toBeNull();
    expect(extractCode({ subject: 'Confirmation date', text: 'Confirmation date 03/12/2026', html: null })).toBeNull();
  });

  it('uses a link only when it is on the portal, https (http only on a loopback mock)', () => {
    expect(extractLink({ text: 'Confirm: https://www.acces-maroc.ma/verify?token=abc', html: null }, hosts)).toBe('https://www.acces-maroc.ma/verify?token=abc');
    expect(extractLink({ text: '', html: '<a href="https://evil.example/verify">x</a><a href="https://acces-maroc.ma/confirm?t=1&amp;u=2">y</a>' }, hosts)).toBe('https://acces-maroc.ma/confirm?t=1&u=2');
    expect(extractLink({ text: 'http://www.acces-maroc.ma/verify?t=1', html: null }, hosts)).toBeNull();
    expect(extractLink({ text: 'https://acces-maroc.ma.evil.example/verify', html: null }, hosts)).toBeNull();
    expect(extractLink({ text: 'https://user:pw@acces-maroc.ma/verify', html: null }, hosts)).toBeNull();
    expect(extractLink({ text: 'http://127.0.0.1:8212/verify?t=1', html: null }, hosts)).toBe('http://127.0.0.1:8212/verify?t=1');
  });

  it('picks the oldest message for the step, to the agency mailbox, after the step before it, not used before', () => {
    const since = new Date('2026-12-03T10:00:00Z');
    const old = msg({ receivedAt: new Date('2026-12-03T09:50:00Z'), text: 'Code: 111111' });
    const other = msg({ to: ['someone@example.test'], text: 'Code: 222222' });
    const used = msg({ id: '<used@portal>', text: 'Code: 333333' });
    const a = msg({ receivedAt: new Date('2026-12-03T10:01:00Z'), text: 'Code: 444444' });
    const b = msg({ receivedAt: new Date('2026-12-03T10:03:00Z'), text: 'Code: 555555' });
    const link = msg({ receivedAt: new Date('2026-12-03T09:59:00Z'), text: 'Open https://www.acces-maroc.ma/verify?token=t' });
    const picks = pickMessages([b, old, other, used, a, link], { kind: 'otp', address: 'Filings@Agency.example.test', since, allowedHosts: hosts, exclude: new Set(['<used@portal>']) });
    expect(picks.map((p) => p.code)).toEqual(['444444', '555555']);
    // A message from just before the step (clock skew) still counts.
    expect(pickMessages([link], { kind: 'emailLink', address: 'filings@agency.example.test', since, allowedHosts: hosts, exclude: new Set() })[0]!.link).toBe('https://www.acces-maroc.ma/verify?token=t');
  });
});

describe('agency mailbox: folder source (development)', () => {
  let dir: string;
  const saved = { ...process.env };
  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'agency-mailbox-'));
    await writeFile(join(dir, 'a.eml'), [
      'From: eVisa <noreply@acces-maroc.ma>', 'To: filings@agency.example.test', 'Subject: Your one-time code', 'Message-ID: <code-1@acces-maroc.ma>',
      'Date: Thu, 03 Dec 2026 10:05:00 +0000', 'Content-Type: text/plain; charset=utf-8', '', 'Your one-time code is 604213.', '',
    ].join('\r\n'));
    await writeFile(join(dir, 'notes.txt'), 'not an email');
  });
  afterAll(async () => { process.env = saved; await rm(dir, { recursive: true, force: true }); });

  it('reads .eml files with their Message-ID; off when nothing is configured; refused in production', async () => {
    delete process.env.BO_AGENCY_MAILBOX_IMAP_HOST;
    delete process.env.BO_AGENCY_MAILBOX_DIR;
    expect(mailboxSource()).toBeNull();
    process.env.BO_AGENCY_MAILBOX_DIR = dir;
    const src = mailboxSource()!;
    expect(src.kind).toBe('dir');
    const all = await src.read(new Date('2026-12-03T10:00:00Z'));
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ id: '<code-1@acces-maroc.ma>', to: ['filings@agency.example.test'], subject: 'Your one-time code' });
    expect(extractCode(all[0]!)).toBe('604213');
    expect(await src.read(new Date('2026-12-03T11:00:00Z'))).toEqual([]);
    (process.env as Record<string, string>).NODE_ENV = 'production';
    expect(mailboxSource()).toBeNull();
  });
});
