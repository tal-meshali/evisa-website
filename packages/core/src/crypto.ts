/**
 * Server-only crypto helpers (node:crypto). Import from `@evisa/core/server`, never from client code.
 *
 * Envelope encryption for answers: each order has its own 32-byte data key; the data key is stored wrapped
 * by a master key. `KeyWrapper` is the seam where a managed KMS replaces the local master key.
 */
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const VERSION = 1;
const IV_LEN = 12;
const TAG_LEN = 16;

export class CryptoError extends Error {
  constructor(public code: 'bad_key' | 'bad_format' | 'decrypt_failed') {
    super(code);
    this.name = 'CryptoError';
  }
}

/** Parse a base64 32-byte key (as printed by scripts/dev-keys.mjs). */
export function keyFromBase64(b64: string | undefined): Buffer {
  const key = Buffer.from(b64 ?? '', 'base64');
  if (key.length !== 32) throw new CryptoError('bad_key');
  return key;
}

export const generateDataKey = (): Buffer => randomBytes(32);

/** AES-256-GCM. Output: 1 version byte | 12-byte IV | 16-byte tag | ciphertext. `aad` binds the blob to its row. */
export function encryptBytes(key: Uint8Array, plaintext: Uint8Array, aad: string): Buffer {
  if (key.length !== 32) throw new CryptoError('bad_key');
  const iv = randomBytes(IV_LEN);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(aad, 'utf8'));
  const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cipher.getAuthTag(), ct]);
}

/** Throws `CryptoError('decrypt_failed')` when the blob, key or `aad` is not the one used to encrypt. */
export function decryptBytes(key: Uint8Array, blob: Uint8Array, aad: string): Buffer {
  if (key.length !== 32) throw new CryptoError('bad_key');
  const buf = Buffer.from(blob);
  if (buf.length < 1 + IV_LEN + TAG_LEN || buf[0] !== VERSION) throw new CryptoError('bad_format');
  const iv = buf.subarray(1, 1 + IV_LEN);
  const tag = buf.subarray(1 + IV_LEN, 1 + IV_LEN + TAG_LEN);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAAD(Buffer.from(aad, 'utf8'));
  decipher.setAuthTag(tag);
  try {
    return Buffer.concat([decipher.update(buf.subarray(1 + IV_LEN + TAG_LEN)), decipher.final()]);
  } catch {
    throw new CryptoError('decrypt_failed');
  }
}

export const encryptJson = (key: Uint8Array, value: unknown, aad: string): Buffer =>
  encryptBytes(key, Buffer.from(JSON.stringify(value), 'utf8'), aad);

export function decryptJson<T = unknown>(key: Uint8Array, blob: Uint8Array, aad: string): T {
  return JSON.parse(decryptBytes(key, blob, aad).toString('utf8')) as T;
}

/** Wraps and unwraps per-order data keys. `context` (the order id) is authenticated, so a wrapped key cannot be moved to another order. */
export interface KeyWrapper {
  wrap(dataKey: Uint8Array, context: string): Promise<Uint8Array>;
  unwrap(wrapped: Uint8Array, context: string): Promise<Uint8Array>;
}

/** Master key held in process memory (from `ANSWERS_MASTER_KEY`). Development and tests; production uses a KMS-backed wrapper. */
export class LocalKeyWrapper implements KeyWrapper {
  readonly #master: Buffer;
  constructor(masterKey: Uint8Array) {
    if (masterKey.length !== 32) throw new CryptoError('bad_key');
    this.#master = Buffer.from(masterKey);
  }
  static fromBase64(b64: string | undefined): LocalKeyWrapper {
    return new LocalKeyWrapper(keyFromBase64(b64));
  }
  async wrap(dataKey: Uint8Array, context: string): Promise<Uint8Array> {
    return encryptBytes(this.#master, dataKey, `dek:${context}`);
  }
  async unwrap(wrapped: Uint8Array, context: string): Promise<Uint8Array> {
    return decryptBytes(this.#master, wrapped, `dek:${context}`);
  }
}

/** Passport number as compared for search: upper case, letters and digits only. */
export const normalizePassportNumber = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/**
 * Keyed hash (HMAC-SHA-256, hex) of a passport number for exact-match search. Not reversible without the key;
 * the same number always gives the same index.
 */
export function blindIndex(hmacKey: Uint8Array, passportNumber: string): string {
  if (hmacKey.length < 32) throw new CryptoError('bad_key');
  return createHmac('sha256', hmacKey).update('passport:v1:').update(normalizePassportNumber(passportNumber)).digest('hex');
}

export const sha256Hex = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

export function hmacSha256(key: Uint8Array, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

export function safeEqual(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}
