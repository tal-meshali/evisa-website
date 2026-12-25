/**
 * End-to-end runner for the back office: a fresh database from createTestDatabase(), the db package's seed
 * (fake data only), two staff invited through the same library as the CLI, a Next.js dev server on port
 * 3001 pointed at that database as the application role, then Playwright. Everything is torn down after.
 *
 *   pnpm --filter @evisa/backoffice test:e2e          (stop any other server on port 3001 first)
 *
 * Arguments are passed to `playwright test`. Nothing here contacts an outside host.
 *
 * When the Morocco mock is there (`<EVISA_MOCKS_DIR or /mnt/project-files>/morocco-evisa-mock`), it is started on
 * 127.0.0.1 and automatic filing runs against it (BO_BROWSER_FILING=mock, headless); otherwise that spec skips.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { devCountries, versionedCountries } from '@evisa/db';
import { createTestDatabase } from '@evisa/db/testing';

const here = dirname(fileURLToPath(import.meta.url));
const appDir = resolve(here, '..');
const repoRoot = resolve(appDir, '../..');
const PORT = 3001;
const BASE = `http://localhost:${PORT}`;
const MA_MOCK_PORT = 8292;
const maMockScript = join(process.env.EVISA_MOCKS_DIR || '/mnt/project-files', 'morocco-evisa-mock', 'server.py');

function run(cmd: string, args: string[], opts: { cwd: string; env: NodeJS.ProcessEnv; capture?: boolean }): Promise<{ code: number; out: string }> {
  return new Promise((done) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, env: opts.env, stdio: opts.capture ? ['ignore', 'pipe', 'inherit'] : 'inherit' });
    let out = '';
    child.stdout?.on('data', (d: Buffer) => { out += d.toString(); });
    child.on('exit', (code) => done({ code: code ?? 1, out }));
  });
}

async function waitFor(url: string, ms: number): Promise<void> {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const r = await fetch(url, { redirect: 'manual' });
      if (r.status < 500) return;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not answer at ${url}`);
}

async function portFree(): Promise<boolean> {
  try { await fetch(BASE, { redirect: 'manual' }); return false; } catch { return true; }
}

async function main() {
  if (!(await portFree())) throw new Error(`Port ${PORT} is in use. Stop the other server first.`);
  const tmp = await mkdtemp(join(tmpdir(), 'evisa-bo-e2e-'));
  const dirs = { files: join(tmp, 'files'), outbox: join(tmp, 'outbox'), agencyMailbox: join(tmp, 'agency-mailbox') };
  const t = await createTestDatabase({ countries: devCountries(versionedCountries) });
  let server: ChildProcess | undefined;
  let maMock: ChildProcess | undefined;
  let code = 1;
  try {
    // 1. Seed through the service layer as the owner, with the file store the server will use.
    const seedEnv: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'development', DATABASE_URL: t.connectionString, DATABASE_ADMIN_URL: t.ownerConnectionString, FILE_STORE_DIR: dirs.files, SEED_SPLIT_FAMILY_ORDER: '1', SEED_AUTO_FILING_ORDER: existsSync(maMockScript) ? '1' : '0' };
    const seeded = await run(join(repoRoot, 'node_modules/.bin/tsx'), ['--env-file-if-exists=../../.env', 'src/seed.ts'], { cwd: join(repoRoot, 'packages/db'), env: seedEnv });
    if (seeded.code !== 0) throw new Error('seed failed');

    // 2. Staff: the seeded staff rows get sign-in accounts through the invite CLI, as the application role.
    const appEnv: NodeJS.ProcessEnv = {
      ...process.env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', DATABASE_URL: t.connectionString, DATABASE_ADMIN_URL: t.ownerConnectionString,
      FILE_STORE_DIR: dirs.files, MAIL_TRANSPORT: 'file', MAIL_OUTBOX_DIR: dirs.outbox, BACKOFFICE_URL: BASE, BO_COUNTRIES_AS_IS: '1',
      BO_AGENCY_MAILBOX: 'filings@agency.example.test', BO_AGENCY_MAILBOX_DIR: dirs.agencyMailbox, GOV_FEE_CARD_LABELS: 'Agency Visa ending 0000 (fake)|Agency Mastercard ending 1111 (fake)',
    };
    // Automatic filing against the local Morocco mock (safe mode, loopback only).
    let maMockUrl = '';
    if (existsSync(maMockScript)) {
      const mockEnv: Record<string, string | undefined> = {};
      for (const [k, v] of Object.entries(process.env)) if (!k.startsWith('MOCK_')) mockEnv[k] = v;
      maMock = spawn('python3', ['-I', maMockScript], { env: { ...(mockEnv as NodeJS.ProcessEnv), MOCK_HOST: '127.0.0.1', MOCK_PORT: String(MA_MOCK_PORT), MOCK_QUIET: '1', MOCK_DECIDE_SECONDS: '3600' }, stdio: 'ignore' });
      maMockUrl = `http://127.0.0.1:${MA_MOCK_PORT}/`;
      await waitFor(`${maMockUrl}healthz`, 15_000);
      // The debugging port lets the test play the person (CAPTCHA, test card) on the mock; never on a live run.
      Object.assign(appEnv, { BO_PORTAL_URL_OVERRIDE: maMockUrl, BO_BROWSER_FILING: 'mock', BO_BROWSER_FILING_HEADLESS: '1', BO_BROWSER_FILING_DEBUG_PORT: '9340', BO_BROWSER_FILING_POLL_MS: '3000' });
    }
    const invites: Record<string, string> = {};
    for (const [email, role] of [['admin@staff.test', 'admin'], ['agent@staff.test', 'agent']] as const) {
      const r = await run(join(repoRoot, 'node_modules/.bin/tsx'), ['--conditions', 'react-server', '--env-file-if-exists=../../.env', 'scripts/invite.ts', '--email', email, '--role', role], { cwd: appDir, env: appEnv, capture: true });
      const url = /https?:\/\/\S+\/invite\/\S+/.exec(r.out)?.[0];
      if (r.code !== 0 || !url) throw new Error(`invite failed for ${role}`);
      invites[role] = url;
    }
    const fixtureFile = join(tmp, 'staff.json');
    await writeFile(fixtureFile, JSON.stringify({ invites }));

    // 3. The back office, in development mode, in its own build folder, compiled from scratch each run
    //    (a persisted Turbopack cache from an earlier run can serve stale server-action ids).
    await rm(join(appDir, '.next-e2e'), { recursive: true, force: true });
    server = spawn(join(appDir, 'node_modules/.bin/next'), ['dev', '-p', String(PORT)], { cwd: appDir, env: { ...appEnv, NEXT_DIST_DIR: '.next-e2e' }, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    server.stdout?.on('data', (d: Buffer) => process.env.E2E_SERVER_LOG && process.stdout.write(d));
    server.stderr?.on('data', (d: Buffer) => process.stderr.write(d));
    await waitFor(`${BASE}/robots.txt`, 120_000);
    for (const path of ['/sign-in', '/sign-in/code', '/enrol', '/invite/x', '/applications', '/countries', '/account']) {
      await fetch(`${BASE}${path}`, { redirect: 'manual' }).catch(() => undefined);
    }

    // 4. Playwright.
    code = (await run(join(appDir, 'node_modules/.bin/playwright'), ['test', '--trace', 'off', ...process.argv.slice(2)], {
      // E2E_DATABASE_URL: the scratch database's owner, for checks the specs make on access-log rows and for set-up
      // such as ageing a session (never evisa_dev).
      cwd: appDir, env: { ...process.env, E2E_BASE_URL: BASE, E2E_STAFF: fixtureFile, E2E_OUTBOX_DIR: dirs.outbox, E2E_AGENCY_MAILBOX_DIR: dirs.agencyMailbox, E2E_DATABASE_URL: t.ownerConnectionString, E2E_MA_MOCK_URL: maMockUrl },
    })).code;
  } finally {
    if (server?.pid) { try { process.kill(-server.pid, 'SIGTERM'); } catch { /* already gone */ } }
    maMock?.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 1000));
    await t.drop();
    await rm(tmp, { recursive: true, force: true });
  }
  process.exit(code);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
