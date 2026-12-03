/**
 * Local-disk FileStore for development and tests. Files live under `dir` (FILE_STORE_DIR, default .data/files).
 * `signedUrl` returns `<baseUrl>?token=<signed token>`; the app serves that route with `readSigned(token)`,
 * which decrypts. Production uses a private S3-compatible bucket with storage-side encryption instead (or this
 * same envelope in front of it).
 *
 * Encryption at rest (Tal's decision, 2026-11-30): every file is sealed with AES-256-GCM before it touches the
 * disk, with a fresh random 12-byte IV per write. The file on disk is
 *
 *   "EVF1" | key-id length (1 byte) | key id (ASCII) | IV (12) | GCM tag (16) | ciphertext
 *
 * The additional authenticated data is "EVF1" + key id + the storage key, so a file copied to another key
 * (path), a changed key id, or any flipped byte is refused (`FileIntegrityError`), never served.
 * Keys come from the environment (FILE_ENCRYPTION_KEY, FILE_ENCRYPTION_KEY_ID, FILE_ENCRYPTION_OLD_KEYS; dev
 * values from scripts/dev-keys.mjs). The key id is written in the file header and in `documents.enc_key_id`,
 * so the key can rotate: new writes use the current key; older keys stay in the keyring for reading until
 * `pnpm --filter @evisa/db reencrypt-files` has rewritten their files.
 *
 * Files written before encryption existed (plain bytes, no "EVF1" header) are read only when
 * `legacyPlaintext: 'read'` is set (development default; refused in production). The re-encrypt script turns
 * them into sealed files.
 */
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { FileNotFoundError, type FileStore } from '@evisa/core';
import { signFileLink, verifyFileLink, type FileLinkVerification } from '@evisa/core/server';

const MAGIC = Buffer.from('EVF1', 'ascii');
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_ID = /^[A-Za-z0-9._-]{1,64}$/;

export interface FileEncryptionKeyring {
  /** Key id used for new writes. Must be in `keys`. */
  currentKeyId: string;
  /** Every key that may still be needed to read: current and older ones. 32 bytes each. */
  keys: Record<string, Uint8Array>;
}

export interface LocalDiskFileStoreOptions {
  dir: string;
  /** 32-byte key (FILE_LINK_SIGNING_KEY). */
  signingKey: Uint8Array;
  /** Route that serves signed links, e.g. `http://localhost:3001/files`. */
  baseUrl: string;
  /** Encryption keys (FILE_ENCRYPTION_KEY ...). Required: nothing is ever written in the clear. */
  encryption: FileEncryptionKeyring;
  /** 'read': serve files written before encryption (no header) as they are. Default 'refuse'. */
  legacyPlaintext?: 'read' | 'refuse';
  now?: () => Date;
}

/** A stored file failed authentication (tampered, wrong key, moved) or uses a key id the keyring lacks. */
export class FileIntegrityError extends Error {
  constructor(readonly reason: 'tampered' | 'unknown_key' | 'plaintext_refused') {
    super(`file_integrity_${reason}`);
    this.name = 'FileIntegrityError';
  }
}

/** What is on disk for a key: sealed with which key id, or legacy plain bytes. */
export type StoredFileInfo = { kind: 'sealed'; keyId: string } | { kind: 'plaintext' };

