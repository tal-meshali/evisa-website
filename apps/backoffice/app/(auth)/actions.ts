'use server';

/**
 * Sign-in, enrolment and recovery. Every password and code check is done by the sign-in library
 * (`auth.api.*`); this file only orders the steps and maps the library's errors to our messages.
 */
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { APIError } from 'better-auth/api';
import { auth, authPool, cookieSecure, PASSWORD_MIN } from '@/lib/auth';
import { clearAttempts, passwordKey, reserveAttempt } from '@/lib/lockout';
import { getSessionState, markSessionVerified, safeNext } from '@/lib/session';
import { claimSignInCode, signInUserId, verifySessionCode } from '@/lib/totp-guard';
import { installResetSender } from '@/lib/staff-mail';
import { tokenState } from '@/lib/staff-admin';
import { t } from '@/messages/en';
import type { FormState } from '@/components/forms';

const text = (data: FormData, name: string): string => String(data.get(name) ?? '').trim();
const fail = (error: string, extra: Partial<FormState> = {}): FormState => ({ error, at: Date.now(), ...extra });
const codeOf = (e: unknown): string => (e instanceof APIError ? String((e.body as { code?: string } | undefined)?.code ?? e.status) : '');
/** A pasted code may carry spaces: "123 456". */
const digits = (s: string): string => s.replace(/\s+/g, '');

export async function signInAction(_prev: FormState, data: FormData): Promise<FormState> {
  const email = text(data, 'email').toLowerCase();
  const password = String(data.get('password') ?? '');
  const next = safeNext(text(data, 'next'));
  if (!email || !password) return fail(t('signIn.error'));
  // The attempt is taken before the password is checked, so parallel requests cannot check more than five (review S2).
  const key = passwordKey(email);
  const slot = await reserveAttempt(key);
  if (!slot.allowed) return fail(t('signIn.locked'));

  let response: Record<string, unknown>;
  let setCookies: string[];
  try {
    const r = await auth.api.signInEmail({ body: { email, password, rememberMe: true }, headers: await headers(), returnHeaders: true });
    response = r.response as unknown as Record<string, unknown>;
    setCookies = r.headers.getSetCookie();
  } catch {
    // Wrong password and unknown email give the same message.
    return fail(slot.last ? t('signIn.locked') : t('signIn.error'));
  }
  await clearAttempts(key);

  if (response.twoFactorRedirect) redirect(`/sign-in/code${next !== '/applications' ? `?next=${encodeURIComponent(next)}` : ''}`);

  // First sign-in: no authenticator yet. The session exists but opens nothing except /enrol.
  // The password was just checked, so the library can prepare the authenticator secret now.
  const cookie = setCookies.map((c) => c.split(';')[0]).filter((c) => c && !/=\s*$/.test(c)).join('; ');
  try {
    await auth.api.enableTwoFactor({ body: { password }, headers: new Headers({ cookie }) });
  } catch (e) {
    if (codeOf(e) !== 'TOTP_ALREADY_ENABLED') return fail(t('error.generic'));
  }
  redirect('/enrol');
}

export async function verifyCodeAction(_prev: FormState, data: FormData): Promise<FormState> {
  const code = digits(text(data, 'code'));
  const next = safeNext(text(data, 'next'));
  if (!/^\d{6}$/.test(code)) return fail(t('code.error'));
  // A code is accepted once (review S1): a code from a step already used is refused before any session exists.
  if (!(await claimSignInCode(await signInUserId(), code))) return fail(t('code.error'));
  try {
    await auth.api.verifyTOTP({ body: { code }, headers: await headers() });
  } catch (e) {
    return twoFactorFailure(e, t('code.error'));
  }
  redirect(next);
}

export async function verifyRecoveryAction(_prev: FormState, data: FormData): Promise<FormState> {
  const code = text(data, 'code');
  const next = safeNext(text(data, 'next'));
  if (!code) return fail(t('recovery.error'));
  try {
    await auth.api.verifyBackupCode({ body: { code }, headers: await headers() });
  } catch (e) {
    return twoFactorFailure(e, t('recovery.error'));
  }
  redirect(next);
}

