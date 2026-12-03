/**
 * Test helper. `createTestDatabase()` creates a uniquely named database, runs the migrations as the owner, and
 * returns a ready `Db` connected as the APPLICATION role (a non-superuser login role that is a member of
 * `evisa_app`, exactly as the apps connect), plus random keys, a temp-dir file store, fixture country configs,
 * a settable clock, an owner pool for tests that must bypass the app role on purpose, and `drop()`.
 * Never share one between test files.
 *
 * Environment (all optional):
 *   TEST_DATABASE_ADMIN_URL      owner/admin URL used to create, migrate and drop the database
 *                                (default postgres://evisa:evisa@127.0.0.1:5432/postgres)
 *   TEST_DATABASE_APP_ROLE       login role the service layer connects as (default evisa_app_test)
 *   TEST_DATABASE_APP_PASSWORD   its dev-only password (default evisa_app_test_dev_only)
 */
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import type { Actor } from '@evisa/core';
import { FIXTURE_COUNTRIES } from '@evisa/core/fixtures';
import { LocalKeyWrapper } from '@evisa/core/server';
import { createDb, type CountryResolver, type Db } from './client';
import { LocalDiskFileStore } from './localFileStore';
import { ensureRuntimeRole, migrate } from './migrate';
import { staff } from './schema';

export const DEFAULT_TEST_ADMIN_URL = 'postgres://evisa:evisa@127.0.0.1:5432/postgres';
export const DEFAULT_TEST_APP_ROLE = 'evisa_app_test';
const DEFAULT_TEST_APP_PASSWORD = 'evisa_app_test_dev_only';

export interface TestDatabase {
  /** Service-layer handle connected as the application role (not a superuser, member of evisa_app). */
  db: Db;
  /** Connection string of the application role for this database. */
  connectionString: string;
  /** Connection string of the owner for this database (migrations, tampering tests). */
  ownerConnectionString: string;
  /** A pool connected as the owner. Use only where a test must bypass the app role on purpose. */
  owner: pg.Pool;
  /** The application login role's name. */
  appRole: string;
  name: string;
  fileStore: LocalDiskFileStore;
  fileDir: string;
  /** Set the clock the service layer sees (null = real time). */
  setNow(now: Date | null): void;
  /**
   * Insert a staff row and return an actor whose second factor is always fresh: `mfaVerifiedAt` reads the
   * test clock, so moving the clock never makes the session too old. Spread it to freeze or replace it.
   */
  staffActor(role?: 'agent' | 'admin', name?: string): Promise<Actor>;
  /** Close the pools, drop the database, remove the temp files. */
  drop(): Promise<void>;
}

export async function createTestDatabase(opts: { countries?: CountryResolver; adminUrl?: string } = {}): Promise<TestDatabase> {
  const adminUrl = opts.adminUrl ?? process.env.TEST_DATABASE_ADMIN_URL ?? DEFAULT_TEST_ADMIN_URL;
  const appRole = { name: process.env.TEST_DATABASE_APP_ROLE ?? DEFAULT_TEST_APP_ROLE, password: process.env.TEST_DATABASE_APP_PASSWORD ?? DEFAULT_TEST_APP_PASSWORD };
  const name = `evisa_test_${Date.now().toString(36)}_${randomBytes(5).toString('hex')}`;
  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  try {
    await admin.query(`CREATE DATABASE ${name}`);
  } finally {
    await admin.end();
  }
  const ownerUrl = new URL(adminUrl);
  ownerUrl.pathname = `/${name}`;
  const ownerConnectionString = ownerUrl.toString();
  await migrate(ownerConnectionString);
  await ensureRuntimeRole(ownerConnectionString, appRole);
  const appUrl = new URL(ownerConnectionString);
  appUrl.username = encodeURIComponent(appRole.name);
  appUrl.password = encodeURIComponent(appRole.password);
  const connectionString = appUrl.toString();

  const fileDir = await mkdtemp(join(tmpdir(), 'evisa-files-'));
  let fixed: Date | null = null;
  const now = () => fixed ?? new Date();
  const fileStore = new LocalDiskFileStore({ dir: fileDir, signingKey: randomBytes(32), baseUrl: 'http://localhost.test/files', encryption: { currentKeyId: 'test1', keys: { test1: randomBytes(32) } }, now });
  const db = createDb({
    connectionString,
    max: 5,
    keyWrapper: new LocalKeyWrapper(randomBytes(32)),
    passportHmacKey: randomBytes(32),
    fileStore,
    countries: opts.countries ?? ((code) => FIXTURE_COUNTRIES[code]),
    now,
  });
  const owner = new pg.Pool({ connectionString: ownerConnectionString, max: 2 });

  return {
    db,
    connectionString,
    ownerConnectionString,
    owner,
    appRole: appRole.name,
    name,
    fileStore,
    fileDir,
    setNow: (d) => { fixed = d; },
    async staffActor(role = 'agent', label) {
      const id = randomUUID();
      await db.orm.insert(staff).values({ id, email: `${(label ?? role).toLowerCase()}-${id.slice(0, 8)}@staff.test`, displayName: label ?? `Test ${role}`, role });
      const actor = { kind: 'staff', id, role } as Actor;
      Object.defineProperty(actor, 'mfaVerifiedAt', { get: now, enumerable: true });
      return actor;
    },
    async drop() {
      await db.close();
      await owner.end();
      const c = new pg.Client({ connectionString: adminUrl });
      await c.connect();
      try {
        await c.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
      } finally {
        await c.end();
      }
      await rm(fileDir, { recursive: true, force: true });
    },
  };
}
