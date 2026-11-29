/**
 * Local-disk FileStore for development and tests. Files live under `dir` (FILE_STORE_DIR, default .data/files).
 * `signedUrl` returns `<baseUrl>?token=<signed token>`; the app serves that route with `readSigned(token)`.
 * Production uses a private S3-compatible bucket with storage-side encryption instead.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { FileNotFoundError, type FileStore } from '@evisa/core';
import { signFileLink, verifyFileLink, type FileLinkVerification } from '@evisa/core/server';

export interface LocalDiskFileStoreOptions {
  dir: string;
  /** 32-byte key (FILE_LINK_SIGNING_KEY). */
  signingKey: Uint8Array;
  /** Route that serves signed links, e.g. `http://localhost:3001/files`. */
  baseUrl: string;
  now?: () => Date;
}

export class LocalDiskFileStore implements FileStore {
  readonly #root: string;
  constructor(private readonly opts: LocalDiskFileStoreOptions) {
    this.#root = resolve(opts.dir);
  }

  #path(key: string): string {
    // Every segment starts with a letter or digit: no empty (`a//b`), `.` or `..` segments, so one file has one key.
    if (typeof key !== 'string' || key.length > 512 || !key.split('/').every((s) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(s)) || key.includes('..')) throw new Error('invalid_storage_key');
    const p = resolve(join(this.#root, key));
    if (!p.startsWith(this.#root + sep)) throw new Error('invalid_storage_key');
    return p;
  }

  async put(key: string, bytes: Uint8Array): Promise<void> {
    const p = this.#path(key);
    await mkdir(dirname(p), { recursive: true });
    await writeFile(p, bytes, { mode: 0o600 });
  }

  async get(key: string): Promise<Uint8Array> {
    try {
      return new Uint8Array(await readFile(this.#path(key)));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') throw new FileNotFoundError();
      throw e;
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.#path(key), { force: true });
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

  /** For the app's file route: the bytes behind a signed link, or the reason it is refused. */
  async readSigned(token: string): Promise<{ ok: true; bytes: Uint8Array; contentType?: string } | { ok: false; reason: 'malformed' | 'bad_signature' | 'expired' | 'not_found' }> {
    const v = this.verify(token);
    if (!v.ok) return v;
    try {
      return { ok: true, bytes: await this.get(v.claims.key), contentType: v.claims.contentType };
    } catch (e) {
      if (e instanceof FileNotFoundError) return { ok: false, reason: 'not_found' };
      throw e;
    }
  }
}
