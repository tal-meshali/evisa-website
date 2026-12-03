import { authSecret } from '@/lib/auth';
import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { clearPendingStartCookie, openPendingStart, pendingStartFrom } from '@/lib/pendingStart';
import { clearPendingEmailCookie, pendingEmailFrom, safeNext } from '@/lib/session';
import { verifySignInCode } from '@/lib/signin';
import { createStartedOrder } from '@/lib/startOrder';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const form = await request.formData();
  const next = safeNext(form.get('next') as string | null);
  const suffix = next ? `&next=${encodeURIComponent(next)}` : '';
  const email = pendingEmailFrom(request);
  if (!email) return seeOther(next ? `/sign-in?next=${encodeURIComponent(next)}` : '/sign-in');
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return seeOther(`/sign-in/code?e=format${suffix}`);
  const result = await verifySignInCode(email, code, request.headers);
  if (!result.ok) return seeOther(`/sign-in/code?e=${result.reason}${suffix}`);
  const headers = new Headers();
  for (const cookie of result.setCookies) headers.append('Set-Cookie', cookie);
  headers.append('Set-Cookie', clearPendingEmailCookie());

  // Review B1: the Trip step's order is created only now, for the address that was just proved. The sealed
  // start must belong to this address and the code page must have come from /apply/new.
  const pending = pendingStartFrom(request);
  if (pending) headers.append('Set-Cookie', clearPendingStartCookie());
  if (pending && next?.startsWith('/apply/new?')) {
    const start = openPendingStart(pending, authSecret());
    if (start && start.email === email) {
      const orderId = await createStartedOrder(start);
      if (orderId) return seeOther(`/apply/${orderId}/travelers`, headers);
      return seeOther(`${next}&e=start`, headers);
    }
  }
  return seeOther(next ?? '/trips', headers);
}
