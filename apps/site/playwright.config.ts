import { existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
 * Run through `pnpm test:e2e` (e2e/run.ts), which creates the test database, seeds it and starts the dev
 * server before Playwright starts. Chromium only; no browser download is needed in this environment.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: /.*\.spec\.ts/,
  // Outside the app: files written under apps/site make the dev server rebuild and reload the page mid-test.
  outputDir: join(tmpdir(), 'evisa-site-playwright-results'),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 240_000,
  expect: { timeout: 20_000 },
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    launchOptions: chromium() ? { executablePath: chromium() } : {},
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    actionTimeout: 30_000,
    navigationTimeout: 120_000,
  },
});
