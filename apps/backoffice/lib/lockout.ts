/**
 * Attempt limits (DESIGN.md section 2, rule 4), on the service layer's shared atomic counter
 * (`reserveAttempt` / `clearRateLimit` of `@evisa/db`, table `rate_limits`, key stored only as an HMAC):
 *
 * - `bo:pw:<email>`: password attempts for one email (sign-in, and the password on the account page).
 * - `bo:code:<userId>`: authenticator codes typed inside a session (step-up, the enrolment check and new
 *   recovery codes). The sign-in code itself is also limited by the sign-in library's own lockout.
 *
 * An attempt is RESERVED before the secret is checked, with one atomic statement, so parallel requests can
 * never check more than `MAX_ATTEMPTS` secrets (review S2). A success clears the counter. A full counter
 * refuses until its 15-minute window (from the first attempt) ends; refused tries change nothing.
 */
import 'server-only';
import { limitAttempt, limitClear } from './services';

export const WINDOW_SECONDS = 15 * 60;
export const MAX_ATTEMPTS = 5;

export const passwordKey = (email: string): string => `bo:pw:${email.trim().toLowerCase()}`;
export const codeKey = (userId: string): string => `bo:code:${userId}`;

export interface Reservation {
  /** False when the key is locked: the secret must not be checked. */
  allowed: boolean;
  /** Attempts in the current window, this one included. */
  count: number;
  /** True when this attempt was the last one allowed: a failure now locks the key. */
  last: boolean;
}

/** Takes one attempt for `key`, before the secret is checked. */
export async function reserveAttempt(key: string): Promise<Reservation> {
  const r = await limitAttempt(key, MAX_ATTEMPTS, WINDOW_SECONDS);
  return { allowed: r.allowed, count: r.count, last: r.allowed && r.count === MAX_ATTEMPTS };
}

/** After a success: the count tracks consecutive failures only. */
export async function clearAttempts(key: string): Promise<void> {
  await limitClear(key);
}
