/**
 * SUPERVISED REAL RUN on https://www.acces-maroc.ma, on the person's own computer, with their own data.
 * Purpose: confirm the pages the live driver has not seen yet (after "Further information"), up to the upload page
 * and the review page. It NEVER submits (allowSubmit: false) and never pays.
 *
 *   pnpm --filter @evisa/portal-runner exec tsx demo/live-supervised.ts <run folder>
 *
 * <run folder>/input.json  RunInput (real traveler, file paths absolute)
 * <run folder>/mail/emailLink.txt, mail/otp.txt  the portal's link and one-time code, written by whoever reads the
 *   mailbox (the hook polls for them; files older than the step are ignored).
 * After the driver hands over, the browser stays open and the script runs "commands": every new file
 * <run folder>/cmd/NNN.js is run as the body of an async function (page) => ..., and its result, a screenshot and
 * the page HTML go to <run folder>/out/NNN.*. Write cmd/stop.js (any content) to end.
 * No debugging port is opened: only this script drives the browser.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from 'playwright-core';
import { defaultChromium, maLiveDriver, runFiling, type RunEvent, type RunInput } from '../src/index';

const dir = path.resolve(process.argv[2] ?? '.live-run');
const input = JSON.parse(fs.readFileSync(path.join(dir, 'input.json'), 'utf8')) as RunInput;
for (const d of ['mail', 'cmd', 'out', 'shots']) fs.mkdirSync(path.join(dir, d), { recursive: true });
const log = (o: unknown) => { const line = JSON.stringify({ at: new Date().toISOString(), ...(o as object) }); console.log(line); fs.appendFileSync(path.join(dir, 'events.jsonl'), line + '\n'); };

const browser = await chromium.launch({ headless: false, executablePath: process.env['EVISA_RUNNER_CHROMIUM'] || defaultChromium() });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
let n = 0;
const snap = async (name: string) => {
  const base = path.join(dir, 'shots', `${String(++n).padStart(2, '0')}-${name}`);
  await page.screenshot({ path: `${base}.png`, fullPage: true }).catch(() => undefined);
  fs.writeFileSync(`${base}.html`, await page.content().catch(() => ''));
};

const mailbox = async (kind: 'emailLink' | 'otp', { since, signal }: { since: Date; signal: AbortSignal }) => {
  const f = path.join(dir, 'mail', `${kind}.txt`);
  log({ type: 'mailbox-wait', kind, file: f });
  while (!signal.aborted) {
    if (fs.existsSync(f) && fs.statSync(f).mtime >= since) {
      const value = fs.readFileSync(f, 'utf8').trim();
      if (value) return { value, messageId: `file:${kind}:${fs.statSync(f).mtimeMs}` };
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return null;
};

// Command loop: runs from the start, so the supervisor can look at (and finish) a page during a handoff too.
const done = new Set<string>();
const AsyncFn = Object.getPrototypeOf(async () => undefined).constructor as new (...a: string[]) => (p: Page, input: RunInput) => Promise<unknown>;
log({ type: 'commands', dir: path.join(dir, 'cmd') });
let finished = false;
const commandLoop = (async () => {
while (!page.isClosed()) {
  const files = fs.readdirSync(path.join(dir, 'cmd')).filter((f) => f.endsWith('.js') && !done.has(f)).sort();
  if (files.includes('stop.js')) { finished = true; break; }
  for (const f of files) {
    done.add(f);
    const id = f.replace(/\.js$/, '');
    let out: unknown;
    try {
      out = await new AsyncFn('page', 'input', fs.readFileSync(path.join(dir, 'cmd', f), 'utf8'))(page, input);
    } catch (e) {
      out = { error: String((e as Error)?.message ?? e).slice(0, 2000) };
    }
    fs.writeFileSync(path.join(dir, 'out', `${id}.json`), JSON.stringify(out ?? null, null, 2));
    await page.screenshot({ path: path.join(dir, 'out', `${id}.png`), fullPage: true }).catch(() => undefined);
    fs.writeFileSync(path.join(dir, 'out', `${id}.html`), await page.content().catch(() => ''));
    log({ type: 'command', id, url: page.url() });
  }
  await new Promise((r) => setTimeout(r, 500));
}
})();

const result = await runFiling(input, {
  mailbox,
  event: async (e: RunEvent) => {
    log(e);
    if (e.type === 'step' && e.state === 'done') await snap(`after-${e.step}`);
    if (e.type === 'handoff' && e.state === 'waiting') await snap(`handoff-${e.step}`);
  },
}, {
  driver: maLiveDriver(), page, allowLive: true, allowSubmit: false,
  handoffTimeoutMs: 30 * 60_000, stepTimeoutMs: 60_000, mailboxTimeoutMs: 30 * 60_000,
});
log({ type: 'result', ...result });
await snap(`result-${result.status}`);

await commandLoop;
void finished;
log({ type: 'end' });
await browser.close().catch(() => undefined);
