import { auth } from '@/lib/auth';
import { ssoProvider } from '@/lib/sso.config';

/**
 * The provider's redirect back to the site (Tal's decision 6). The only better-auth route mounted publicly, and
 * only for a provider that is switched on; everything else answers 404. better-auth checks the state against the
 * server-side record and its signed cookie, exchanges the code with the PKCE verifier, accepts only a verified
 * email (lib/sso.config.ts), links or creates the account, sets the session cookie and redirects to the
 * callback URL fixed when the flow started (/sign-in/sso/done). Apple answers with a form POST, which better-auth
 * turns into a GET on this same path so the SameSite=Lax state cookie is sent.
 */
async function handle(request: Request, { params }: { params: Promise<{ provider: string }> }): Promise<Response> {
  const { provider } = await params;
  if (!ssoProvider(provider)) return new Response('Not found', { status: 404 });
  const response = await auth().handler(request);
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  return new Response(response.body, { status: response.status, headers });
}

export { handle as GET, handle as POST };
