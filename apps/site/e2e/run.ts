/**
 * End-to-end runner: a fresh database from createTestDatabase(), the db package's seed (fake data only), a
 * Next.js dev server on port 3000 pointed at that database, then Playwright. Everything is torn down after.
 *
 *   pnpm --filter @evisa/site test:e2e            (stop any other server on port 3000 first)
 *
 * Arguments after the script name are passed to `playwright test` (for example a file or `-g "Morocco"`).
 * Nothing here contacts an outside host: the server, the stub gateway, the file mailer and the mock sign-in
 * provider (e2e/mock-oidc.ts, 127.0.0.1:3990) are all local.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getCountry, publicProjection, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import { devCountries } from '@evisa/db';
import { createTestDatabase } from '@evisa/db/testing';
import { startMockOidc, type MockOidc } from './mock-oidc';

const here = dirname(fileURLToPath(import.meta.url));
const siteDir = resolve(here, '..');
const repoRoot = resolve(siteDir, '../..');
const PORT = 3000;
const BASE = `http://localhost:${PORT}`;
/** The local mock sign-in provider ("Continue with …" tests); Google and Apple are never contacted. */
const OIDC_PORT = 3990;

function run(cmd: string, args: string[], opts: { cwd: string; env: NodeJS.ProcessEnv }): Promise<number> {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, env: opts.env, stdio: 'inherit' });
    child.on('exit', (code) => done(code ?? 1));
  });
}

async function waitFor(url: string, ms: number): Promise<void> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const r = await fetch(url, { redirect: 'manual' });
      if (r.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not answer at ${url}`);
}

async function portFree(): Promise<boolean> {
  try {
    await fetch(BASE, { redirect: 'manual' });
    return false;
  } catch {
    return true;
  }
}

async function main() {
  if (!(await portFree())) throw new Error(`Port ${PORT} is in use. Stop the other server first.`);
  const tmp = await mkdtemp(join(tmpdir(), 'evisa-site-e2e-'));
  const dirs = { files: join(tmp, 'files'), outbox: join(tmp, 'outbox'), stub: join(tmp, 'stub-charges') };
  const t = await createTestDatabase({ countries: devCountries(getCountry) });
  let server: ChildProcess | undefined;
  let oidc: MockOidc | undefined;
  let code = 1;
  try {
    oidc = await startMockOidc({ port: OIDC_PORT, clientId: 'site-e2e', clientSecret: 'site-e2e-fake-secret', redirectUri: `${BASE}/api/auth/callback/test-oidc` });
    // 1. Seed through the service layer, with the same keys and file store the server will use.
    const seedEnv: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'development', DATABASE_URL: t.ownerConnectionString, DATABASE_ADMIN_URL: t.ownerConnectionString, FILE_STORE_DIR: dirs.files };
    const seeded = await run(join(repoRoot, 'node_modules/.bin/tsx'), ['--env-file-if-exists=../../.env', 'src/seed.ts'], { cwd: join(repoRoot, 'packages/db'), env: seedEnv });
    if (seeded !== 0) throw new Error('seed failed');

    // 2. What the tests need to fill in the forms: the public projection of the two countries under test.
    const fixture: Record<string, unknown> = {};
    for (const c of ['LK', 'MA', 'VN']) {
      const config = getCountry(c) as OfferedCountry;
      const pub = publicProjection(config);
      fixture[c] = { name: config.content.name.en, slug: config.content.slug, dateKeys: tripDateKeys(config), fields: pub.fields, documents: pub.documents, declarations: pub.declarations };
    }
    const fixtureFile = join(tmp, 'countries.json');
    await writeFile(fixtureFile, JSON.stringify(fixture));

    // 3. The site, in development mode (the stub gateway and the file mailer run only there). Webpack, not
    //    Turbopack: Turbopack watches the whole monorepo, and the sibling app's build output reloads our pages.
    const serverEnv: NodeJS.ProcessEnv = {
      ...process.env,
      NODE_ENV: 'development',
      NEXT_TELEMETRY_DISABLED: '1',
      NEXT_DIST_DIR: '.next-e2e',
      DATABASE_URL: t.connectionString,
      DATABASE_ADMIN_URL: t.ownerConnectionString,
      SITE_URL: BASE,
      FILE_STORE_DIR: dirs.files,
      MAIL_TRANSPORT: 'file',
      MAIL_OUTBOX_DIR: dirs.outbox,
      PAYMENT_GATEWAY: 'stub',
      PAYMENT_STUB_STORE_DIR: dirs.stub,
      PAYMENT_STUB_CHECKOUT_URL: `${BASE}/stub-gateway/checkout`,
      // The production defaults for addresses and failed codes; a per-IP limit the browser tests stay under.
      // One trusted proxy hop lets the security tests choose their client address (review S1, S12).
      RATE_LIMIT_IP: '20',
      RATE_LIMIT_EMAIL: '5',
      TRUSTED_PROXY_HOPS: '1',
      // "Continue with …" against the local mock provider only (lib/sso.config.ts). Real providers stay off.
      SSO_TEST_ISSUER: oidc.issuer,
      SSO_TEST_CLIENT_ID: oidc.clientId,
      SSO_TEST_CLIENT_SECRET: oidc.clientSecret,
      GOOGLE_CLIENT_ID: '',
      GOOGLE_CLIENT_SECRET: '',
      APPLE_CLIENT_ID: '',
      APPLE_PRIVATE_KEY: '',
    };
    server = spawn(join(siteDir, 'node_modules/.bin/next'), ['dev', '--webpack', '-p', String(PORT)], { cwd: siteDir, env: serverEnv, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    server.stdout?.on('data', (d: Buffer) => process.env.E2E_SERVER_LOG && process.stdout.write(d));
    server.stderr?.on('data', (d: Buffer) => process.stderr.write(d));
    await waitFor(`${BASE}/robots.txt`, 120_000);
    // Compile the routes once so that a first visit in a test is not reloaded by the dev server.
    const someId = '00000000-0000-4000-8000-000000000000';
    for (const path of ['/', '/visa/sri-lanka', '/visa/morocco', '/check', '/apply/new?country=LK', '/sign-in', '/sign-in/code', '/sign-in/sso/done', '/api/auth/callback/test-oidc', '/trips', `/apply/${someId}/trip`, `/apply/${someId}/travelers`, `/apply/${someId}/documents`, `/apply/${someId}/review`, `/apply/${someId}/pay/return`, `/apply/${someId}/confirmation`, `/trips/DV-00000/fix/${someId}`, '/stub-gateway/checkout?ref=x', '/legal/privacy']) {
      await fetch(`${BASE}${path}`, { redirect: 'manual' }).catch(() => undefined);
    }

    // 4. Playwright.
    code = await run(join(siteDir, 'node_modules/.bin/playwright'), ['test', '--trace', 'off', ...process.argv.slice(2)], {
      cwd: siteDir,
      env: { ...process.env, E2E_BASE_URL: BASE, E2E_OUTBOX_DIR: dirs.outbox, E2E_COUNTRIES: fixtureFile, E2E_DATABASE_URL: t.ownerConnectionString },
    });
  } finally {
    if (server?.pid) {
      try {
        process.kill(-server.pid, 'SIGTERM');
      } catch {
        /* already gone */
      }
    }
    await new Promise((r) => setTimeout(r, 1000));
    await oidc?.close();
    await t.drop();
    await rm(tmp, { recursive: true, force: true });
  }
  process.exit(code);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