function twoFactorFailure(e: unknown, wrong: string): FormState {
  const code = codeOf(e);
  if (code === 'ACCOUNT_TEMPORARILY_LOCKED' || code === 'TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE') return fail(t('code.locked'));
  if (code === 'INVALID_TWO_FACTOR_COOKIE') redirect('/sign-in?expired=1');
  return fail(wrong);
}

/** Enrolment, view (b): prove the authenticator works. The library then replaces the session with a verified one. */
export async function confirmEnrolmentAction(_prev: FormState, data: FormData): Promise<FormState> {
  const code = digits(text(data, 'code'));
  const s = await getSessionState();
  if (s.state === 'none' || s.state === 'no_staff') redirect('/sign-in');
  if (!/^\d{6}$/.test(code)) return fail(t('code.error'));
  // Counted like step-up (review N6): five wrong codes end the half-open session.
  const h = await headers();
  const outcome = await verifySessionCode(s.userId, code, () => auth.api.verifyTOTP({ body: { code }, headers: h }));
  if (outcome === 'locked') redirect('/sign-in?locked=1');
  if (outcome === 'wrong') return fail(t('code.error'));
  redirect('/enrol');
}

/** Enrolment, view (c): the required checkbox, pressed once. After it the codes are never shown again. */
export async function finishEnrolmentAction(_prev: FormState, data: FormData): Promise<FormState> {
  const s = await getSessionState();
  if (s.state === 'ok') redirect('/applications');
  if (s.state !== 'enrol' || !s.twoFactorEnabled) redirect('/enrol');
  if (data.get('saved') !== 'on') return { fieldErrors: { saved: t('enrol.codes.mustConfirm') }, at: Date.now() };
  await authPool.query('UPDATE "user" SET "enrolledAt" = now() WHERE "id" = $1 AND "twoFactorEnabled" = true', [s.userId]);
  redirect('/applications');
}

export async function signOutAction(): Promise<void> {
  await auth.api.signOut({ headers: await headers() }).catch(() => undefined);
  redirect('/sign-in');
}

function passwordErrors(data: FormData): { password: string; errors?: Record<string, string> } {
  const password = String(data.get('password') ?? '');
  const again = String(data.get('passwordAgain') ?? '');
  if (password.length < PASSWORD_MIN) return { password, errors: { password: t('password.tooShort') } };
  if (password !== again) return { password, errors: { passwordAgain: t('password.mismatch') } };
  return { password };
}

/** Invite link and reset link: both set a password through the library's single-use token. */
export async function setPasswordAction(_prev: FormState, data: FormData): Promise<FormState> {
  const token = text(data, 'token');
  const kind = text(data, 'kind') === 'invite' ? 'invite' : 'reset';
  const { password, errors } = passwordErrors(data);
  if (errors) return { fieldErrors: errors, at: Date.now() };
  if (!(await tokenState(token)).valid) return fail(t(kind === 'invite' ? 'invite.expired' : 'reset.expired'));
  try {
    await auth.api.resetPassword({ body: { newPassword: password, token } });
  } catch (e) {
    if (codeOf(e) === 'PASSWORD_TOO_SHORT') return { fieldErrors: { password: t('password.tooShort') }, at: Date.now() };
    return fail(t(kind === 'invite' ? 'invite.expired' : 'reset.expired'));
  }
  redirect(`/sign-in?${kind === 'invite' ? 'invited' : 'reset'}=1`);
}

/** Always the same answer, whether or not the address belongs to a staff account. */
export async function forgotPasswordAction(_prev: FormState, data: FormData): Promise<FormState> {
  const email = text(data, 'email').toLowerCase();
  if (email) {
    installResetSender();
    await auth.api.requestPasswordReset({ body: { email } }).catch(() => undefined);
  }
  return { ok: t('forgot.sent'), at: Date.now(), data: { sent: true } };
}

