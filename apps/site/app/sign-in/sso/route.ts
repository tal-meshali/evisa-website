import { auth } from '@/lib/auth';
import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { safeNext } from '@/lib/session';
import { ssoProvider } from '@/lib/sso.config';

/**
 * "Continue with Google / Apple" (Tal's decision 6). Starts the provider's authorization-code flow with PKCE:
 * better-auth stores the state and the code verifier server-side and binds them to a signed, HttpOnly cookie;
 * the answer is a 303 to the provider's own page (the only extra origin `form-action` allows, proxy.ts).
 * After the provider, its callback (app/api/auth/callback/[provider]) signs the traveler in and comes back to
 * /sign-in/sso/done with the same `next`, which is a relative path on this site only (`safeNext`).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const form = await request.formData();
  const next = safeNext(form.get('next') as string | null);
  const withNext = (path: string, extra = '') => {
    const params = new URLSearchParams(extra);
    if (next) params.set('next', next);
    const q = params.toString();
    return q ? `${path}?${q}` : path;
  };
  const provider = ssoProvider(form.get('provider'));
  if (!provider) return seeOther(withNext('/sign-in'));
  try {
    const result = await auth().api.signInSocial({
      body: { provider: provider.id, callbackURL: withNext('/sign-in/sso/done'), errorCallbackURL: withNext('/sign-in'), disableRedirect: true },
      headers: request.headers,
      returnHeaders: true,
    });
    const url = result.response.url;
    // The redirect goes to the provider this button names, nowhere else.
    if (!url || new URL(url).origin !== provider.origin) return seeOther(withNext('/sign-in', 'error=sso'));
    const headers = new Headers();
    for (const cookie of result.headers.getSetCookie()) headers.append('Set-Cookie', cookie);
    return seeOther(url, headers);
  } catch (error) {
    console.error('provider sign-in not started', error instanceof Error ? error.name : 'error');
    return seeOther(withNext('/sign-in', 'error=sso'));
  }
}
