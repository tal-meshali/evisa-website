import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { EmailKind, RenderedEmail } from './types';

export interface OutgoingEmail extends RenderedEmail {
  to: string;
  /** For example `"Discovery Visas (placeholder) <support@example.test>"`. */
  from: string;
  kind?: EmailKind;
  orderPublicNo?: string;
}

export interface SendResult {
  id: string;
}

export interface Mailer {
  send(message: OutgoingEmail): Promise<SendResult>;
}

function checkAddressing(message: OutgoingEmail) {
  for (const [field, value] of [['to', message.to], ['from', message.from], ['subject', message.subject]] as const) {
    if (!value || /[\r\n]/.test(value)) throw new Error(`Email "${field}" is empty or contains a line break`);
  }
}

function encodeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

function base64Lines(value: string): string {
  return (Buffer.from(value, 'utf8').toString('base64').match(/.{1,76}/g) ?? []).join('\r\n');
}

/** Builds an RFC 822 message with text and HTML alternatives. */
export function toEml(message: OutgoingEmail, id: string, date: Date): string {
  const boundary = `evisa-${id}`;
  const host = /@([A-Za-z0-9.-]+)>?\s*$/.exec(message.from)?.[1] ?? 'localhost';
  const from = message.from.replace(/^(.*?)(\s*<[^>]+>)$/, (_, name: string, addr: string) => `${encodeHeader(name)}${addr}`);
  return [
    `Message-ID: <${id}@${host}>`,
    `Date: ${date.toUTCString()}`,
    `From: ${from}`,
    `To: ${message.to}`,
    `Subject: ${encodeHeader(message.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ...(message.kind ? [`X-Evisa-Email-Kind: ${message.kind}`] : []),
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(message.text),
    `--${boundary}`,
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    base64Lines(message.html),
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

/** Keeps sent mail in memory. For tests. */
export class MemoryMailer implements Mailer {
  readonly sent: (OutgoingEmail & { id: string })[] = [];
  async send(message: OutgoingEmail): Promise<SendResult> {
    checkAddressing(message);
    const id = `mem-${this.sent.length + 1}`;
    this.sent.push({ ...message, id });
    return { id };
  }
  last(): (OutgoingEmail & { id: string }) | undefined {
    return this.sent.at(-1);
  }
  clear() {
    this.sent.length = 0;
  }
}

/**
 * Dev transport: writes `<id>.eml` and `<id>.json` into an outbox directory. Nothing leaves the machine.
 * The outbox holds sign-in codes and links, so it is for local development only.
 */
export class FileMailer implements Mailer {
  private seq = 0;
  constructor(
    private readonly dir: string,
    private readonly now: () => Date = () => new Date(),
  ) {}
  async send(message: OutgoingEmail): Promise<SendResult> {
    checkAddressing(message);
    const at = this.now();
    this.seq += 1;
    const stamp = at.toISOString().replace(/[-:.]/g, '');
    const id = `${stamp}-${process.pid}-${String(this.seq).padStart(4, '0')}-${message.kind ?? 'email'}`;
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, `${id}.eml`), toEml(message, id, at), 'utf8');
    await writeFile(join(this.dir, `${id}.json`), JSON.stringify({ id, sentAt: at.toISOString(), ...message }, null, 2), 'utf8');
    return { id };
  }
}

/** Dev transport: prints the text version. Development only: it prints sign-in codes and links. */
export class ConsoleMailer implements Mailer {
  private seq = 0;
  constructor(private readonly log: (line: string) => void = (line) => console.log(line)) {}
  async send(message: OutgoingEmail): Promise<SendResult> {
    checkAddressing(message);
    this.seq += 1;
    const id = `console-${this.seq}`;
    this.log(
      [`--- email ${id}${message.kind ? ` (${message.kind})` : ''} ---`, `From: ${message.from}`, `To: ${message.to}`, `Subject: ${message.subject}`, '', message.text, '--- end ---'].join('\n'),
    );
    return { id };
  }
}

export interface MailerEnv {
  /** `file` (default), `console` or `memory`. A real provider is not chosen yet. */
  MAIL_TRANSPORT?: string;
  /** Outbox directory for the file transport. Default `.data/outbox`. */
  MAIL_OUTBOX_DIR?: string;
  NODE_ENV?: string;
  [key: string]: string | undefined;
}

/** Builds the dev mailer named by `MAIL_TRANSPORT`. There is no production transport: the provider is not chosen. */
export function createMailer(env: MailerEnv): Mailer {
  const transport = (env.MAIL_TRANSPORT ?? 'file').trim().toLowerCase();
  if (transport === 'file') return new FileMailer(env.MAIL_OUTBOX_DIR ?? '.data/outbox');
  if (transport === 'console') return new ConsoleMailer();
  if (transport === 'memory') return new MemoryMailer();
  throw new Error(`Mail transport "${transport}" is not configured: the email provider is not chosen. Use file, console or memory.`);
}
