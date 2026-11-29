/**
 * Environment of the back office, read in one place. Server only.
 * Values come from the repo-root `.env` (the package scripts load it); nothing here is sent to a browser.
 */
import 'server-only';
import { isAbsolute, resolve } from 'node:path';

const env = process.env;

/** Repo root, from the app's working directory (`apps/backoffice`). */
const repoRoot = resolve(process.cwd(), '..', '..');

/** Relative data directories are resolved against `packages/db`, where the migrate and seed scripts run. */
const dataDir = (value: string | undefined, fallback: string): string => {
  const v = value || fallback;
  return isAbsolute(v) ? v : resolve(repoRoot, 'packages', 'db', v);
};

export const ENV = {
  isProduction: env.NODE_ENV === 'production',
  databaseUrl: env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev',
  backofficeUrl: (env.BACKOFFICE_URL ?? 'http://localhost:3001').replace(/\/+$/, ''),
  siteUrl: (env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
  fileStoreDir: dataDir(env.FILE_STORE_DIR, '.data/files'),
  mailOutboxDir: dataDir(env.MAIL_OUTBOX_DIR, '.data/outbox'),
  mailFrom: env.MAIL_FROM ?? 'Back office <support@example.test>',
  /**
   * Secret of the staff sign-in library. Required in production; the development fallback is derived from
   * nothing secret and is refused when NODE_ENV is production.
   */
  authSecret: env.BO_AUTH_SECRET ?? '',
  /**
   * PENDING plan decision 3 (which mailbox goes on government applications). Until Tal decides, one
   * agency mailbox for every order, from the environment. Empty = "No mailbox is set for this order".
   */
  agencyMailbox: (env.BO_AGENCY_MAILBOX ?? '').trim(),
  /** Labels of the company cards used for government fees (open question 8). Labels only, never numbers. */
  govFeeCardLabels: (env.GOV_FEE_CARD_LABELS ?? 'Company card').split('|').map((s) => s.trim()).filter(Boolean),
  /** Development and tests only: replaces the official portal link (for example by a local mock on 127.0.0.1). */
  portalUrlOverride: env.NODE_ENV === 'production' && env.BO_ALLOW_PORTAL_OVERRIDE !== '1' ? '' : (env.BO_PORTAL_URL_OVERRIDE ?? ''),
} as const;

export const DEV_AUTH_SECRET = 'dev-only-back-office-secret-not-for-production-0000';
