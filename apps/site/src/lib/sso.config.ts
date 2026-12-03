/**
 * "Continue with Google / Apple" (Tal's decision 6). Pure: reads only the environment it is given, so the proxy
 * (CSP), the start-up check, the pages and the unit tests share one answer to "which providers are on".
 *
 * - Google is on when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are both set.
 * - Apple is on when APPLE_CLIENT_ID (the Services ID), APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY are all
 *   set (the client secret is a JWT the site signs with that key, lib/appleSecret.ts).
 * - The test provider (a local mock OIDC server, e2e only) is on when SSO_TEST_ISSUER points at 127.0.0.1 or
 *   localhost, SSO_TEST_CLIENT_ID is set, and NODE_ENV is not production. It never reaches Google or Apple.
 * Without these variables no button shows and the callback route answers 404.
 *
 * Rules every provider follows (see DESIGN.md):
 * - only an email address the provider says is verified is accepted (`ssoUserProblem`, run by better-auth's
 *   `user.validateUserInfo` before any user is created, any account is linked, or a linked user signs in);
 * - a verified address that already has a traveler account is linked to it (the providers are "trusted" for
 *   linking, and the existing account must itself be verified, which every email-code account is);
 * - a different address from the account's is never linked.
 */

export type SsoProviderId = 'google' | 'apple' | 'test-oidc';

export interface SsoProvider {
  id: SsoProviderId;
  /** Shown on the button: "Continue with {name}". */
  name: string;
  /** The provider's sign-in page origin: the only extra origin the site's form-action CSP allows. */
  origin: string;
}

type Env = Record<string, string | undefined>;

const set = (v: string | undefined): v is string => typeof v === 'string' && v.trim() !== '';

export const GOOGLE_ORIGIN = 'https://accounts.google.com';
export const APPLE_ORIGIN = 'https://appleid.apple.com';
export const TEST_PROVIDER_ID = 'test-oidc';

/** The test issuer's origin when it is a loopback http(s) URL, else null. */
export function testIssuer(env: Env): URL | null {
  if (env.NODE_ENV === 'production' || !set(env.SSO_TEST_ISSUER) || !set(env.SSO_TEST_CLIENT_ID)) return null;
  try {
    const url = new URL(env.SSO_TEST_ISSUER);
    if (!/^https?:$/.test(url.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

/** The providers that are switched on, in button order (Google, Apple, then the test provider). */
export function ssoProviders(env: Env = process.env): SsoProvider[] {
  const out: SsoProvider[] = [];
  if (set(env.GOOGLE_CLIENT_ID) && set(env.GOOGLE_CLIENT_SECRET)) out.push({ id: 'google', name: 'Google', origin: GOOGLE_ORIGIN });
  if (set(env.APPLE_CLIENT_ID) && set(env.APPLE_TEAM_ID) && set(env.APPLE_KEY_ID) && set(env.APPLE_PRIVATE_KEY)) out.push({ id: 'apple', name: 'Apple', origin: APPLE_ORIGIN });
  const test = testIssuer(env);
  if (test) out.push({ id: TEST_PROVIDER_ID, name: 'Test sign-in', origin: test.origin });
  return out;
}

export function ssoProvider(id: unknown, env: Env = process.env): SsoProvider | null {
  return ssoProviders(env).find((p) => p.id === id) ?? null;
}

/** Origins the `form-action` CSP must allow so the "Continue with …" form may redirect to the provider. */
export function ssoFormActionOrigins(env: Env = process.env): string[] {
  return [...new Set(ssoProviders(env).map((p) => p.origin))];
}

/** Half-configured providers, and the test provider in production: start-up problems in production. */
export function ssoEnvProblems(env: Env = process.env): string[] {
  const problems: string[] = [];
  const google = [env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET];
  if (google.some(set) && !google.every(set)) problems.push('Google sign-in needs both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET');
  const apple = [env.APPLE_CLIENT_ID, env.APPLE_TEAM_ID, env.APPLE_KEY_ID, env.APPLE_PRIVATE_KEY];
  if (apple.some(set) && !apple.every(set)) problems.push('Apple sign-in needs APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY');
  if (env.NODE_ENV === 'production' && set(env.SSO_TEST_ISSUER)) problems.push('SSO_TEST_ISSUER is for tests only and must not be set in production');
  return problems;
}

/** What better-auth's `user.validateUserInfo` receives (the parts this rule reads). */
export interface SsoIdentity {
  user: { email?: unknown; emailVerified?: unknown };
  source: { method: string; action: string };
}

/**
 * Null when the identity may be used. A provider sign-in (`oauth`) must come with an email address the provider
 * marks verified, on every action: creating a user, linking to an existing one, and signing in again.
 * Other methods (the email code) are not judged here.
 */
export function ssoUserProblem({ user, source }: SsoIdentity): { error: 'email_not_verified' | 'email_missing'; errorDescription: string } | null {
  if (source.method !== 'oauth' && !source.method.startsWith('sso')) return null;
  if (typeof user.email !== 'string' || !user.email.includes('@')) return { error: 'email_missing', errorDescription: 'The provider did not share an email address.' };
  const verified = user.emailVerified === true || user.emailVerified === 'true';
  if (!verified) return { error: 'email_not_verified', errorDescription: 'The provider has not verified this email address.' };
  return null;
}

/**
 * Account linking for better-auth: on, only for the providers that are switched on, only to an account whose
 * own email is verified, and never across different addresses.
 */
export function ssoAccountLinking(env: Env = process.env) {
  return {
    enabled: true,
    trustedProviders: ssoProviders(env).map((p) => p.id),
    allowDifferentEmails: false,
    requireLocalEmailVerified: true,
  };
}

/** The sign-in error codes the sign-in page explains; anything else gets the generic sentence. */
export function ssoErrorKind(code: string | null | undefined): 'unverified' | 'failed' | null {
  if (!code) return null;
  return code === 'email_not_verified' || code === 'email_missing' ? 'unverified' : 'failed';
}
