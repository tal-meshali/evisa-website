/**
 * Who is asking (DESIGN 1.4). The auth session proves an email address; the service layer's users row for
 * that address (ensureUser) gives the traveler Actor. An order opens only when order.userId === actor.id,
 * which the service layer checks on every call.
 */
import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SYSTEM_ACTOR, type Actor } from '@evisa/core';
import { ensureUser } from '@evisa/db';
import { auth } from './auth';
import { db } from './data';

export interface SiteSession {
  email: string;
  actor: Actor;
}

const userIds = new Map<string, string>();
const systemActor = (): Actor => SYSTEM_ACTOR('site');

/** The service-layer user for a verified or about-to-be-verified email. */
export async function userIdFor(email: string): Promise<string> {
  const key = email.trim().toLowerCase();
  const known = userIds.get(key);
  if (known) return known;
  const { userId } = await ensureUser(db(), systemActor(), { email: key });
  userIds.set(key, userId);
  return userId;
}

export async function travelerActor(email: string): Promise<Actor> {
  return { kind: 'traveler', id: await userIdFor(email) };
}

export async function sessionFromHeaders(h: Headers): Promise<SiteSession | null> {
  let email: string | undefined;
  try {
    const session = await auth().api.getSession({ headers: h });
    email = session?.user.email;
  } catch {
    return null;
  }
  if (!email) return null;
  return { email, actor: await travelerActor(email) };
}

export async function currentSession(): Promise<SiteSession | null> {
  return sessionFromHeaders(await headers());
}

/** `next` is accepted only as a relative path under /trips or /apply/ (DESIGN 1.4). */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null;
  return next === '/trips' || next.startsWith('/trips/') || next.startsWith('/trips?') || next.startsWith('/trips#') || next.startsWith('/apply/') ? next : null;
}

export function signInPath(next: string): string {
  return `/sign-in?next=${encodeURIComponent(next)}`;
}

/** For pages: the session, or a redirect to sign-in that comes back to `next`. */
export async function requireSession(next: string): Promise<SiteSession> {
  const session = await currentSession();
  if (!session) redirect(signInPath(next));
  return session;
}

// ---- the email being verified (kept server-side in a short-lived HttpOnly cookie, never in a URL) ----

const PENDING_COOKIE = 'dv_site_pending_email';

export function pendingEmailCookie(email: string): string {
  const secure = (process.env.SITE_URL ?? '').startsWith('https://') ? '; Secure' : '';
  return `${PENDING_COOKIE}=${encodeURIComponent(email)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=900${secure}`;
}
export function clearPendingEmailCookie(): string {
  return `${PENDING_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
export async function pendingEmail(): Promise<string | null> {
  const value = (await cookies()).get(PENDING_COOKIE)?.value;
  return value ? decodeURIComponent(value) : null;
}
export function pendingEmailFrom(request: Request): string | null {
  const m = /(?:^|;\s*)dv_site_pending_email=([^;]+)/.exec(request.headers.get('cookie') ?? '');
  return m ? decodeURIComponent(m[1]!) : null;
}