export class LocalDiskFileStore implements FileStore {
  readonly #root: string;
  readonly #keys: Map<string, Buffer>;
  readonly #current: string;
  constructor(private readonly opts: LocalDiskFileStoreOptions) {
    this.#root = resolve(opts.dir);
    const enc = opts.encryption;
    if (!enc || !enc.keys || !KEY_ID.test(enc.currentKeyId ?? '')) throw new Error('file_encryption_key_missing');
    this.#keys = new Map();
    for (const [id, key] of Object.entries(enc.keys)) {
      if (!KEY_ID.test(id)) throw new Error('file_encryption_key_id_invalid');
      if (!key || key.length !== 32) throw new Error('file_encryption_key_invalid');
      this.#keys.set(id, Buffer.from(key));
    }
    if (!this.#keys.has(enc.currentKeyId)) throw new Error('file_encryption_key_missing');
    this.#current = enc.currentKeyId;
  }

  /** Key id new writes are sealed with (stored in `documents.enc_key_id`). */
  get currentKeyId(): string {
    return this.#current;
  }

  #path(key: string): string {
    // Every segment starts with a letter or digit: no empty (`a//b`), `.` or `..` segments, so one file has one key.
    if (typeof key !== 'string' || key.length > 512 || !key.split('/').every((s) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s)) || key.includes('..')) throw new Error('invalid_storage_key');
    const p = resolve(join(this.#root, key));
    if (!p.startsWith(this.#root + sep)) throw new Error('invalid_storage_key');
    return p;
  }

  #aad(keyId: string, storageKey: string): Buffer {
    return Buffer.concat([MAGIC, Buffer.from(keyId, 'ascii'), Buffer.from([0]), Buffer.from(storageKey, 'utf8')]);
  }

  #seal(storageKey: string, plain: Uint8Array): Buffer {
    const id = Buffer.from(this.#current, 'ascii');
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv('aes-256-gcm', this.#keys.get(this.#current)!, iv);
    cipher.setAAD(this.#aad(this.#current, storageKey));
    const body = Buffer.concat([cipher.update(plain), cipher.final()]);
    return Buffer.concat([MAGIC, Buffer.from([id.length]), id, iv, cipher.getAuthTag(), body]);
  }

  #header(raw: Buffer): { keyId: string; offset: number } | null {
    if (raw.length < MAGIC.length + 1 || !raw.subarray(0, MAGIC.length).equals(MAGIC)) return null;
    const len = raw[MAGIC.length]!;
    const offset = MAGIC.length + 1 + len;
    if (len === 0 || raw.length < offset + IV_BYTES + TAG_BYTES) throw new FileIntegrityError('tampered');
    const keyId = raw.subarray(MAGIC.length + 1, offset).toString('ascii');
    if (!KEY_ID.test(keyId)) throw new FileIntegrityError('tampered');
    return { keyId, offset };
  }

  #open(storageKey: string, raw: Buffer): Uint8Array {
    const h = this.#header(raw);
    if (!h) {
      if (this.opts.legacyPlaintext === 'read') return new Uint8Array(raw);
      throw new FileIntegrityError('plaintext_refused');
    }
    const key = this.#keys.get(h.keyId);
    if (!key) throw new FileIntegrityError('unknown_key');
    const iv = raw.subarray(h.offset, h.offset + IV_BYTES);
    const tag = raw.subarray(h.offset + IV_BYTES, h.offset + IV_BYTES + TAG_BYTES);
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAAD(this.#aad(h.keyId, storageKey));
      decipher.setAuthTag(tag);
      return new Uint8Array(Buffer.concat([decipher.update(raw.subarray(h.offset + IV_BYTES + TAG_BYTES)), decipher.final()]));
    } catch {
      throw new FileIntegrityError('tampered');
    }
  }

  async #raw(key: string): Promise<Buffer> {
    try {
      return await readFile(this.#path(key));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') throw new FileNotFoundError();
      throw e;
    }
  }

  async put(key: string, bytes: Uint8Array): Promise<void> {
    const p = this.#path(key);
    await mkdir(dirname(p), { recursive: true, mode: 0o700 });
    // Write then rename, so a reader never sees half a sealed file.
    const tmp = `${p}.${randomBytes(6).toString('hex')}.tmp`;
    await writeFile(tmp, this.#seal(key, bytes), { mode: 0o600 });
    await rename(tmp, p);
  }

  /** The decrypted bytes, exactly as written. Rejects `FileNotFoundError` or `FileIntegrityError`. */
  async get(key: string): Promise<Uint8Array> {
    return this.#open(key, await this.#raw(key));
  }

  async delete(key: string): Promise<void> {
    await rm(this.#path(key), { force: true });
  }

  /** How a stored file is held (for the re-encrypt script and tests). No bytes are returned. */
  async inspect(key: string): Promise<StoredFileInfo> {
    const h = this.#header(await this.#raw(key));
    return h ? { kind: 'sealed', keyId: h.keyId } : { kind: 'plaintext' };
  }

  /**
   * Re-seal one file with the current key: a legacy plaintext file (always readable here, whatever
   * `legacyPlaintext` says) or one sealed with an older key. Returns what it did.
   */
  async reencrypt(key: string): Promise<'sealed_plaintext' | 'rotated' | 'current'> {
    const raw = await this.#raw(key);
    const h = this.#header(raw);
    if (h && h.keyId === this.#current) {
      this.#open(key, raw); // still authenticate it
      return 'current';
    }
    const plain = h ? this.#open(key, raw) : new Uint8Array(raw);
    await this.put(key, plain);
    return h ? 'rotated' : 'sealed_plaintext';
  }

  async signedUrl(key: string, o: { expiresInSeconds: number; contentType?: string }): Promise<string> {
    this.#path(key);
    const { token } = signFileLink(this.opts.signingKey, { key, expiresInSeconds: o.expiresInSeconds, contentType: o.contentType, now: this.opts.now?.() });
    return `${this.opts.baseUrl}?token=${encodeURIComponent(token)}`;
  }

  /** Check a token from a signed link. */
  verify(token: string): FileLinkVerification {
    return verifyFileLink(this.opts.signingKey, token, this.opts.now?.() ?? new Date());
  }

  /** For the app's file route: the decrypted bytes behind a signed link, or the reason it is refused. */
  async readSigned(token: string): Promise<{ ok: true; bytes: Uint8Array; contentType?: string } | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' | 'not_found' | 'integrity' }> {
    const v = this.verify(token);
    if (!v.ok) return v;
    try {
      return { ok: true, bytes: await this.get(v.claims.key), contentType: v.claims.contentType };
    } catch (e) {
      if (e instanceof FileNotFoundError) return { ok: false, reason: 'not_found' };
      if (e instanceof FileIntegrityError) return { ok: false, reason: 'integrity' };
      throw e;
    }
  }
}

/**
 * The keyring from environment variables:
 *   FILE_ENCRYPTION_KEY       32 bytes, base64: the current key (required)
 *   FILE_ENCRYPTION_KEY_ID    its id (default "k1")
 *   FILE_ENCRYPTION_OLD_KEYS  older keys still needed for reading: "id:base64,id:base64" (optional)
 */
export function fileKeyringFromEnv(env: Record<string, string | undefined>): FileEncryptionKeyring {
  const decode = (v: string | undefined, what: string): Uint8Array => {
    const b = Buffer.from((v ?? '').trim(), 'base64');
    if (b.length !== 32) throw new Error(`${what} must be 32 bytes, base64. Run "node scripts/dev-keys.mjs" for a dev value.`);
    return b;
  };
  const currentKeyId = (env.FILE_ENCRYPTION_KEY_ID ?? 'k1').trim() || 'k1';
  const keys: Record<string, Uint8Array> = {};
  for (const pair of (env.FILE_ENCRYPTION_OLD_KEYS ?? '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const at = pair.indexOf(':');
    if (at <= 0) throw new Error('FILE_ENCRYPTION_OLD_KEYS must be "id:base64,id:base64"');
    keys[pair.slice(0, at)] = decode(pair.slice(at + 1), `FILE_ENCRYPTION_OLD_KEYS (${pair.slice(0, at)})`);
  }
  keys[currentKeyId] = decode(env.FILE_ENCRYPTION_KEY, 'FILE_ENCRYPTION_KEY');
  return { currentKeyId, keys };
}
