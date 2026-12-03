/**
 * Who is asking. `requireStaff()` is the one helper that builds the service-layer actor
 * `{ kind: 'staff', id, role, mfaVerifiedAt }` (DESIGN.md 1.2). A session without a verified authenticator
 * code, or without finished enrolment, never reaches an app route.
 */
import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { forbidden, notFound, redirect } from 'next/navigation';
import { auth, authPool, SESSION_ABSOLUTE_SECONDS, SESSION_IDLE_SECONDS } from './auth';
import { findStaffByEmail, type StaffActor, type StaffRow } from './services';

export const STEP_UP_SECONDS = 15 * 60;

export type SessionState =
  | { state: 'none' }
  /** Password accepted, authenticator not set up or recovery codes not confirmed: only /enrol is reachable. */
  | { state: 'enrol'; userId: string; email: string; twoFactorEnabled: boolean }
  /** No staff row, or the row is inactive. */
  | { state: 'no_staff' }
  | { state: 'ok'; staff: StaffRow; actor: StaffActor; sessionId: string; userId: string; email: string; mfaFresh: boolean };

/**
 * Moves the 30-minute idle deadline (the session row's `expiresAt`) to 30 minutes from now. At most once a
 * minute per session, and never for a session that has already expired.
 */
export async function extendIdleWindow(sessionId: string): Promise<void> {
  await authPool.query(
    `UPDATE "session" SET "expiresAt" = now() + make_interval(secs => $2), "updatedAt" = now()
     WHERE "id" = $1 AND "expiresAt" > now() AND "expiresAt" < now() + make_interval(secs => $2 - 60)`,
    [sessionId, SESSION_IDLE_SECONDS],
  );
}

/**
 * Reads the session once per request. Never throws for "not signed in".
 * A server action (a person pressed something) extends the idle window; a page load or an automatic refresh
 * does not (review S7).
 */
export const getSessionState = cache(async (): Promise<SessionState> => {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  if (!session) return { state: 'none' };
  const { user, session: s } = session;
  if (h.has('next-action')) await extendIdleWindow(s.id).catch(() => undefined);
  const created = new Date(s.createdAt).getTime();
  if (Date.now() - created > SESSION_ABSOLUTE_SECONDS * 1000) {
    // 8 hours absolute: the row is removed so the cookie is worthless everywhere.
    await authPool.query('DELETE FROM "session" WHERE "id" = $1', [s.id]).catch(() => undefined);
    return { state: 'none' };
  }
  const mfaVerifiedAt = s.mfaVerifiedAt ? new Date(s.mfaVerifiedAt) : null;
  if (!user.twoFactorEnabled || !mfaVerifiedAt || !user.enrolledAt)
    return { state: 'enrol', userId: user.id, email: user.email, twoFactorEnabled: !!user.twoFactorEnabled && !!mfaVerifiedAt };
  const staff = await findStaffByEmail(user.email);
  if (!staff || !staff.active) return { state: 'no_staff' };
  const actor: StaffActor = { kind: 'staff', id: staff.id, role: staff.role, mfaVerifiedAt };
  return { state: 'ok', staff, actor, sessionId: s.id, userId: user.id, email: user.email, mfaFresh: Date.now() - mfaVerifiedAt.getTime() <= STEP_UP_SECONDS * 1000 };
});

export type StaffSession = Extract<SessionState, { state: 'ok' }>;

/** `next` is a path only, never a query string (DESIGN 1.3). */
export const safeNext = (path: string | null | undefined): string => {
  if (!path || !/^\/[A-Za-z0-9/_\-[\]]*$/.test(path) || path.startsWith('//')) return '/applications';
  return path;
};

/**
 * Every authenticated page and every server action starts here. Redirects to sign-in (or enrolment) when
 * the session is missing or half open.
 */
export async function requireStaff(nextPath?: string): Promise<StaffSession> {
  const s = await getSessionState();
  if (s.state === 'ok') return s;
  if (s.state === 'enrol') redirect('/enrol');
  redirect(nextPath ? `/sign-in?next=${encodeURIComponent(safeNext(nextPath))}` : '/sign-in');
}

/** Admin-only pages: agents get the 403 page (the service layer checks again). */
export async function requireAdmin(nextPath?: string): Promise<StaffSession> {
  const s = await requireStaff(nextPath);
  if (s.staff.role !== 'admin') forbidden();
  return s;
}

/** Marks the current session as freshly verified (after a correct authenticator code in the step-up dialog). */
export async function markSessionVerified(sessionId: string): Promise<void> {
  await authPool.query('UPDATE "session" SET "mfaVerifiedAt" = now() WHERE "id" = $1', [sessionId]);
}

export { notFound };