/** Step-up: a fresh authenticator code for refunds and the Live or Draft switch. */
export async function stepUpAction(_prev: FormState, data: FormData): Promise<FormState> {
  const s = await getSessionState();
  if (s.state !== 'ok') redirect('/sign-in');
  const code = digits(text(data, 'code'));
  if (!/^\d{6}$/.test(code)) return fail(t('code.error'));
  // Review B1 and S1: counted (five wrong codes end every session of the person) and used once.
  const h = await headers();
  const outcome = await verifySessionCode(s.userId, code, () => auth.api.verifyTOTP({ body: { code }, headers: h }));
  if (outcome === 'locked') redirect('/sign-in?locked=1');
  if (outcome === 'wrong') return fail(t('code.error'));
  await markSessionVerified(s.sessionId);
  return { ok: t('stepUp.done'), at: Date.now(), data: { verified: true } };
}

/**
 * Called by the idle guard while the person is active: extends the 30-minute idle window on the server.
 * This and the other server actions are the only things that extend it (review S7); page loads and the
 * automatic refresh never do.
 */
export async function keepAliveAction(): Promise<{ signedIn: boolean }> {
  // `getSessionState()` extends the window for every server action, this one included.
  const s = await getSessionState();
  return { signedIn: s.state === 'ok' };
}

/** The theme is a plain preference cookie (no personal data). Single-key shortcuts are not built (ASSUMPTIONS.md). */
export async function savePreferencesAction(_prev: FormState, data: FormData): Promise<FormState> {
  const theme = text(data, 'theme');
  const jar = await cookies();
  jar.set('bo_theme', theme === 'dark' || theme === 'system' ? theme : 'light', { path: '/', sameSite: 'strict', httpOnly: true, secure: cookieSecure, maxAge: 60 * 60 * 24 * 365 });
  return { ok: t('account.saved'), at: Date.now() };
}

/**
 * Account: ten new recovery codes after a fresh authenticator code (DESIGN section 2, rule 7; review S9).
 * The code is counted and used once like step-up. The library also needs the password to make codes, so the
 * form asks for both; password failures count toward the sign-in limit. The old codes stop working.
 */
export async function newRecoveryCodesAction(_prev: FormState, data: FormData): Promise<FormState> {
  const s = await getSessionState();
  if (s.state !== 'ok') redirect('/sign-in');
  const code = digits(text(data, 'code'));
  const password = String(data.get('password') ?? '');
  const errors: Record<string, string> = {};
  if (!/^\d{6}$/.test(code)) errors.code = t('code.error');
  if (!password) errors.password = t('error.field.required');
  if (Object.keys(errors).length) return { fieldErrors: errors, at: Date.now() };
  const h = await headers();
  const outcome = await verifySessionCode(s.userId, code, () => auth.api.verifyTOTP({ body: { code }, headers: h }));
  if (outcome === 'locked') redirect('/sign-in?locked=1');
  if (outcome === 'wrong') return { fieldErrors: { code: t('code.error') }, at: Date.now() };
  await markSessionVerified(s.sessionId);
  const key = passwordKey(s.email);
  const slot = await reserveAttempt(key);
  if (!slot.allowed) return { fieldErrors: { password: t('signIn.locked') }, at: Date.now() };
  try {
    const r = await auth.api.generateBackupCodes({ body: { password }, headers: h });
    await clearAttempts(key);
    return { ok: t('account.codes.shown'), at: Date.now(), data: { codes: r.backupCodes } };
  } catch {
    return { fieldErrors: { password: slot.last ? t('signIn.locked') : t('signIn.error') }, at: Date.now() };
  }
}

/** Account: a password change goes through the same single-use reset link as "Forgot password". */
export async function changePasswordLinkAction(): Promise<FormState> {
  const s = await getSessionState();
  if (s.state !== 'ok') redirect('/sign-in');
  installResetSender();
  await auth.api.requestPasswordReset({ body: { email: s.email } }).catch(() => undefined);
  return { ok: t('forgot.sent'), at: Date.now(), data: { sent: true } };
}

/** Account: ends every session of this person, this one included. */
export async function signOutEverywhereAction(): Promise<void> {
  await auth.api.revokeSessions({ headers: await headers() }).catch(() => undefined);
  await auth.api.signOut({ headers: await headers() }).catch(() => undefined);
  redirect('/sign-in');
}
