/**
 * The `Db` handle every service function takes as its first argument: connection pool, Drizzle, and the
 * injected dependencies (key wrapper, blind-index key, file store, country configs, clock).
 */
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { getCountry, getCountryVersion, type CountryConfig } from '@evisa/countries';
import type { FileStore } from '@evisa/core';
import { keyFromBase64, LocalKeyWrapper, type KeyWrapper } from '@evisa/core/server';
import { resolveDataDir } from './dataDir';
import { fileKeyringFromEnv, LocalDiskFileStore } from './localFileStore';
import * as schema from './schema';

/**
 * Returns the config for a destination code, or undefined.
 * Without `version`: the current config (`getCountry`). With `version`: exactly that version
 * (`getCountryVersion`), which is how a paid order keeps the rules it was paid under.
 * `versionedCountries` is a ready resolver over the @evisa/countries registry.
 * A resolver that ignores `version` still works until a config changes; from then on paid orders of the
 * older version refuse with `config_version_unavailable` instead of silently following the new file.
 */
export type CountryResolver = (code: string, version?: number) => CountryConfig | undefined;

/** The @evisa/countries registry as a resolver: current config, or one exact version. */
export const versionedCountries: CountryResolver = (code, version) => (version == null ? getCountry(code) : getCountryVersion(code, version));

/** How old a second factor may be before staff calls refuse `mfa_required` (default for `DbDeps.mfaMaxAgeMs`). */
export const DEFAULT_MFA_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export interface DbDeps {
  /** Wraps per-order data keys. `LocalKeyWrapper` in development; a KMS-backed one in production. */
  keyWrapper: KeyWrapper;
  /** 32-byte HMAC key for the passport blind index (PASSPORT_HMAC_KEY). */
  passportHmacKey: Uint8Array;
  fileStore: FileStore;
  countries: CountryResolver;
  /** Clock. Tests replace it. */
  now: () => Date;
  /** Maximum age of `actor.mfaVerifiedAt` for staff calls, in milliseconds. Default 12 hours. */
  mfaMaxAgeMs: number;
  /**
   * When true, staff reads of an unpaid order answer `not_found` (and write no access row) unless a call
   * passes `paidOnly: false`. Default false: each call decides with its own `paidOnly` option (review S3).
   */
  staffReadsPaidOnly?: boolean;
  /**
   * Tal 2026-12-05: when true, a paid application whose automatic checks all pass (after payment, an edit or an
   * answered info request) is marked ready by the system, so filing starts at once. `createDbFromEnv` turns it on
   * unless AUTO_READY_AFTER_CHECKS=0; `createDb` leaves it off (the service tests drive "mark ready" by hand).
   */
  autoReady?: boolean;
}

export type Orm = NodePgDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Orm['transaction']>[0]>[0];

export interface Db {
  pool: pg.Pool;
  orm: Orm;
  deps: DbDeps;
  close(): Promise<void>;
}

export function createDb(opts: { connectionString: string; max?: number } & Omit<DbDeps, 'now' | 'mfaMaxAgeMs'> & { now?: () => Date; mfaMaxAgeMs?: number }): Db {
  const pool = new pg.Pool({ connectionString: opts.connectionString, max: opts.max ?? 10 });
  const { connectionString: _c, max: _m, ...deps } = opts;
  return { pool, orm: drizzle(pool, { schema }), deps: { ...deps, now: opts.now ?? (() => new Date()), mfaMaxAgeMs: opts.mfaMaxAgeMs ?? DEFAULT_MFA_MAX_AGE_MS }, close: () => pool.end() };
}

/**
 * Build a `Db` from environment variables (see .env.example): DATABASE_URL (the application role, a member
 * of `evisa_app`; never the owner in production), ANSWERS_MASTER_KEY,
 * PASSPORT_HMAC_KEY, FILE_LINK_SIGNING_KEY, FILE_STORE_DIR, FILE_ENCRYPTION_KEY (+ FILE_ENCRYPTION_KEY_ID,
 * FILE_ENCRYPTION_OLD_KEYS, FILE_STORE_LEGACY_PLAINTEXT). Uses the local key wrapper and the encrypting local-disk store.
 * `fileBaseUrl` is the app route that serves signed links (it calls `LocalDiskFileStore.readSigned`).
 */
export function createDbFromEnv(opts: { countries: CountryResolver; fileBaseUrl: string; env?: Record<string, string | undefined>; mfaMaxAgeMs?: number; staffReadsPaidOnly?: boolean; autoReady?: boolean }): Db & { fileStore: LocalDiskFileStore } {
  const env = opts.env ?? process.env;
  const fileStore = new LocalDiskFileStore({
    // Relative to the repo root, as in both apps (dataDir.ts), also when the migrate/seed scripts run from packages/db.
    dir: resolveDataDir(env.FILE_STORE_DIR, '.data/files'),
    signingKey: keyFromBase64(env.FILE_LINK_SIGNING_KEY),
    baseUrl: opts.fileBaseUrl,
    encryption: fileKeyringFromEnv(env),
    // Files stored before encryption: readable in development until `reencrypt-files` ran; never in production.
    legacyPlaintext: env.NODE_ENV === 'production' ? 'refuse' : env.FILE_STORE_LEGACY_PLAINTEXT === 'refuse' ? 'refuse' : 'read',
  });
  const db = createDb({
    connectionString: env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev',
    keyWrapper: LocalKeyWrapper.fromBase64(env.ANSWERS_MASTER_KEY),
    passportHmacKey: keyFromBase64(env.PASSPORT_HMAC_KEY),
    fileStore,
    countries: opts.countries,
    mfaMaxAgeMs: opts.mfaMaxAgeMs,
    staffReadsPaidOnly: opts.staffReadsPaidOnly,
    autoReady: opts.autoReady ?? env.AUTO_READY_AFTER_CHECKS !== '0',
  });
  return { ...db, fileStore };
}
