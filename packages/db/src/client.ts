/**
 * The `Db` handle every service function takes as its first argument: connection pool, Drizzle, and the
 * injected dependencies (key wrapper, blind-index key, file store, country configs, clock).
 */
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import type { CountryConfig } from '@evisa/countries';
import type { FileStore } from '@evisa/core';
import { keyFromBase64, LocalKeyWrapper, type KeyWrapper } from '@evisa/core/server';
import { LocalDiskFileStore } from './localFileStore';
import * as schema from './schema';

/** Returns the config for a destination code (`getCountry` from @evisa/countries fits), or undefined. */
export type CountryResolver = (code: string) => CountryConfig | undefined;

export interface DbDeps {
  /** Wraps per-order data keys. `LocalKeyWrapper` in development; a KMS-backed one in production. */
  keyWrapper: KeyWrapper;
  /** 32-byte HMAC key for the passport blind index (PASSPORT_HMAC_KEY). */
  passportHmacKey: Uint8Array;
  fileStore: FileStore;
  countries: CountryResolver;
  /** Clock. Tests replace it. */
  now: () => Date;
}

export type Orm = NodePgDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Orm['transaction']>[0]>[0];

export interface Db {
  pool: pg.Pool;
  orm: Orm;
  deps: DbDeps;
  close(): Promise<void>;
}

export function createDb(opts: { connectionString: string; max?: number } & Omit<DbDeps, 'now'> & { now?: () => Date }): Db {
  const pool = new pg.Pool({ connectionString: opts.connectionString, max: opts.max ?? 10 });
  const { connectionString: _c, max: _m, ...deps } = opts;
  return { pool, orm: drizzle(pool, { schema }), deps: { ...deps, now: opts.now ?? (() => new Date()) }, close: () => pool.end() };
}

/**
 * Build a `Db` from environment variables (see .env.example): DATABASE_URL, ANSWERS_MASTER_KEY,
 * PASSPORT_HMAC_KEY, FILE_LINK_SIGNING_KEY, FILE_STORE_DIR. Uses the local key wrapper and local-disk store.
 * `fileBaseUrl` is the app route that serves signed links (it calls `LocalDiskFileStore.readSigned`).
 */
export function createDbFromEnv(opts: { countries: CountryResolver; fileBaseUrl: string; env?: Record<string, string | undefined> }): Db & { fileStore: LocalDiskFileStore } {
  const env = opts.env ?? process.env;
  const fileStore = new LocalDiskFileStore({
    dir: env.FILE_STORE_DIR ?? '.data/files',
    signingKey: keyFromBase64(env.FILE_LINK_SIGNING_KEY),
    baseUrl: opts.fileBaseUrl,
  });
  const db = createDb({
    connectionString: env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev',
    keyWrapper: LocalKeyWrapper.fromBase64(env.ANSWERS_MASTER_KEY),
    passportHmacKey: keyFromBase64(env.PASSPORT_HMAC_KEY),
    fileStore,
    countries: opts.countries,
  });
  return { ...db, fileStore };
}
