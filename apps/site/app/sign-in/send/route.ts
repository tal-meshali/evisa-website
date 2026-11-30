import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { pendingEmailCookie, pendingEmailFrom, safeNext } from '@/lib/session';
import { normaliseEmail, sendSignInCode } from '@/lib/signin';

/** Sends the 6-digit code. Always answers the same way whether or not the email has orders. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const form = await request.formData();
  const next = safeNext(form.get('next') as string | null);
  const suffix = next ? `next=${encodeURIComponent(next)}` : '';
  const resend = form.get('resend') === '1';
  const email = resend ? pendingEmailFrom(request) : normaliseEmail(form.get('email'));
  if (!email) return seeOther(`/sign-in?e=email${suffix ? `&${suffix}` : ''}`);
  const result = await sendSignInCode(email, request.headers, { resend });
  const headers = new Headers();
  headers.append('Set-Cookie', pendingEmailCookie(email));
  if (result === 'sent') return seeOther(`/sign-in/code?${resend ? 'sent=1&' : ''}${suffix}`, headers);
  if (result === 'locked') return seeOther(`/sign-in/code?e=locked${suffix ? `&${suffix}` : ''}`, headers);
  if (resend || result === 'limited') return seeOther(`/sign-in/code?e=${result === 'limited' ? 'soon' : 'send'}${suffix ? `&${suffix}` : ''}`, headers);
  return seeOther(`/sign-in?e=send${suffix ? `&${suffix}` : ''}`);
}
