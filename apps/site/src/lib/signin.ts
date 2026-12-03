/** Sending and checking the sign-in code. Used by the sign-in routes and by /apply/start. */
import 'server-only';
import { auth } from './auth';
import { allowCodeEmail, clientIp, codeFailuresExceeded, recordCodeFailure } from './ratelimit';

/** `locked`: too many wrong codes for this address; codes are off for it, provider sign-in is not (DESIGN). */
export type SendResult = 'sent' | 'limited' | 'locked' | 'failed';
const lastSent = new Map<string, number>();
/** Addresses whose current code was locked after too many wrong entries; cleared when a new code is sent (review N6). */
const lockedCode = new Set<string>();
const RESEND_GAP_MS = 30 * 1000;
const MAX_TRACKED = 20_000;

export function normaliseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** Rate limits come first: a refused request writes nothing anywhere (review B1). */
export async function sendSignInCode(email: string, requestHeaders: Headers, opts: { resend?: boolean } = {}): Promise<SendResult> {
  const now = Date.now();
  if (codeFailuresExceeded(email, now)) return 'locked';
  if (opts.resend && now - (lastSent.get(email) ?? 0) < RESEND_GAP_MS) return 'limited';
  if (!allowCodeEmail(email, clientIp(requestHeaders), now)) return 'limited';
  try {
    await auth().api.sendVerificationOTP({ body: { email, type: 'sign-in' } });
    if (lastSent.size > MAX_TRACKED) lastSent.clear();
    lastSent.set(email, now);
    lockedCode.delete(email);
    return 'sent';
  } catch (error) {
    console.error('sign-in code not sent', error instanceof Error ? error.name : 'error');
    return 'failed';
  }
}

export type VerifyResult = { ok: true; setCookies: string[] } | { ok: false; reason: 'wrong' | 'expired' | 'locked' };

/**
 * Checks a code. Each wrong or locked answer counts against the address (10 per 24 hours); past that, no code
 * is checked for the address until the window passes, whatever code is used (review S2).
 * The lockout covers the email code only. Signing in with Google or Apple never reads it (Tal's decision 6), so a
 * stranger who burns an address's codes cannot keep its owner out: the locked message offers the providers.
 */
export async function verifySignInCode(email: string, code: string, requestHeaders: Headers): Promise<VerifyResult> {
  // Not counted again: an attacker's further tries must not extend the lockout of the real owner.
  if (codeFailuresExceeded(email) || lockedCode.has(email)) return { ok: false, reason: 'locked' };
  try {
    const result = await auth().api.signInEmailOTP({ body: { email, otp: code }, headers: requestHeaders, returnHeaders: true });
    return { ok: true, setCookies: result.headers.getSetCookie() };
  } catch (error) {
    const code = (error as { body?: { code?: string } })?.body?.code ?? '';
    if (code === 'OTP_EXPIRED') return { ok: false, reason: 'expired' };
    recordCodeFailure(email);
    if (code === 'TOO_MANY_ATTEMPTS') {
      if (lockedCode.size > MAX_TRACKED) lockedCode.clear();
      lockedCode.add(email);
      return { ok: false, reason: 'locked' };
    }
    return { ok: false, reason: codeFailuresExceeded(email) ? 'locked' : 'wrong' };
  }
}

export async function signOut(requestHeaders: Headers): Promise<string[]> {
  try {
    const result = await auth().api.signOut({ headers: requestHeaders, returnHeaders: true });
    return result.headers.getSetCookie();
  } catch {
    return [];
  }
}
