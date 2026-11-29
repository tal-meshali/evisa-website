/**
 * Staff sign-in: better-auth with email + password and its two-factor plugin (authenticator codes and
 * recovery codes). This app owns no password or code logic.
 *
 * - The library's HTTP handler is NOT mounted. Every call goes through `auth.api.*` from this app's own
 *   server actions, so there is no public sign-up, no "trust this device" and no endpoint a browser can
 *   call with its own parameters.
 * - Tables live in the Postgres schema `bo_auth` (migration 0200_backoffice_auth.sql).
 * - Sessions: 8 hours absolute (checked in `lib/session.ts`) and 30 minutes idle, enforced on the server
 *   (review S7). The library never slides a session by itself (`disableSessionRefresh`): a session row is
 *   created with `expiresAt` 30 minutes ahead, and only a person's own action moves it
 *   (`extendIdleWindow` in `lib/session.ts`, called by server actions and the idle guard's keep-alive). Page
 *   loads and the automatic refresh do not. The cookie itself lives up to the 8-hour limit.
 * - `session.mfaVerifiedAt` is set only when a session is created by a second-factor verification
 *   (sign-in code, recovery code, or the enrolment check), and by the step-up action.
 */
import 'server-only';
import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { twoFactor } from 'better-auth/plugins/two-factor';
import pg from 'pg';
import { DEV_AUTH_SECRET, ENV } from './env';

export const AUTH_SCHEMA = 'bo_auth';
export const ISSUER = 'Discovery Visas Back office';
export const SESSION_IDLE_SECONDS = 30 * 60;
export const SESSION_ABSOLUTE_SECONDS = 8 * 60 * 60;
export const INVITE_SECONDS = 72 * 60 * 60;
export const RESET_SECONDS = 30 * 60;
export const PASSWORD_MIN = 12;

function secret(): string {
  if (ENV.authSecret.length >= 32) return ENV.authSecret;
  // `next build` evaluates modules with NODE_ENV=production but serves nothing; refuse only at run time.
  if (ENV.isProduction && process.env.NEXT_PHASE !== 'phase-production-build')
    throw new Error('BO_AUTH_SECRET (32 characters or more) is required in production.');
  return DEV_AUTH_SECRET;
}

const g = globalThis as unknown as { __boAuthPool?: pg.Pool };
/** One pool for the auth tables; `search_path` pins every query to the `bo_auth` schema. */
export const authPool: pg.Pool = (g.__boAuthPool ??= new pg.Pool({
  connectionString: ENV.databaseUrl,
  max: 5,
  options: `-c search_path=${AUTH_SCHEMA}`,
}));

/** Password-reset emails are handed to this hook; `lib/staff-mail.ts` sets it. The invite command never sends one. */
type ResetSender = (input: { email: string; url: string }) => Promise<void>;
const hooks: { sendReset: ResetSender | null } = { sendReset: null };
export const setResetSender = (fn: ResetSender | null): void => { hooks.sendReset = fn; };

const secure = ENV.backofficeUrl.startsWith('https://');
/** Every `bo_` cookie is Secure whenever the app is served over https (review N5). */
export const cookieSecure = secure;
const cookie = (name: string) => ({ name });

export const auth = betterAuth({
  appName: ISSUER,
  baseURL: ENV.backofficeUrl,
  basePath: '/api/auth',
  secret: secret(),
  database: authPool,
  trustedOrigins: [ENV.backofficeUrl],
  telemetry: { enabled: false },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: 200,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: RESET_SECONDS,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      await hooks.sendReset?.({ email: user.email, url: `${ENV.backofficeUrl}/reset-password/${token}` });
    },
  },
  user: {
    additionalFields: {
      /** Set when the staff member confirmed they saved the recovery codes (last step of enrolment). */
      enrolledAt: { type: 'date', required: false, input: false },
    },
  },
  session: {
    // The cookie's lifetime. The idle limit is the row's `expiresAt`, set below and moved only by actions.
    expiresIn: SESSION_ABSOLUTE_SECONDS,
    disableSessionRefresh: true,
    additionalFields: {
      mfaVerifiedAt: { type: 'date', required: false, input: false },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session, ctx) => {
          // Only a second-factor verification may mark a session as verified.
          const path = ctx?.path ?? '';
          const verified = path.startsWith('/two-factor/verify-');
          return { data: { ...session, expiresAt: new Date(Date.now() + SESSION_IDLE_SECONDS * 1000), mfaVerifiedAt: verified ? new Date() : null } };
        },
      },
    },
  },
  advanced: {
    useSecureCookies: secure,
    database: { generateId: 'uuid' },
    defaultCookieAttributes: { sameSite: 'strict', httpOnly: true, secure, path: '/' },
    cookies: {
      session_token: cookie('bo_session'),
      session_data: cookie('bo_session_data'),
      account_data: cookie('bo_account_data'),
      dont_remember: cookie('bo_dont_remember'),
      two_factor: cookie('bo_two_factor'),
      trust_device: cookie('bo_trust_device'),
    },
  },
  plugins: [
    twoFactor({
      issuer: ISSUER,
      totpOptions: { digits: 6, period: 30 },
      backupCodeOptions: { amount: 10, length: 10 },
      twoFactorCookieMaxAge: 10 * 60,
      accountLockout: { enabled: true, maxFailedAttempts: 5, durationSeconds: 15 * 60 },
    }),
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
