import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/** A preinstalled Chromium when the one this Playwright version expects is not there (no download here). */
function chromium(): string | undefined {
  if (process.env.E2E_CHROMIUM) return process.env.E2E_CHROMIUM;
  const root = process.env.PLAYWRIGHT_BROWSERS_PATH;
  if (!root || !existsSync(root)) return undefined;
  const dir = readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
  const exe = dir ? join(root, dir, 'chrome-linux64', 'chrome') : undefined;
  return exe && existsSync(exe) ? exe : undefined;
}

/**
 * Run through `pnpm --filter @evisa/backoffice test:e2e` (e2e/run.ts): it creates the test database, seeds
 * it, invites two staff members and starts the dev server on port 3001 before Playwright starts.
 * The specs share one database and run in file order, one worker.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 300_000,
  expect: { timeout: 20_000 },
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 900 },
    launchOptions: chromium() ? { executablePath: chromium() } : {},
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3001',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    actionTimeout: 30_000,
    navigationTimeout: 120_000,
    permissions: ['clipboard-read', 'clipboard-write'],
  },
});
