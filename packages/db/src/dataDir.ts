/**
 * One rule for local data directories (FILE_STORE_DIR, PAYMENT_STUB_STORE_DIR, MAIL_OUTBOX_DIR,
 * BO_AGENCY_MAILBOX_DIR): a relative value is relative to the REPO ROOT, whichever directory the process runs
 * from (apps/site, apps/backoffice, packages/db for migrate/seed). Absolute values are kept as they are.
 * Users: `createDbFromEnv` (client.ts), apps/backoffice/lib/env.ts and agency-mailbox/source.ts.
 * apps/site/next.config.ts applies the same rule inline (it cannot import workspace TypeScript).
 */
import { existsSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';

/** The monorepo root: the nearest directory at or above `from` holding pnpm-workspace.yaml (else `from`). */
export function repoRoot(from: string = process.cwd()): string {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return dir;
    if (dirname(dir) === dir) return resolve(from);
  }
}

/** `value` (or `fallback` when unset or empty), resolved against the repo root unless absolute. */
export function resolveDataDir(value: string | undefined, fallback: string, root: string = repoRoot()): string {
  const v = value || fallback;
  return isAbsolute(v) ? v : resolve(root, v);
}
