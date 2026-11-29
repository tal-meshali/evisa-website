/**
 * Runs before every request (Next 16 `proxy.ts`).
 *
 * 1. Content security policy with a per-request nonce. No `unsafe-inline` for styles or scripts.
 * 2. `Cache-Control: no-store` and noindex on everything.
 * 3. A first gate: without the staff session cookie, only the sign-in pages are reachable. This is a
 *    convenience redirect; the real check is `requireStaff()` on the server, which also knows whether the
 *    session has a verified authenticator code.
 */
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC = [/^\/sign-in(\/.*)?$/, /^\/invite\/[^/]+$/, /^\/forgot-password$/, /^\/reset-password\/[^/]+$/, /^\/robots\.txt$/];
const SESSION_COOKIES = ['bo_session', '__Secure-bo_session'];
const TWO_FACTOR_COOKIES = ['bo_two_factor', '__Secure-bo_two_factor'];

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV !== 'production';
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self'",
    "img-src 'self' blob:",
    "font-src 'self'",
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join('; ');

  const hasSession = SESSION_COOKIES.some((n) => request.cookies.has(n));
  const isPublic = PUBLIC.some((re) => re.test(pathname));
  let response: NextResponse;
  if (!hasSession && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.search = '';
    // `next` is a path only, never a query string.
    if (pathname !== '/' && /^\/[A-Za-z0-9/_-]*$/.test(pathname) && !pathname.startsWith('/files')) url.searchParams.set('next', pathname);
    response = NextResponse.redirect(url, 303);
  } else if (!hasSession && /^\/sign-in\/(code|recovery-code)$/.test(pathname) && !TWO_FACTOR_COOKIES.some((n) => request.cookies.has(n))) {
    const url = request.nextUrl.clone();
    url.pathname = '/sign-in';
    url.search = '';
    response = NextResponse.redirect(url, 303);
  } else {
    const headers = new Headers(request.headers);
    headers.set('x-nonce', nonce);
    headers.set('content-security-policy', csp);
    response = NextResponse.next({ request: { headers } });
  }
  if (hasSession && pathname === '/applications' && request.method === 'GET') {
    // Where "Applications" in the breadcrumb returns to: the query string only. A passport term is never in a URL.
    response.cookies.set('bo_queue_return', request.nextUrl.search.slice(0, 300), { path: '/', sameSite: 'strict', httpOnly: true });
  }
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('Cache-Control', 'no-store, max-age=0');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}

export const config = {
  matcher: [{ source: '/((?!_next/static|_next/image|favicon.ico).*)' }],
};
