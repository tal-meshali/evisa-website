import 'server-only';

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
/**
 * The site's own origin. Outside production it defaults to the dev server; in production a missing or
 * non-https value stops the server at start-up (`productionEnvProblems`, called from instrumentation.ts),
 * because it would fail every Origin check and turn off Secure cookies (review S8).
 */
export const SITE_URL = (process.env.SITE_URL ?? (IS_PRODUCTION ? '' : 'http://localhost:3000')).replace(/\/$/, '');
export const SITE_IS_HTTPS = SITE_URL.startsWith('https://');
/** Development fallback for the database: the application role from .env.example, never the owner. */
export const DEV_DATABASE_URL = 'postgres://evisa_app_dev:evisa_app_dev_only@127.0.0.1:5432/evisa_dev';
/** Development or test exactly: the only modes in which dev transports and the stub gateway run unflagged. */
export const IS_DEV_OR_TEST = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
export const MAIL_FROM = process.env.MAIL_FROM ?? 'Discovery Visas (placeholder) <support@example.test>';

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Route handlers refuse a POST whose Origin is not the site itself (DESIGN 1.3). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (origin) return origin === SITE_URL;
  // Some browsers omit Origin on same-origin form posts; fall back to the fetch metadata header.
  const site = request.headers.get('sec-fetch-site');
  return site === 'same-origin';
}

/** 303 See Other to a path on this site. */
export function seeOther(path: string, headers?: HeadersInit): Response {
  const h = new Headers(headers);
  h.set('Location', path.startsWith('http') ? path : absoluteUrl(path));
  h.set('Cache-Control', 'no-store');
  return new Response(null, { status: 303, headers: h });
}

export function forbidden(): Response {
  return new Response('Forbidden', { status: 403 });
}

export { productionEnvProblems } from './env.check';
