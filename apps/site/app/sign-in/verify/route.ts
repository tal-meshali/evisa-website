import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { clearPendingEmailCookie, pendingEmailFrom, safeNext } from '@/lib/session';
import { verifySignInCode } from '@/lib/signin';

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
  return seeOther(next ?? '/trips', headers);
}
