import { auth, authSecret } from '@/lib/auth';
import { seeOther } from '@/lib/env';
import { clearPendingStartCookie, openPendingStart, pendingStartFrom } from '@/lib/pendingStart';
import { clearPendingEmailCookie, safeNext } from '@/lib/session';
import { createStartedOrder } from '@/lib/startOrder';

/** A provider sign-in older than this does not create the Trip step's order (the flow takes seconds). */
const FRESH_MS = 10 * 60 * 1000;

/**
 * Where a provider sign-in lands (Tal's decision 6). Review B1 still holds: the Trip step's order is created
 * only here, after the provider proved the address, from the sealed pending-start cookie the Trip step left
 * (path /sign-in, 15 minutes), and only for a session that was just created. The order belongs to the address
 * the provider proved; if the traveler typed another one on the Trip step, the signed-in address wins.
 */
export async function GET(request: Request) {
  const next = safeNext(new URL(request.url).searchParams.get('next'));
  const headers = new Headers();
  let session: Awaited<ReturnType<ReturnType<typeof auth>['api']['getSession']>> = null;
  try {
    session = await auth().api.getSession({ headers: request.headers });
  } catch {
    session = null;
  }
  if (!session?.user.email || !session.user.emailVerified) {
    const params = new URLSearchParams({ error: 'sso' });
    if (next) params.set('next', next);
    return seeOther(`/sign-in?${params.toString()}`);
  }
  headers.append('Set-Cookie', clearPendingEmailCookie());
  const pending = pendingStartFrom(request);
  if (pending) headers.append('Set-Cookie', clearPendingStartCookie());
  const fresh = Date.now() - new Date(session.session.createdAt).getTime() < FRESH_MS;
  if (pending && fresh && next?.startsWith('/apply/new?')) {
    const start = openPendingStart(pending, authSecret());
    if (start) {
      const orderId = await createStartedOrder({ ...start, email: session.user.email.toLowerCase() });
      if (orderId) return seeOther(`/apply/${orderId}/travelers`, headers);
      return seeOther(`${next}&e=start`, headers);
    }
  }
  return seeOther(next ?? '/trips', headers);
}
