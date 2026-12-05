/**
 * Reading a portal's email in the agency mailbox (Tal 2026-12-03: the traveler's `agencyMailbox` consent covers
 * it). Pure functions, no I/O: which message belongs to a filing's step, and the link or one-time code in it.
 *
 * Safety: a link is used only when its host is the portal's own (official host or a subdomain of it, or the
 * development override); a code is only a short run of digits next to a word that names it. Nothing found
 * means the step keeps waiting: we never guess.
 */

export interface MailboxMessage {
  /** The Message-ID header (or a stable stand-in). Stored as the step's basis; never a secret. */
  id: string;
  receivedAt: Date;
  to: string[];
  from: string;
  subject: string;
  text: string;
  html: string | null;
  /** PDF and image attachments (the status watcher stores an approval's visa file from here). Held in memory only. */
  attachments?: Array<{ filename: string; mime: string; bytes: Uint8Array }>;
}

export type MailboxStepKind = 'emailLink' | 'otp';

export interface MailboxFind {
  message: MailboxMessage;
  link: string | null;
  code: string | null;
}

/** How early a message may be, before the step before it was done (portal and mail server clocks drift). */
export const MAILBOX_CLOCK_SKEW_MS = 2 * 60_000;

const CODE_WORDS = /(?:one[-\s]?time|otp|passcode|verification|security|confirmation|validation|code|v[ée]rification|validation|m[ãa]\s*(?:x[áa]c\s*(?:nh[ậa]n|th[ựu]c)|otp)|کد|código)/i;

/** The one-time code in a message: 4 to 8 digits, near a word such as "code" or "OTP". */
export function extractCode(m: Pick<MailboxMessage, 'subject' | 'text' | 'html'>): string | null {
  const body = `${m.subject}\n${m.text || htmlToText(m.html ?? '')}`;
  for (const line of body.split(/\r?\n/)) {
    if (!CODE_WORDS.test(line)) continue;
    const after = line.slice(line.search(CODE_WORDS));
    const hit = after.match(/(?<![\d/+-]|\d[.,])(\d{4,8})(?![\d/-]|[.,]\d)/);
    if (hit) return hit[1]!;
  }
  // The code alone on its own line, right after a line that names it ("Your code is:\n\n 482913").
  const lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (let i = 1; i < lines.length; i++) if (/^\d{4,8}$/.test(lines[i]!) && CODE_WORDS.test(lines[i - 1]!)) return lines[i]!;
  return null;
}

/** Hosts a link may point to: the portal's host (and its subdomains), plus a development override host. */
export function allowedHostsFor(portalUrls: readonly string[]): string[] {
  const hosts = new Set<string>();
  for (const u of portalUrls) {
    try {
      if (u) hosts.add(new URL(u).hostname.toLowerCase().replace(/^www\./, ''));
    } catch {
      /* not a URL: ignored */
    }
  }
  return [...hosts];
}

const isLoopback = (host: string) => host === 'localhost' || host === '127.0.0.1' || host === '[::1]';

/** The portal link in a message: on an allowed host, https (http only for a loopback development host). */
export function extractLink(m: Pick<MailboxMessage, 'text' | 'html'>, allowedHosts: readonly string[]): string | null {
  const found: string[] = [];
  for (const h of (m.html ?? '').matchAll(/href\s*=\s*["']([^"']+)["']/gi)) found.push(decodeEntities(h[1]!));
  for (const u of (m.text ?? '').matchAll(/https?:\/\/[^\s<>"')\]]+/gi)) found.push(u[0]);
  const ok = found.filter((raw) => {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      return false;
    }
    const host = u.hostname.toLowerCase();
    if (u.username || u.password) return false;
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && isLoopback(host))) return false;
    return allowedHosts.some((a) => host === a || host === `www.${a}` || host.endsWith(`.${a}`));
  });
  // Prefer a link that reads like a confirmation link; else the first one on the portal.
  return ok.find((u) => /verif|confirm|activat|valid|token|otp|code|link|continue|apply/i.test(new URL(u).pathname + new URL(u).search)) ?? ok[0] ?? null;
}

/**
 * The message for a filing's mailbox step: sent to `address`, received after `since` (minus clock skew), not
 * one of `exclude` (already used), holding what the step needs (a portal link or a code). The oldest match
 * wins: it is the one the portal sent for this step.
 */
export function pickMessages(
  messages: readonly MailboxMessage[],
  opts: { kind: MailboxStepKind; address: string; since: Date; allowedHosts: readonly string[]; exclude: ReadonlySet<string> },
): MailboxFind[] {
  const address = opts.address.trim().toLowerCase();
  const from = opts.since.getTime() - MAILBOX_CLOCK_SKEW_MS;
  return [...messages]
    .filter((m) => !opts.exclude.has(m.id) && m.receivedAt.getTime() >= from && m.to.some((x) => x.trim().toLowerCase() === address))
    .sort((a, b) => a.receivedAt.getTime() - b.receivedAt.getTime())
    .map((message) => ({ message, link: extractLink(message, opts.allowedHosts), code: extractCode(message) }))
    .filter((f) => (opts.kind === 'emailLink' ? !!f.link : !!f.code));
}

/** What a done step shows again: the message it was completed from, found by id. */
export function findById(messages: readonly MailboxMessage[], id: string, allowedHosts: readonly string[]): MailboxFind | null {
  const message = messages.find((m) => m.id === id);
  return message ? { message, link: extractLink(message, allowedHosts), code: extractCode(message) } : null;
}

function decodeEntities(s: string): string {
  return s.replace(/&amp;/g, '&').replace(/&#x2F;/gi, '/').replace(/&#47;/g, '/').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

export function htmlToText(html: string): string {
  return decodeEntities(html.replace(/<(br|\/p|\/div|\/tr|\/h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' '));
}
