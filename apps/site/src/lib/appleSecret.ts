/**
 * Apple's "client secret" is not a fixed string: it is a short JWT (ES256) the site signs with the private key
 * from the Apple Developer account (Keys → "Sign in with Apple"), at most six months valid. Signed here with
 * node:crypto at start-up; `auth()` builds a new one before it gets old (lib/auth.ts).
 */
import { createPrivateKey, sign } from 'node:crypto';

export const APPLE_SECRET_SECONDS = 150 * 24 * 60 * 60;

const b64url = (data: Buffer | string) => Buffer.from(data).toString('base64url');

/** `privateKey` is the .p8 file's PEM text; escaped "\n" (one-line env values) are turned back into newlines. */
export function appleClientSecret(input: { teamId: string; keyId: string; clientId: string; privateKey: string }, now = Date.now()): string {
  const pem = input.privateKey.includes('\\n') ? input.privateKey.replace(/\\n/g, '\n') : input.privateKey;
  const iat = Math.floor(now / 1000);
  const header = { alg: 'ES256', kid: input.keyId, typ: 'JWT' };
  const claims = { iss: input.teamId, iat, exp: iat + APPLE_SECRET_SECONDS, aud: 'https://appleid.apple.com', sub: input.clientId };
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  const signature = sign('sha256', Buffer.from(signingInput), { key: createPrivateKey(pem), dsaEncoding: 'ieee-p1363' });
  return `${signingInput}.${b64url(signature)}`;
}
