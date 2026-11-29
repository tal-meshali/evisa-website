import { createHmac, timingSafeEqual } from 'node:crypto';
import { WebhookVerificationError, readHeader, type WebhookHeaders } from './gateway.ts';

export const STUB_SIGNATURE_HEADER = 'x-evisa-stub-signature';
export const DEFAULT_TOLERANCE_SECONDS = 300;

function hmacHex(secret: string, timestamp: number, rawBody: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${rawBody}`, 'utf8').digest('hex');
}

/** Builds the header value `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<rawBody>">`. */
export function signWebhook(secret: string, rawBody: string, at: Date): string {
  const t = Math.floor(at.getTime() / 1000);
  return `t=${t},v1=${hmacHex(secret, t, rawBody)}`;
}

export function bodyToString(rawBody: string | Uint8Array): string {
  return typeof rawBody === 'string' ? rawBody : new TextDecoder('utf-8').decode(rawBody);
}

/**
 * Checks presence, timestamp window (both directions) and signature, in that order.
 * Returns the signed timestamp in unix seconds. Throws `WebhookVerificationError` otherwise.
 */
export function verifyWebhookSignature(opts: {
  secret: string;
  rawBody: string;
  headers: WebhookHeaders;
  now: Date;
  toleranceSeconds?: number;
}): number {
  const header = readHeader(opts.headers, STUB_SIGNATURE_HEADER);
  if (!header) throw new WebhookVerificationError('missing_signature', 'webhook has no signature header');
  const match = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(header.trim());
  if (!match) throw new WebhookVerificationError('malformed_signature', 'webhook signature header is malformed');
  const timestamp = Number(match[1]);
  const tolerance = opts.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS;
  const nowSeconds = Math.floor(opts.now.getTime() / 1000);
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    throw new WebhookVerificationError('stale_timestamp', 'webhook timestamp is outside the accepted window');
  }
  const expected = Buffer.from(hmacHex(opts.secret, timestamp, opts.rawBody), 'hex');
  const given = Buffer.from(match[2]!, 'hex');
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
    throw new WebhookVerificationError('bad_signature', 'webhook signature does not match');
  }
  return timestamp;
}
