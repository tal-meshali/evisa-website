/**
 * Sign-in by email code (better-auth, email OTP plugin). Sessions and codes live in Postgres, in the
 * schema "site_auth" (packages/db/migrations/0100_site_auth.sql). No passwords, no social sign-in.
 * Codes: 6 digits, 10 minutes, 5 attempts, stored hashed, delivered through @evisa/emails.
 */
import 'server-only';
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';
import pg from 'pg';
import { DEV_DATABASE_URL, IS_PRODUCTION, SITE_IS_HTTPS, SITE_URL } from './env';
import { sendEmail } from './mail';

export const CODE_MINUTES = 10;
const DEV_SECRET = 'dev-only-site-auth-secret-not-for-production-use';

/** The auth secret; also keys the sealed pending-start cookie (lib/pendingStart.ts). */
export function authSecret(): string {
  const secret = process.env.SITE_AUTH_SECRET ?? process.env.BETTER_AUTH_SECRET;
  if (!secret && IS_PRODUCTION && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('SITE_AUTH_SECRET is required in production');
  return secret ?? DEV_SECRET;
}

function build() {
  const secret = authSecret();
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
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: 5,
        storeOTP: 'hashed',
        async sendVerificationOTP({ email, otp, type }) {
          if (type !== 'sign-in') return;
          await sendEmail('sign_in_code', { code: otp, expiresInMinutes: CODE_MINUTES }, email);
        },
      }),
    ],
  });
}

type Auth = ReturnType<typeof build>;
const globalRef = globalThis as unknown as { __evisaSiteAuth?: Auth };

export function auth(): Auth {
  globalRef.__evisaSiteAuth ??= build();
  return globalRef.__evisaSiteAuth;
}
