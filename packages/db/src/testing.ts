/**
 * Test helper. `createTestDatabase()` creates a uniquely named database, runs the migrations, and returns
 * a ready `Db` (random keys, temp-dir file store, fixture country configs, settable clock) plus `drop()`.
 * Never share one between test files.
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
import { migrate } from './migrate';
import { staff } from './schema';

export const DEFAULT_TEST_ADMIN_URL = 'postgres://evisa:evisa@127.0.0.1:5432/postgres';

export interface TestDatabase {
  db: Db;
  connectionString: string;
  name: string;
  fileStore: LocalDiskFileStore;
  fileDir: string;
  /** Set the clock the service layer sees (null = real time). */
  setNow(now: Date | null): void;
  /** Insert a staff row and return an actor with a fresh second factor. */
  staffActor(role?: 'agent' | 'admin', name?: string): Promise<Actor>;
  /** Close the pool, drop the database, remove the temp files. */
  drop(): Promise<void>;
}

export async function createTestDatabase(opts: { countries?: CountryResolver; adminUrl?: string } = {}): Promise<TestDatabase> {
  const adminUrl = opts.adminUrl ?? process.env.TEST_DATABASE_ADMIN_URL ?? DEFAULT_TEST_ADMIN_URL;
  const name = `evisa_test_${Date.now().toString(36)}_${randomBytes(5).toString('hex')}`;
  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  try {
    await admin.query(`CREATE DATABASE ${name}`);
  } finally {
    await admin.end();
  }
  const url = new URL(adminUrl);
  url.pathname = `/${name}`;
  const connectionString = url.toString();
  await migrate(connectionString);

  const fileDir = await mkdtemp(join(tmpdir(), 'evisa-files-'));
  let fixed: Date | null = null;
  const now = () => fixed ?? new Date();
  const fileStore = new LocalDiskFileStore({ dir: fileDir, signingKey: randomBytes(32), baseUrl: 'http://localhost.test/files', now });
  const db = createDb({
    connectionString,
    max: 5,
    keyWrapper: new LocalKeyWrapper(randomBytes(32)),
    passportHmacKey: randomBytes(32),
    fileStore,
    countries: opts.countries ?? ((code) => FIXTURE_COUNTRIES[code]),
    now,
  });

  return {
    db,
    connectionString,
    name,
    fileStore,
    fileDir,
    setNow: (d) => { fixed = d; },
    async staffActor(role = 'agent', label) {
      const id = randomUUID();
      await db.orm.insert(staff).values({ id, email: `${(label ?? role).toLowerCase()}-${id.slice(0, 8)}@staff.test`, displayName: label ?? `Test ${role}`, role });
      return { kind: 'staff', id, role, mfaVerifiedAt: new Date() };
    },
    async drop() {
      await db.close();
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
