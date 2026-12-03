/**
 * Shared rate limits and attempt counters, for when an app runs on more than one instance (an in-process Map
 * is per instance). One row per key in `rate_limits`, changed by one atomic statement per call
 * (`INSERT ... ON CONFLICT DO UPDATE`), so concurrent calls from any number of instances count exactly.
 *
 * Fixed window: the window starts at the first hit of a key and lasts `windowSeconds`; the first hit after it
 * ends starts a new window at 1. (A burst of up to twice the limit is possible across a window edge; the limit
 * is a ceiling for abuse, not an exact rate.)
 *
 * The caller's key is never stored: the row holds an HMAC of it (keyed with the Db's blind-index key, in its
 * own domain), so an email address or IP address used in a key does not reach the database. Still, choose
 * keys like `site:code-email:<address>` and never put passport data in a key.
 *
 * These calls take no actor: they are plumbing for the apps' own sign-in and form limits, like
 * `isCountryLive`. Ended windows are deleted by `purgeExpiredAuth`.
 */
import { eq, sql } from 'drizzle-orm';
import { hmacSha256 } from '@evisa/core/server';
import type { Db } from '../client';
import { guarded, refuse } from '../errors';
import { rateLimits } from '../schema';

export interface RateLimitResult {
  /** True when this hit is within the limit (`hitRateLimit`), or the attempt was reserved (`reserveAttempt`). */
  allowed: boolean;
  /** Hits (or reserved attempts) counted in the current window, this one included when it was counted. */
  count: number;
  /** How many more are allowed in the current window. */
  remaining: number;
  /** When the current window ends (a refused caller may try again then). */
  resetAt: Date;
}

const MAX_WINDOW_SECONDS = 31 * 24 * 3600;
const COUNT_CAP = 1_000_000_000;

function keyHash(db: Db, key: string): string {
  if (typeof key !== 'string' || key.length === 0 || key.length > 512) refuse('invalid_input', { field: 'key' });
  return hmacSha256(db.deps.passportHmacKey, `ratelimit:v1:${key}`).toString('hex');
}
function checkInt(v: unknown, field: string, max: number): number {
  if (!Number.isInteger(v) || (v as number) < 1 || (v as number) > max) refuse('invalid_input', { field });
  return v as number;
}

interface Row { count: number; expires_at: Date | string }
const toResult = (r: Row, limit: number, allowed: boolean): RateLimitResult => ({
  allowed, count: r.count, remaining: Math.max(0, limit - r.count), resetAt: new Date(r.expires_at),
});

/**
 * Count one hit for `key` and say whether it is within `limit` hits per `windowSeconds`. Every hit is
 * counted, refused ones too (a client that keeps trying stays refused until the window ends).
 * Atomic under concurrency: N parallel calls with limit L allow exactly min(N, L).
 * Refusals: invalid_input (`key` empty or over 512 characters, `limit`, `windowSeconds`), database_error.
 */
export async function hitRateLimit(db: Db, key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
  const h = keyHash(db, key);
  checkInt(limit, 'limit', COUNT_CAP);
  checkInt(windowSeconds, 'windowSeconds', MAX_WINDOW_SECONDS);
  const now = db.deps.now();
  const end = new Date(now.getTime() + windowSeconds * 1000);
  const res = await guarded(() => db.orm.execute(sql`
    INSERT INTO rate_limits AS r (key_hash, window_start, expires_at, count) VALUES (${h}, ${now}, ${end}, 1)
    ON CONFLICT (key_hash) DO UPDATE SET
      window_start = CASE WHEN r.expires_at <= ${now} THEN ${now} ELSE r.window_start END,
      expires_at   = CASE WHEN r.expires_at <= ${now} THEN ${end} ELSE r.expires_at END,
      count        = CASE WHEN r.expires_at <= ${now} THEN 1 ELSE LEAST(r.count + 1, ${COUNT_CAP}) END
    RETURNING count, expires_at`));
  const row = res.rows[0] as unknown as Row;
  return toResult(row, limit, row.count <= limit);
}

/**
 * Reserve one attempt for `key` before doing the guarded thing (checking a password or a code): allowed only
 * while fewer than `max` attempts were reserved in the current window. A refused call counts nothing and
 * changes nothing (a conditional update), so the lock ends `windowSeconds` after the first attempt of the
 * window. On success of the guarded thing, call `clearRateLimit(db, key)` to start again from zero.
 * Atomic under concurrency: N parallel calls with max M reserve exactly min(N, M).
 * Refusals: invalid_input (`key`, `max`, `windowSeconds`), database_error.
 */
export async function reserveAttempt(db: Db, key: string, opts: { max: number; windowSeconds: number }): Promise<RateLimitResult> {
  const h = keyHash(db, key);
  const max = checkInt(opts?.max, 'max', COUNT_CAP);
  checkInt(opts?.windowSeconds, 'windowSeconds', MAX_WINDOW_SECONDS);
  const now = db.deps.now();
  const end = new Date(now.getTime() + opts.windowSeconds * 1000);
  const res = await guarded(() => db.orm.execute(sql`
    INSERT INTO rate_limits AS r (key_hash, window_start, expires_at, count) VALUES (${h}, ${now}, ${end}, 1)
    ON CONFLICT (key_hash) DO UPDATE SET
      window_start = CASE WHEN r.expires_at <= ${now} THEN ${now} ELSE r.window_start END,
      expires_at   = CASE WHEN r.expires_at <= ${now} THEN ${end} ELSE r.expires_at END,
      count        = CASE WHEN r.expires_at <= ${now} THEN 1 ELSE r.count + 1 END
    WHERE r.expires_at <= ${now} OR r.count < ${max}
    RETURNING count, expires_at`));
  if (res.rows[0]) return toResult(res.rows[0] as unknown as Row, max, true);
  // Locked: the row exists and is full. Read it to say when the window ends.
  const [cur] = await guarded(() => db.orm.select().from(rateLimits).where(eq(rateLimits.keyHash, h)));
  return cur ? { allowed: false, count: cur.count, remaining: 0, resetAt: cur.expiresAt } : { allowed: false, count: max, remaining: 0, resetAt: end };
}

/** Forget every hit or attempt of `key` (after a successful sign-in, for example). Refusals: invalid_input, database_error. */
export async function clearRateLimit(db: Db, key: string): Promise<void> {
  const h = keyHash(db, key);
  await guarded(() => db.orm.delete(rateLimits).where(eq(rateLimits.keyHash, h)));
}
