/** Sending and checking the sign-in code. Used by the sign-in routes and by /apply/start. */
import 'server-only';
import { auth } from './auth';
import { allowCodeEmail, clientIp } from './ratelimit';

export type SendResult = 'sent' | 'limited' | 'failed';
const lastSent = new Map<string, number>();
const RESEND_GAP_MS = 30 * 1000;

export function normaliseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function sendSignInCode(email: string, requestHeaders: Headers, opts: { resend?: boolean } = {}): Promise<SendResult> {
  const now = Date.now();
  if (opts.resend && now - (lastSent.get(email) ?? 0) < RESEND_GAP_MS) return 'limited';
  if (!allowCodeEmail(email, clientIp(requestHeaders), now)) return 'limited';
  try {
    await auth().api.sendVerificationOTP({ body: { email, type: 'sign-in' } });
    lastSent.set(email, now);
    return 'sent';
  } catch (error) {
    console.error('sign-in code not sent', error instanceof Error ? error.name : 'error');
    return 'failed';
  }
}

export type VerifyResult = { ok: true; setCookies: string[] } | { ok: false; reason: 'wrong' | 'expired' | 'locked' };

export async function verifySignInCode(email: string, code: string, requestHeaders: Headers): Promise<VerifyResult> {
  try {
    const result = await auth().api.signInEmailOTP({ body: { email, otp: code }, headers: requestHeaders, returnHeaders: true });
    return { ok: true, setCookies: result.headers.getSetCookie() };
  } catch (error) {
    const code = (error as { body?: { code?: string } })?.body?.code ?? '';
    if (code === 'OTP_EXPIRED') return { ok: false, reason: 'expired' };
    if (code === 'TOO_MANY_ATTEMPTS') return { ok: false, reason: 'locked' };
    return { ok: false, reason: 'wrong' };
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
