/**
 * Runs one filing on one portal, in a visible browser a person can watch and take over.
 *
 *   const result = await runFiling(input, hooks, { driver: maMockDriver(), allowSubmit: true });
 *
 * Guards, before any page opens:
 *  - the driver's own input check (a live driver refuses test data; the mock refuses real-looking data);
 *  - a live driver needs `allowLive: true` (the back office passes it only when BO_BROWSER_FILING=live);
 *  - a mock driver's browser can reach loopback addresses only: every other request is aborted.
 *
 * The run never throws for a portal problem: it returns `stopped` with the reason and the step, and leaves
 * the browser open on that page for the person (unless `keepOpen: false`).
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright-core';
import type { Driver, DriverRunOptions } from './drivers';
import { Portal, StopRun } from './portal';
import { isRetryable, type RunHooks, type RunInput, type RunResult } from './types';

export interface RunOptions extends DriverRunOptions {
  driver: Driver;
  /** Required for a live driver. */
  allowLive?: boolean;
  /** Use this page instead of opening a browser (tests). The caller closes it. */
  page?: Page;
  headless?: boolean;
  /** A Chromium or Chrome binary. Default: EVISA_RUNNER_CHROMIUM, then Playwright's own. */
  executablePath?: string;
  /** Keep the browser open after the run ends, for the person. Default true when the runner opened it. */
  keepOpen?: boolean;
  signal?: AbortSignal;
  handoffTimeoutMs?: number;
  stepTimeoutMs?: number;
  /** Screenshots (they show passport data). None by default. */
  screenshotDir?: string;
  /** Called with the run's page once it is open, so the caller can bring the window to the front for the person. */
  onPage?(page: Page): void;
  /** Extra Chromium switches (for example a debugging port for a test that plays the person on the mock). */
  launchArgs?: string[];
}

/**
 * The browser to drive: EVISA_RUNNER_CHROMIUM, else the newest Chromium under PLAYWRIGHT_BROWSERS_PATH, else
 * Playwright's own default (undefined).
 */
export function defaultChromium(): string | undefined {
  const own = process.env['EVISA_RUNNER_CHROMIUM'];
  if (own) return own;
  const root = process.env['PLAYWRIGHT_BROWSERS_PATH'];
  if (!root || !fs.existsSync(root)) return undefined;
  const dir = fs.readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
  const exe = dir ? path.join(root, dir, 'chrome-linux64', 'chrome') : undefined;
  return exe && fs.existsSync(exe) ? exe : undefined;
}

export class RunRefused extends Error {
  constructor(readonly problems: string[]) {
    super(`The filing cannot run: ${problems.join('; ')}`);
    this.name = 'RunRefused';
  }
}

/** Throws `RunRefused` when the input or the options fail a guard. Nothing is opened. */
export function preflight(input: RunInput, opts: Pick<RunOptions, 'driver' | 'allowLive' | 'launchArgs'>): void {
  const problems = opts.driver.check(input);
  if (opts.driver.environment === 'live' && !opts.allowLive) problems.unshift('live filing is switched off');
  // A debugging port lets another program drive the browser: never on the real portal.
  if (opts.driver.environment === 'live' && opts.launchArgs?.some((a) => /remote-debugging/i.test(a))) problems.unshift('no debugging port on a live run');
  if (problems.length) throw new RunRefused(problems);
}

export async function runFiling(input: RunInput, hooks: RunHooks, opts: RunOptions): Promise<RunResult> {
  preflight(input, opts);
  const { driver } = opts;
  let browser: Browser | null = null;
  let context: BrowserContext;
  let page: Page;
  if (opts.page) {
    page = opts.page;
    context = page.context();
  } else {
    browser = await chromium.launch({
      headless: opts.headless ?? false,
      executablePath: opts.executablePath ?? defaultChromium(),
      args: opts.launchArgs,
    });
    context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    page = await context.newPage();
  }
  opts.onPage?.(page);
  if (driver.environment === 'mock') {
    await context.route('**/*', (route) => {
      const host = new URL(route.request().url()).hostname;
      return driver.allowedHosts.includes(host) ? route.continue() : route.abort('blockedbyclient');
    });
  }

  const portal = new Portal(page, {
    allowedHosts: driver.allowedHosts,
    hooks,
    signal: opts.signal,
    handoffTimeoutMs: opts.handoffTimeoutMs,
    stepTimeoutMs: opts.stepTimeoutMs,
    screenshotDir: opts.screenshotDir,
    label: driver.id,
  });
  let result: RunResult;
  try {
    await page.goto(driver.startUrl);
    const out = await driver.run(portal, input, opts);
    result = { status: out.status, reference: out.reference, step: out.step, detail: out.detail, screenshots: portal.screenshots };
  } catch (e) {
    let stop = e instanceof StopRun ? e : new StopRun(page.isClosed() ? 'closed' : 'formChanged', portal.step, page.isClosed() ? 'the browser was closed' : `unexpected: ${String((e as Error)?.message ?? e).split('\n')[0]!.slice(0, 200)}`);
    // A page that is "not what we expect" while the portal shows its own technical error is the portal failing.
    if (stop.reason === 'formChanged' && !page.isClosed()) {
      const technical = await portal.technicalError().catch(() => null);
      if (technical) stop = new StopRun('portalUnavailable', stop.step, `"${technical}" (the run could not go on: ${stop.detail})`);
    }
    const retryable = isRetryable(stop.reason);
    await portal.emit({ type: 'stopped', reason: stop.reason, step: stop.step, detail: stop.detail, retryable });
    await portal.shot(`stopped-${stop.step}`);
    await portal.banner(`Automatic filing STOPPED at "${stop.step}": ${stop.detail}. Nothing more will be done automatically; carry on by hand with the assist sheet.`, 'stop');
    result = { status: 'stopped', reason: stop.reason, step: stop.step, detail: stop.detail, retryable, reference: null, screenshots: portal.screenshots };
  }
  if (browser && opts.keepOpen === false) await browser.close().catch(() => undefined);
  return result;
}
