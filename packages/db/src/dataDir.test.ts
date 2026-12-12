/** One rule for data directories: relative = repo root, absolute unchanged, unset = default under the repo root. */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { createDbFromEnv, versionedCountries } from './client';
import { repoRoot, resolveDataDir } from './dataDir';

// The tests run from packages/db, like the migrate and seed scripts.
const ROOT = resolve(import.meta.dirname, '..', '..', '..');

describe('data directories', () => {
  it('finds the repo root from packages/db, an app, or the root itself', () => {
    expect(repoRoot()).toBe(ROOT);
    expect(repoRoot(join(ROOT, 'packages', 'db'))).toBe(ROOT);
    expect(repoRoot(join(ROOT, 'apps', 'backoffice', 'lib'))).toBe(ROOT);
    expect(repoRoot(ROOT)).toBe(ROOT);
  });

  it('falls back to the start directory outside a workspace', () => {
    const outside = mkdtempSync(join(tmpdir(), 'no-workspace-'));
    try { expect(repoRoot(outside)).toBe(resolve(outside)); } finally { rmSync(outside, { recursive: true }); }
  });

  it('resolves relative values against the repo root, keeps absolute ones, defaults when unset or empty', () => {
    expect(resolveDataDir('.data/files', '.data/x')).toBe(join(ROOT, '.data', 'files'));
    expect(resolveDataDir('/srv/evisa/files', '.data/x')).toBe('/srv/evisa/files');
    expect(resolveDataDir(undefined, '.data/files')).toBe(join(ROOT, '.data', 'files'));
    expect(resolveDataDir('', '.data/files')).toBe(join(ROOT, '.data', 'files'));
    expect(resolveDataDir('files', '.data/x', '/some/root')).toBe('/some/root/files');
  });

  it('createDbFromEnv (site, back office, seed) stores files under the repo root, not packages/db', async () => {
    const key = () => randomBytes(32).toString('base64');
    const base = { ANSWERS_MASTER_KEY: key(), PASSPORT_HMAC_KEY: key(), FILE_LINK_SIGNING_KEY: key(), FILE_ENCRYPTION_KEY: key(), DATABASE_URL: 'postgres://unused@127.0.0.1:1/none' };
    const dirOf = async (FILE_STORE_DIR: string | undefined) => {
      const db = createDbFromEnv({ countries: versionedCountries, fileBaseUrl: 'http://localhost.test/files', env: { ...base, FILE_STORE_DIR } });
      try { return (db.fileStore as unknown as { opts: { dir: string } }).opts.dir; } finally { await db.close(); }
    };
    expect(await dirOf('.data/files')).toBe(join(ROOT, '.data', 'files'));
    expect(await dirOf(undefined)).toBe(join(ROOT, '.data', 'files'));
    expect(await dirOf('/tmp/evisa-abs-files')).toBe('/tmp/evisa-abs-files');
  });
});
