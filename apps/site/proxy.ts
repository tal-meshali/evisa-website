import { NextResponse, type NextRequest } from 'next/server';
import { asLocale, LANG_COOKIE, LANG_COOKIE_OPTIONS, LANG_HEADER, LANG_PARAM } from './src/i18n/locale';
import { ssoFormActionOrigins } from './src/lib/sso.config';

/**
 * Content security policy with a per-request nonce. No 'unsafe-inline' for styles or scripts: the site ships
 * no style attributes, and Next.js puts the nonce on its own inline scripts when it sees it in the request
 * header. Development adds 'unsafe-eval' (React's debugging needs it) and the dev server's websocket.
 */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === 'development';
  const formAction = ["'self'", ...(process.env.PAYMENT_GATEWAY_ORIGIN ? [process.env.PAYMENT_GATEWAY_ORIGIN] : []), ...ssoFormActionOrigins()];
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? ` 'unsafe-eval'` : ''}`,
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' blob: data:`,
    `font-src 'self'`,
    `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
    // The passport reader (src/client/passportOcr.ts) runs in a worker served from /ocr on this origin.
    `worker-src 'self'`,
    // A form post may be redirected to the payment provider's page, or to a sign-in provider's page ("Continue with
    // Google / Apple", only those switched on); their origins are listed here, nothing else.
    `form-action ${formAction.join(' ')}`,
    `frame-ancestors 'none'`,
    `base-uri 'self'`,
    `object-src 'none'`,
  ].join('; ');
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('content-security-policy', csp);
  headers.set('x-pathname', request.nextUrl.pathname + request.nextUrl.search);
  // `?lang=he` (search results, shared links) shows that language and keeps it for the pages opened from there.
  const lang = asLocale(request.nextUrl.searchParams.get(LANG_PARAM));
  headers.delete(LANG_HEADER);
  if (lang) headers.set(LANG_HEADER, lang);
  const response = NextResponse.next({ request: { headers } });
  // Not on a post: the language switch may be setting the cookie in the same answer.
  if (lang && request.method === 'GET') response.cookies.set(LANG_COOKIE, lang, LANG_COOKIE_OPTIONS);
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [{ source: '/((?!_next/static|_next/image|favicon.ico|ocr/).*)', missing: [{ type: 'header', key: 'next-router-prefetch' }] }],
};
