/**
 * Authenticator codes beyond what the sign-in library checks (review B1, S1, N6). The library still decides
 * whether a code is right (`auth.api.verifyTOTP`); this module adds two rules around it:
 *
 * 1. **A code is used once.** The library accepts a code for its own 30-second step and one step either side,
 *    and remembers nothing. Here the step a code belongs to is worked out from the stored secret, and the
 *    last accepted step per person is kept in `bo_auth."rateLimit"` under `totp:<userId>` (the step number
 *    in `count`). A code whose step is not later than that one is refused, and the step is claimed with one
 *    conditional statement, so two parallel requests with the same code cannot both pass.
 * 2. **Codes typed inside a session are limited.** Step-up and the enrolment check count failures under
 *    `code:<userId>` (`lib/lockout.ts`). The fifth failure locks for 15 minutes and deletes every session of
 *    the person, so the next try goes through sign-in, which has its own limits.
 *
 * The secret is decrypted in memory only to compute the three candidate codes; it is never logged or returned.
 */
import 'server-only';
import { base32 } from '@better-auth/utils/base32';
import { createOTP } from '@better-auth/utils/otp';
import { cookies } from 'next/headers';
import { symmetricDecrypt } from 'better-auth/crypto';
import { auth, authPool } from './auth';
import { clearAttempts, codeKey, reserveAttempt } from './lockout';

export const PERIOD_SECONDS = 30;
const DIGITS = 6;
const WINDOW = 1;

export const stepOf = (at: number): number => Math.floor(at / 1000 / PERIOD_SECONDS);

/** Which 30-second step (now − 1, now, now + 1) the code belongs to, or null when it matches none. */
export async function matchedStep(userId: string, code: string, now = Date.now()): Promise<number | null> {
  if (!/^\d{6}$/.test(code)) return null;
  const r = await authPool.query<{ secret: string }>('SELECT "secret" FROM "twoFactor" WHERE "userId" = $1', [userId]);
  const stored = r.rows[0]?.secret;
  if (!stored) return null;
  const ctx = await auth.$context;
  const secret = await symmetricDecrypt({ key: ctx.secretConfig as Parameters<typeof symmetricDecrypt>[0]['key'], data: stored });
  // Imported secrets are stored as `base32:<secret>`; generated ones are used as they are (same as the library).
  const key: string | Uint8Array = secret.startsWith('base32:') ? base32.decode(secret.slice(7).toUpperCase()) : secret;
  const otp = createOTP(key, { digits: DIGITS, period: PERIOD_SECONDS });
  const current = stepOf(now);
  let found: number | null = null;
  for (let i = -WINDOW; i <= WINDOW; i++) if ((await otp.hotp(current + i)) === code) found = current + i;
  return found;
}

const replayKey = (userId: string): string => `totp:${userId}`;

/** Claims `step` for the person: true only if no code from this step or a later one was accepted before. */
export async function claimStep(userId: string, step: number, now = Date.now()): Promise<boolean> {
  const r = await authPool.query(
    `INSERT INTO "rateLimit" ("key", "count", "lastRequest") VALUES ($1, $2, $3)
     ON CONFLICT ("key") DO UPDATE SET "count" = $2, "lastRequest" = $3 WHERE "rateLimit"."count" < $2
     RETURNING "id"`,
    [replayKey(userId), step, now],
  );
  return (r.rowCount ?? 0) > 0;
}

/** The last accepted step, for tests and the e2e harness. */
export async function lastAcceptedStep(userId: string): Promise<number | null> {
  const r = await authPool.query<{ count: number }>('SELECT "count" FROM "rateLimit" WHERE "key" = $1', [replayKey(userId)]);
  return r.rows[0] ? Number(r.rows[0].count) : null;
}

export type CodeOutcome = 'ok' | 'wrong' | 'locked';

/** Ends every session of the person (sign-in starts again, under the password and sign-in code limits). */
export async function endAllSessions(userId: string): Promise<void> {
  await authPool.query('DELETE FROM "session" WHERE "userId" = $1', [userId]);
}

/**
 * A code typed inside a session (step-up, enrolment check): counted, used once, then checked by the library
 * with `verify`. Wrong and reused codes get the same answer. The fifth failure ends every session.
 */
export async function verifySessionCode(userId: string, code: string, verify: () => Promise<unknown>): Promise<CodeOutcome> {
  const key = codeKey(userId);
  const slot = await reserveAttempt(key);
  if (!slot.allowed) {
    await endAllSessions(userId);
    return 'locked';
  }
  const failed = async (): Promise<CodeOutcome> => {
    if (slot.last) {
      await endAllSessions(userId);
      return 'locked';
    }
    return 'wrong';
  };
  const step = await matchedStep(userId, code).catch(() => null);
  if (step === null || !(await claimStep(userId, step))) return failed();
  try {
    await verify();
  } catch {
    return failed();
  }
  await clearAttempts(key);
  return 'ok';
}

/**
 * The sign-in code (before a session exists): the library limits the attempts; this only refuses a code
 * from a step that was already used. Returns false for a reused code; the caller then refuses without
 * creating a session. When the person cannot be found the library's own answer is left to decide.
 */
export async function claimSignInCode(userId: string | null, code: string): Promise<boolean> {
  if (!userId) return true;
  const step = await matchedStep(userId, code).catch(() => null);
  // A wrong code: let the library count it as a failure.
  if (step === null) return true;
  return claimStep(userId, step);
}

/**
 * The person a half-finished sign-in belongs to, from the library's two-factor cookie (its value is the
 * identifier of a verification row; the library checks the cookie's signature itself when it verifies).
 */
export async function signInUserId(): Promise<string | null> {
  const jar = await cookies();
  const raw = jar.get('__Secure-bo_two_factor')?.value ?? jar.get('bo_two_factor')?.value;
  if (!raw) return null;
  const dot = raw.lastIndexOf('.');
  if (dot < 1) return null;
  const ctx = await auth.$context;
  const row = await ctx.internalAdapter.findVerificationValue(raw.slice(0, dot)).catch(() => null);
  return row && new Date(row.expiresAt).getTime() > Date.now() ? row.value : null;
}
