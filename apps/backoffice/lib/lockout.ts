/**
 * Five wrong passwords for one email within fifteen minutes lock the password step for that email for
 * fifteen minutes (DESIGN.md section 2, rule 4). Only a counter lives here: the password itself is checked
 * by the sign-in library. Stored in `bo_auth."rateLimit"`; the key is a hash, so no email is stored twice.
 */
import 'server-only';
import { createHash } from 'node:crypto';
import { authPool } from './auth';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const keyOf = (email: string): string => `pw:${createHash('sha256').update(email.trim().toLowerCase()).digest('hex')}`;

export async function isLocked(email: string): Promise<boolean> {
  const r = await authPool.query<{ count: number; lastRequest: string }>('SELECT "count", "lastRequest" FROM "rateLimit" WHERE "key" = $1', [keyOf(email)]);
  const row = r.rows[0];
  return !!row && row.count >= MAX_FAILURES && Date.now() - Number(row.lastRequest) < WINDOW_MS;
}

export async function recordFailure(email: string): Promise<void> {
  const now = Date.now();
  await authPool.query(
    `INSERT INTO "rateLimit" ("key", "count", "lastRequest") VALUES ($1, 1, $2)
     ON CONFLICT ("key") DO UPDATE SET
       "count" = CASE WHEN $2 - "rateLimit"."lastRequest" > $3 THEN 1 ELSE "rateLimit"."count" + 1 END,
       "lastRequest" = $2`,
    [keyOf(email), now, WINDOW_MS],
  );
}

export async function clearFailures(email: string): Promise<void> {
  await authPool.query('DELETE FROM "rateLimit" WHERE "key" = $1', [keyOf(email)]);
}
