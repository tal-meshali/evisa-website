/**
 * One-off: seal every stored document with the current file key (Tal's decision B, 2026-11-30).
 *
 *   pnpm --filter @evisa/db reencrypt-files            # do it
 *   pnpm --filter @evisa/db reencrypt-files --dry-run  # only count
 *
 * For every `documents` row that still has a file: a legacy plaintext file (written before encryption) is
 * sealed, a file sealed with an older key (FILE_ENCRYPTION_OLD_KEYS) is re-sealed with FILE_ENCRYPTION_KEY,
 * and `documents.enc_key_id` is set to the current key id. A file that fails authentication is reported and
 * left alone. Safe to run again. Runs as the owner (DATABASE_ADMIN_URL), like the seed. Prints counts and
 * document ids only, never content.
 */
import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { FileNotFoundError } from '@evisa/core';
import { createDbFromEnv, versionedCountries } from './client';
import { FileIntegrityError } from './localFileStore';
import { adminUrlFromEnv } from './migrate';
import { documents } from './schema';

export async function reencryptAll(db: ReturnType<typeof createDbFromEnv>, opts: { dryRun?: boolean } = {}): Promise<Record<'sealed_plaintext' | 'rotated' | 'current' | 'missing' | 'failed', number>> {
  const counts = { sealed_plaintext: 0, rotated: 0, current: 0, missing: 0, failed: 0 };
  const rows = await db.orm.select({ id: documents.id, key: documents.storageKey, encKeyId: documents.encKeyId }).from(documents)
    .where(and(isNotNull(documents.storageKey), isNull(documents.deletedAt)));
  for (const r of rows) {
    try {
      if (opts.dryRun) {
        const info = await db.fileStore.inspect(r.key!);
        counts[info.kind === 'plaintext' ? 'sealed_plaintext' : info.keyId === db.fileStore.currentKeyId ? 'current' : 'rotated']++;
        continue;
      }
      const done = await db.fileStore.reencrypt(r.key!);
      counts[done]++;
      if (r.encKeyId !== db.fileStore.currentKeyId) await db.orm.update(documents).set({ encKeyId: db.fileStore.currentKeyId }).where(eq(documents.id, r.id));
    } catch (e) {
      if (e instanceof FileNotFoundError) counts.missing++;
      else if (e instanceof FileIntegrityError) { counts.failed++; console.error(`document ${r.id}: ${e.reason}`); }
      else throw e;
    }
  }
  return counts;
}

async function main() {
  const db = createDbFromEnv({ countries: versionedCountries, fileBaseUrl: 'http://localhost/files', env: { ...process.env, DATABASE_URL: adminUrlFromEnv() } });
  try {
    const dryRun = process.argv.includes('--dry-run');
    const counts = await reencryptAll(db, { dryRun });
    console.log(`${dryRun ? 'Would' : 'Did'}: seal ${counts.sealed_plaintext} plaintext file(s), rotate ${counts.rotated}, keep ${counts.current} already on key "${db.fileStore.currentKeyId}"; ${counts.missing} missing, ${counts.failed} failed authentication.`);
    if (counts.failed) process.exitCode = 1;
  } finally {
    await db.close();
  }
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((e) => {
    console.error(`reencrypt-files failed: ${e?.message ?? e}`);
    process.exit(1);
  });
}
