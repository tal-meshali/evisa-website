import { createHmac, timingSafeEqual } from 'node:crypto';
import { WebhookVerificationError, readSingleHeader, type WebhookHeaders } from './gateway';

export const STUB_SIGNATURE_HEADER = 'x-evisa-stub-signature';
export const DEFAULT_TOLERANCE_SECONDS = 300;

function toBytes(rawBody: string | Uint8Array): Uint8Array {
  return typeof rawBody === 'string' ? Buffer.from(rawBody, 'utf8') : rawBody;
}

/** HMAC over the exact bytes received: `"<t>."` followed by the body bytes. */
function hmac(secret: string, timestamp: number, body: Uint8Array): Buffer {
  return createHmac('sha256', secret).update(`${timestamp}.`, 'utf8').update(body).digest();
}

/** Builds the header value `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<rawBody>">`. */
export function signWebhook(secret: string, rawBody: string | Uint8Array, at: Date): string {
  const t = Math.floor(at.getTime() / 1000);
  return `t=${t},v1=${hmac(secret, t, toBytes(rawBody)).toString('hex')}`;
}

/** Decodes a body strictly: invalid UTF-8 is refused instead of being replaced. */
export function bodyToString(rawBody: string | Uint8Array): string {
  if (typeof rawBody === 'string') return rawBody;
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(rawBody);
  } catch {
    throw new WebhookVerificationError('malformed_payload', 'webhook body is not valid UTF-8');
  }
}

/**
 * Checks presence (exactly one header), timestamp window (both directions) and signature, in that order.
 * The signature is computed over the raw bytes. Returns the signed timestamp in unix seconds.
 */
export function verifyWebhookSignature(opts: {
  secret: string;
  rawBody: string | Uint8Array;
  headers: WebhookHeaders;
  now: Date;
  toleranceSeconds?: number;
}): number {
  const header = readSingleHeader(opts.headers, STUB_SIGNATURE_HEADER);
  if (!header) throw new WebhookVerificationError('missing_signature', 'webhook has no signature header');
  if (header === 'multiple') throw new WebhookVerificationError('malformed_signature', 'webhook has more than one signature header');
  const match = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(header.trim());
  if (!match) throw new WebhookVerificationError('malformed_signature', 'webhook signature header is malformed');
  const timestamp = Number(match[1]);
  const tolerance = opts.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS;
  const nowSeconds = Math.floor(opts.now.getTime() / 1000);
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    throw new WebhookVerificationError('stale_timestamp', 'webhook timestamp is outside the accepted window');
  }
  const expected = hmac(opts.secret, timestamp, toBytes(opts.rawBody));
  const given = Buffer.from(match[2]!, 'hex');
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    throw new WebhookVerificationError('bad_signature', 'webhook signature does not match');
  }
  return timestamp;
}
