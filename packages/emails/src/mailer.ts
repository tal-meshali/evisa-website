import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EMAIL_KINDS, type EmailKind, type RenderedEmail } from './types';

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
  if (/^[\x20-\x7e]*$/.test(value)) return value;
  // An encoded word may be 75 characters long: a Hebrew subject takes several, split between characters.
  const words: string[] = [''];
  for (const char of value) {
    if (Buffer.byteLength(words.at(-1)! + char, 'utf8') > 45) words.push('');
    words[words.length - 1] += char;
  }
  return words.map((word) => `=?UTF-8?B?${Buffer.from(word, 'utf8').toString('base64')}?=`).join('\r\n ');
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
    ...(message.locale ? [`Content-Language: ${message.locale}`] : []),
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

export interface DevTransportOptions {
  /** The runtime environment name. Default `process.env.NODE_ENV`. Dev transports run only in `development` or `test`. */
  nodeEnv?: string;
  /** Explicit override (`MAIL_ALLOW_DEV_TRANSPORT=1`). With it, no email is delivered to anyone: use it for a staging demo only. */
  allowOutsideDevelopment?: boolean;
}

/**
 * Fail closed: a dev transport delivers nothing and keeps sign-in codes and links in clear text, so it is
 * allowed only when the environment is exactly `development` or `test`, or on explicit override.
 */
export function assertDevTransportAllowed(transport: string, options: DevTransportOptions = {}): void {
  const nodeEnv = 'nodeEnv' in options ? options.nodeEnv : process.env.NODE_ENV;
  if (nodeEnv === 'development' || nodeEnv === 'test' || options.allowOutsideDevelopment === true) return;
  throw new Error(
    `The "${transport}" mail transport is refused: NODE_ENV is ${nodeEnv === undefined ? 'not set' : `"${nodeEnv}"`}, and dev transports run only when it is exactly "development" or "test". ` +
      'They deliver no email and store sign-in codes in clear text. Set MAIL_ALLOW_DEV_TRANSPORT=1 only for a staging demo.',
  );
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
  private readonly now: () => Date;
  constructor(
    private readonly dir: string,
    options: DevTransportOptions & { now?: () => Date } = {},
  ) {
    assertDevTransportAllowed('file', options);
    this.now = options.now ?? (() => new Date());
  }
  async send(message: OutgoingEmail): Promise<SendResult> {
    checkAddressing(message);
    const at = this.now();
    this.seq += 1;
    const stamp = at.toISOString().replace(/[-:.]/g, '');
    const kind = message.kind && EMAIL_KINDS.includes(message.kind) ? message.kind : 'email';
    const id = `${stamp}-${process.pid}-${String(this.seq).padStart(4, '0')}-${kind}`;
    await mkdir(this.dir, { recursive: true });
    await writeFile(join(this.dir, `${id}.eml`), toEml(message, id, at), 'utf8');
    await writeFile(join(this.dir, `${id}.json`), JSON.stringify({ id, sentAt: at.toISOString(), ...message }, null, 2), 'utf8');
    return { id };
  }
}

/** Dev transport: prints the text version. Development only: it prints sign-in codes and links. */
export class ConsoleMailer implements Mailer {
  private seq = 0;
  private readonly log: (line: string) => void;
  constructor(options: DevTransportOptions & { log?: (line: string) => void } = {}) {
    assertDevTransportAllowed('console', options);
    this.log = options.log ?? ((line) => console.log(line));
  }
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
  /** Must be `development` or `test` for any of the dev transports. */
  NODE_ENV?: string;
  /** `1` allows a dev transport in any other environment. No email is delivered: staging demo only. */
  MAIL_ALLOW_DEV_TRANSPORT?: string;
  [key: string]: string | undefined;
}

/**
 * Builds the dev mailer named by `MAIL_TRANSPORT`. There is no production transport: the provider is not
 * chosen. Fails closed: throws unless `NODE_ENV` is exactly `development` or `test`, or
 * `MAIL_ALLOW_DEV_TRANSPORT=1`.
 */
export function createMailer(env: MailerEnv): Mailer {
  const transport = (env.MAIL_TRANSPORT ?? 'file').trim().toLowerCase();
  const guard: DevTransportOptions = { nodeEnv: env.NODE_ENV, allowOutsideDevelopment: env.MAIL_ALLOW_DEV_TRANSPORT === '1' };
  if (transport !== 'file' && transport !== 'console' && transport !== 'memory') {
    throw new Error(`Mail transport "${transport}" is not configured: the email provider is not chosen. Use file, console or memory.`);
  }
  assertDevTransportAllowed(transport, guard);
  if (transport === 'file') return new FileMailer(env.MAIL_OUTBOX_DIR ?? '.data/outbox', guard);
  if (transport === 'console') return new ConsoleMailer(guard);
  return new MemoryMailer();
}
