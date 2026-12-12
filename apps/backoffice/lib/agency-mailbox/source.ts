/**
 * Where the back office reads the agency mailbox. Server only. Two sources, from the environment:
 *
 *   BO_AGENCY_MAILBOX_IMAP_HOST (+ _PORT, _USER, _PASSWORD, _SECURE, _FOLDER)   the real mailbox, over IMAP (TLS)
 *   BO_AGENCY_MAILBOX_DIR                                                       a folder of .eml files (development
 *                                                                               and tests; refused in production)
 *
 * Neither set: the reader is off and a person ticks the mailbox steps (the panel says so). Messages are read,
 * never moved, flagged or deleted. Nothing read here is logged or stored, apart from the Message-ID a step is
 * completed from.
 */
import 'server-only';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { resolveDataDir } from '@evisa/db/data-dir';
import { simpleParser, type AddressObject, type ParsedMail } from 'mailparser';
import type { MailboxMessage } from './extract';

const env = process.env;

export type MailboxSourceKind = 'imap' | 'dir';

export interface MailboxSource {
  kind: MailboxSourceKind;
  /** Messages received on or after `since` (the newest `limit`). */
  read(since: Date, limit?: number): Promise<MailboxMessage[]>;
}

export function mailboxSource(): MailboxSource | null {
  const host = (env.BO_AGENCY_MAILBOX_IMAP_HOST ?? '').trim();
  if (host) return imapSource(host);
  const dir = (env.BO_AGENCY_MAILBOX_DIR ?? '').trim();
  if (dir && env.NODE_ENV !== 'production') return dirSource(resolveDataDir(dir, dir)); // relative = repo root (packages/db/src/dataDir.ts)
  return null;
}

const addresses = (a: AddressObject | AddressObject[] | undefined): string[] =>
  (Array.isArray(a) ? a : a ? [a] : []).flatMap((x) => x.value.map((v) => (v.address ?? '').toLowerCase())).filter(Boolean);

function toMessage(p: ParsedMail, fallbackId: string, fallbackDate: Date): MailboxMessage {
  return {
    id: (p.messageId ?? '').trim() || fallbackId,
    receivedAt: p.date ?? fallbackDate,
    to: [...addresses(p.to), ...addresses(p.cc)],
    from: addresses(p.from)[0] ?? '',
    subject: p.subject ?? '',
    text: p.text ?? '',
    html: typeof p.html === 'string' ? p.html : null,
    attachments: (p.attachments ?? [])
      .filter((a) => /^(application\/pdf|image\/(jpeg|png))$/i.test(a.contentType ?? '') && a.content.byteLength <= 10 * 1024 * 1024)
      .map((a) => ({ filename: a.filename ?? '', mime: a.contentType.toLowerCase(), bytes: new Uint8Array(a.content) })),
  };
}

function dirSource(dir: string): MailboxSource {
  return {
    kind: 'dir',
    async read(since, limit = 50) {
      let names: string[];
      try {
        names = (await readdir(dir)).filter((n) => n.toLowerCase().endsWith('.eml'));
      } catch {
        return [];
      }
      const out: MailboxMessage[] = [];
      for (const name of names) {
        const path = join(dir, name);
        const st = await stat(path);
        if (st.mtime.getTime() < since.getTime() - 24 * 3600_000) continue;
        const parsed = await simpleParser(await readFile(path));
        out.push(toMessage(parsed, `<file:${name}>`, st.mtime));
      }
      return out.filter((m) => m.receivedAt >= since).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime()).slice(0, limit);
    },
  };
}

function imapSource(host: string): MailboxSource {
  return {
    kind: 'imap',
    async read(since, limit = 50) {
      const { ImapFlow } = await import('imapflow');
      const client = new ImapFlow({
        host,
        port: Number(env.BO_AGENCY_MAILBOX_IMAP_PORT ?? 993),
        secure: (env.BO_AGENCY_MAILBOX_IMAP_SECURE ?? '1') !== '0',
        auth: { user: env.BO_AGENCY_MAILBOX_IMAP_USER ?? '', pass: env.BO_AGENCY_MAILBOX_IMAP_PASSWORD ?? '' },
        logger: false,
      });
      await client.connect();
      const out: MailboxMessage[] = [];
      try {
        const lock = await client.getMailboxLock(env.BO_AGENCY_MAILBOX_IMAP_FOLDER || 'INBOX', { readOnly: true });
        try {
          // IMAP SINCE is a date (no time); the exact time is filtered below.
          const uids = (await client.search({ since: new Date(since.getTime() - 24 * 3600_000) }, { uid: true })) || [];
          const latest = uids.slice(-limit);
          if (latest.length) {
            for await (const msg of client.fetch(latest, { source: true, internalDate: true, uid: true }, { uid: true })) {
              if (!msg.source) continue;
              const internal = msg.internalDate instanceof Date ? msg.internalDate : new Date(msg.internalDate ?? Date.now());
              const m = toMessage(await simpleParser(msg.source), `<uid:${msg.uid}@${host}>`, internal);
              // The server's receive time is the one to trust, not the sender's Date header.
              out.push({ ...m, receivedAt: internal });
            }
          }
        } finally {
          lock.release();
        }
      } finally {
        await client.logout().catch(() => undefined);
      }
      return out.filter((m) => m.receivedAt >= since).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
    },
  };
}
