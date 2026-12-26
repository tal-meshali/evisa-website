/**
 * Sign-in by email code (better-auth, email OTP plugin), and "Continue with Google / Apple" when those are
 * configured (Tal's decision 6, lib/sso.config.ts). Sessions, codes and provider accounts live in Postgres, in
 * the schema "site_auth" (packages/db/migrations/0100_site_auth.sql). No passwords.
 * Codes: 6 digits, 10 minutes, 5 attempts, stored hashed, delivered through @evisa/emails.
 * Provider sign-in: authorization code with PKCE, state kept server-side (verification table) and bound to a
 * signed cookie; only a provider-verified email is accepted, and it is linked to the traveler account with the
 * same address. Only the callback route is mounted publicly (app/api/auth/callback/[provider]).
 */
import 'server-only';
import { betterAuth } from 'better-auth';
import { emailOTP, genericOAuth } from 'better-auth/plugins';
import pg from 'pg';
import { appleClientSecret } from './appleSecret';
import { DEV_DATABASE_URL, IS_PRODUCTION, SITE_IS_HTTPS, SITE_URL } from './env';
import { sendEmail } from './mail';
import { getMessages } from '@/messages/server';
import { APPLE_ORIGIN, ssoAccountLinking, ssoProvider, ssoUserProblem, testIssuer, TEST_PROVIDER_ID } from './sso.config';

export const CODE_MINUTES = 10;
const DEV_SECRET = 'dev-only-site-auth-secret-not-for-production-use';

/** The auth secret; also keys the sealed pending-start cookie (lib/pendingStart.ts). */
export function authSecret(): string {
  const secret = process.env.SITE_AUTH_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (!secret && IS_PRODUCTION && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('SITE_AUTH_SECRET is required in production');
  return secret ?? DEV_SECRET;
}

/** better-auth's social providers and the test provider (generic OAuth), from the environment. */
function providerOptions(env: NodeJS.ProcessEnv = process.env) {
  const socialProviders: Record<string, unknown> = {};
  if (ssoProvider('google', env)) {
    socialProviders.google = { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET!, prompt: 'select_account' };
  }
  if (ssoProvider('apple', env)) {
    const clientSecret = appleClientSecret({ teamId: env.APPLE_TEAM_ID!, keyId: env.APPLE_KEY_ID!, clientId: env.APPLE_CLIENT_ID!, privateKey: env.APPLE_PRIVATE_KEY! });
    socialProviders.apple = { clientId: env.APPLE_CLIENT_ID!, clientSecret };
  }
  const issuer = testIssuer(env);
  const test = issuer
    ? genericOAuth({
        config: [{
          providerId: TEST_PROVIDER_ID,
          clientId: env.SSO_TEST_CLIENT_ID!,
          clientSecret: env.SSO_TEST_CLIENT_SECRET || undefined,
          authorizationUrl: new URL('/authorize', issuer).toString(),
          tokenUrl: new URL('/token', issuer).toString(),
          userInfoUrl: new URL('/userinfo', issuer).toString(),
          scopes: ['openid', 'email'],
          pkce: true,
        }],
      })
    : null;
  return { socialProviders, test };
}

function build() {
  const secret = authSecret();
  const sso = providerOptions();
  // Production requires DATABASE_URL (the application role; checked at start-up in instrumentation.ts).
  // Development falls back to the application role from .env.example, never to the owner (review S8).
  const connectionString = process.env.DATABASE_URL ?? (IS_PRODUCTION ? undefined : DEV_DATABASE_URL);
  if (!connectionString) throw new Error('DATABASE_URL is required in production');
  const pool = new pg.Pool({
    connectionString,
    max: 5,
    options: '-c search_path=site_auth',
  });
  return betterAuth({
    baseURL: SITE_URL,
    basePath: '/api/auth',
    secret,
    database: pool,
    session: { expiresIn: 60 * 60 * 24 * 30, updateAge: 60 * 60 * 24 },
    advanced: {
      cookiePrefix: 'dv_site',
      useSecureCookies: SITE_IS_HTTPS,
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax', path: '/' },
    },
    // The site has its own limiters (lib/ratelimit.ts): code emails per address, per client IP and per process,
    // and failed codes per address (review S2). The auth API is not mounted publicly, so better-auth's own
    // limiter (keyed on the request IP of a route it never serves) would add nothing.
    rateLimit: { enabled: false },
    // A provider callback that fails before its own error URL is known (bad state) lands on the sign-in page.
    onAPIError: { errorURL: `${SITE_URL}/sign-in` },
    // Apple answers with a form POST from its own origin to the callback route.
    trustedOrigins: ssoProvider('apple') ? [SITE_URL, APPLE_ORIGIN] : [SITE_URL],
    socialProviders: sso.socialProviders,
    account: { accountLinking: ssoAccountLinking() },
    // Runs before a provider identity creates a user, is linked to one, or signs in again: only a verified email.
    user: { validateUserInfo: (data) => ssoUserProblem(data) ?? undefined },
    plugins: [
      ...(sso.test ? [sso.test] : []),
      emailOTP({
        otpLength: 6,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: 5,
        storeOTP: 'hashed',
        async sendVerificationOTP({ email, otp, type }) {
          if (type !== 'sign-in') return;
          await sendEmail((await getMessages()).locale, 'sign_in_code', { code: otp, expiresInMinutes: CODE_MINUTES }, email);
        },
      }),
    ],
  });
}

type Auth = ReturnType<typeof build>;
const globalRef = globalThis as unknown as { __evisaSiteAuth?: Auth; __evisaSiteAuthAt?: number };
/** Apple's signed client secret lasts 150 days; the instance is rebuilt (with a fresh one) every 30 days. */
const REBUILD_MS = 30 * 24 * 60 * 60 * 1000;

export function auth(): Auth {
  const now = Date.now();
  if (globalRef.__evisaSiteAuth && ssoProvider('apple') && now - (globalRef.__evisaSiteAuthAt ?? now) > REBUILD_MS) {
    globalRef.__evisaSiteAuth = undefined;
  }
  if (!globalRef.__evisaSiteAuth) {
    globalRef.__evisaSiteAuth = build();
    globalRef.__evisaSiteAuthAt = now;
  }
  return globalRef.__evisaSiteAuth;
}
