/**
 * Private file storage contract. Implementations: local disk for development (@evisa/db),
 * an S3-compatible private bucket with storage-side encryption in production.
 * Keys are opaque paths made of ids (never names or passport numbers).
 */
export interface FileStore {
  /** Store bytes under `key`, replacing any previous object. */
  put(key: string, bytes: Uint8Array, opts?: { contentType?: string }): Promise<void>;
  /** Read the stored bytes exactly as written. Rejects with `FileNotFoundError` when missing. */
  get(key: string): Promise<Uint8Array>;
  /** Remove the object. Resolves when it is already gone. */
  delete(key: string): Promise<void>;
  /** A link that lets its holder read the object until it expires. */
  signedUrl(key: string, opts: { expiresInSeconds: number; contentType?: string }): Promise<string>;
}

export class FileNotFoundError extends Error {
  constructor() {
    super('file_not_found');
    this.name = 'FileNotFoundError';
  }
}
