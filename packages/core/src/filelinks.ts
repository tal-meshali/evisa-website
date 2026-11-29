/**
 * HMAC-signed short-lived file links (server only). A token carries the storage key and an expiry and is
 * useless after it expires or if any character changes. Used by the local-disk file store; an S3 store
 * uses the bucket's own presigned URLs instead.
 */
import { hmacSha256, safeEqual } from './crypto';

export interface FileLinkClaims {
  /** Storage key of the object. */
  key: string;
  /** Expiry, seconds since the epoch. */
  exp: number;
  contentType?: string;
}

const b64u = (b: Uint8Array | string): string => Buffer.from(b).toString('base64url');

export function signFileLink(signingKey: Uint8Array, input: { key: string; expiresInSeconds: number; contentType?: string; now?: Date }): { token: string; expiresAt: Date } {
  if (signingKey.length < 32) throw new Error('bad_key');
  const nowMs = (input.now ?? new Date()).getTime();
  const exp = Math.floor(nowMs / 1000) + input.expiresInSeconds;
  const claims: FileLinkClaims = { key: input.key, exp, ...(input.contentType ? { contentType: input.contentType } : {}) };
  const body = b64u(JSON.stringify(claims));
  return { token: `${body}.${b64u(hmacSha256(signingKey, `filelink:v1:${body}`))}`, expiresAt: new Date(exp * 1000) };
}

export type FileLinkVerification = { ok: true; claims: FileLinkClaims } | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' };

export function verifyFileLink(signingKey: Uint8Array, token: string, now: Date = new Date()): FileLinkVerification {
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: 'malformed' };
  const [body, sig] = parts as [string, string];
  const expected = hmacSha256(signingKey, `filelink:v1:${body}`);
  if (!safeEqual(expected, Buffer.from(sig, 'base64url'))) return { ok: false, reason: 'bad_signature' };
  let claims: FileLinkClaims;
  try {
    claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as FileLinkClaims;
  } catch {
    return { ok: false, reason: 'malformed' };
  }
  if (typeof claims.key !== 'string' || typeof claims.exp !== 'number') return { ok: false, reason: 'malformed' };
  if (now.getTime() >= claims.exp * 1000) return { ok: false, reason: 'expired' };
  return { ok: true, claims };
}
