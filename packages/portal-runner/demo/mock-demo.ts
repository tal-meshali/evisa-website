/**
 * DEMO, LOCAL MOCK ONLY. One recorded run of the automatic Morocco filing against the local mock, with fake
 * data, from the eligibility check to the confirmation page, and proof from the mock that the request exists.
 *
 *   pnpm --filter @evisa/portal-runner exec tsx demo/mock-demo.ts <output folder>
 *
 * The runner does every step except the CAPTCHA and the payment. Those two are done here by the test stand-in
 * (it reads the mock's CAPTCHA answer from its test helper and pays with the mock's test card), standing in
 * for the staff member. In production a person does both. Output: video, screenshots, run events, the stored
 * request as the mock returns it, and the tracking page.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { defaultChromium, maMockDriver, runFiling, type RunEvent } from '../src/index';
import { startMock } from '../test/mock-server';
import { fakeInput, mockMailbox, personStandIn } from '../test/stand-in';

const out = path.resolve(process.argv[2] ?? 'demo-output');
fs.mkdirSync(out, { recursive: true });
const shots = path.join(out, 'screenshots');

const mock = await startMock();
const browser = await chromium.launch({ headless: true, executablePath: defaultChromium(), slowMo: 250 });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
// Video: a frame of the page every 250 ms (assembled into run.mp4 with ffmpeg afterwards).
const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-frames-'));
let recording = true;
let frameNo = 0;
const recorder = (async () => {
  while (recording) {
    await page.screenshot({ path: path.join(frames, `f${String(frameNo++).padStart(5, '0')}.png`) }).catch(() => undefined);
    await new Promise((r) => setTimeout(r, 250));
  }
})();
try {
  const input = fakeInput({ product: 'evisa-standard' }, 2);
  const person = personStandIn(page, mock.baseUrl);
  const log: Array<RunEvent & { at: string }> = [];
  // Screenshot at each step start and each hand-off, so every page is on file.
  let n = 0;
  const shot = async (name: string) => { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${String(++n).padStart(2, '0')}-${name}.png`), fullPage: true }).catch(() => undefined); };
  const event = async (e: RunEvent) => {
    log.push({ ...e, at: new Date().toISOString() });
    if (e.type === 'step' && e.state === 'done') await shot(`after-${e.step}`);
    if (e.type === 'handoff' && e.state === 'waiting') await shot(`your-turn-${e.kind}`);
    if (e.type === 'reference') console.log(`  reference from the portal: ${e.reference}`);
    await person.event(e);
  };
  console.log(`Mock portal: ${mock.baseUrl} (fake data, loopback only)`);
  const result = await runFiling(input, { event, mailbox: mockMailbox(mock.baseUrl) }, {
    driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: true, stepTimeoutMs: 20_000, handoffTimeoutMs: 60_000, mailboxTimeoutMs: 60_000,
  });
  console.log('Result:', JSON.stringify(result));
  await shot('confirmation');

  // Proof from the mock itself: the stored request (draft id from the page, read with the page's session cookie) ...
  const appId = (await page.evaluate('S.appId')) as string;
  const stored = await page.evaluate(async (id) => (await fetch(`/api/v1/applications/${id}`, { credentials: 'include' })).json(), appId);
  // ... and the public tracking lookup by application number + email, as a traveler would do it.
  const tracked = await (await fetch(`${mock.baseUrl}/api/v1/track`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ applicationNumber: result.reference, email: input.mailbox }) })).json();
  await page.fill('#tNumber', result.reference ?? '');
  await page.fill('#tEmail', input.mailbox);
  await page.click('#btn-track');
  await page.locator('#trackOut table').waitFor();
  await page.locator('#s-track').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await shot('tracking-lookup');

  fs.writeFileSync(path.join(out, 'run-result.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(out, 'run-events.json'), JSON.stringify(log, null, 2));
  fs.writeFileSync(path.join(out, 'stored-request.json'), JSON.stringify(stored, null, 2));
  fs.writeFileSync(path.join(out, 'tracking-lookup.json'), JSON.stringify(tracked, null, 2));
  console.log('Tracking lookup:', JSON.stringify(tracked));
} finally {
  recording = false;
  await recorder;
  await context.close();
  fs.writeFileSync(path.join(out, 'frames-dir.txt'), frames);
  await browser.close();
  await mock.stop();
}
