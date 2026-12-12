/**
 * LOCAL MOCK ONLY. Runs the automatic Morocco filing with fake data and stops when the run reaches the
 * document upload page (nothing uploaded, nothing submitted, nothing paid). Output: screenshots, events.
 *   pnpm --filter @evisa/portal-runner exec tsx demo/until-upload.ts <output folder>
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { defaultChromium, maMockDriver, runFiling, type RunEvent } from '../src/index';
import { startMock } from '../test/mock-server';
import { fakeInput, mockMailbox, personStandIn } from '../test/stand-in';

const out = path.resolve(process.argv[2] ?? 'until-upload-output');
const shots = path.join(out, 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const mock = await startMock();
const browser = await chromium.launch({ headless: true, executablePath: defaultChromium(), slowMo: 150 });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const log: Array<RunEvent & { at: string }> = [];
let n = 0;
const shot = async (name: string) => page.screenshot({ path: path.join(shots, `${String(++n).padStart(2, '0')}-${name}.png`), fullPage: true }).catch(() => undefined);
try {
  const input = fakeInput({ product: 'evisa-standard' }, 2);
  fs.writeFileSync(path.join(out, 'fake-input.json'), JSON.stringify(input, null, 2));
  const person = personStandIn(page, mock.baseUrl);
  const event = async (e: RunEvent) => {
    log.push({ ...e, at: new Date().toISOString() });
    console.log(JSON.stringify(e));
    if (e.type === 'step' && e.state === 'done') await shot(`after-${e.step}`);
    if (e.type === 'handoff' && e.state === 'waiting') await shot(`person-${e.kind}`);
    if (e.type === 'step' && e.step === 'attachments' && e.state === 'started') {
      await page.locator('#s-docs.on').waitFor({ timeout: 20_000 });
      await shot('upload-page-reached');
      const ids = (await page.evaluate('({ appId: S.appId, number: S.number ?? null })').catch(() => null));
      fs.writeFileSync(path.join(out, 'stopped-at.json'), JSON.stringify({ step: 'attachments', url: page.url(), mockState: ids }, null, 2));
      console.log('Reached the upload page. Stopping here as asked.');
      await context.close(); // ends the run before anything is uploaded
    }
    await person.event(e);
  };
  const result = await runFiling(input, { event, mailbox: mockMailbox(mock.baseUrl) }, {
    driver: maMockDriver(`${mock.baseUrl}/`), page, allowSubmit: false, stepTimeoutMs: 20_000, handoffTimeoutMs: 60_000, mailboxTimeoutMs: 60_000,
  }).catch((err) => ({ status: 'ended', error: String(err) }));
  console.log('Result:', JSON.stringify(result));
  fs.writeFileSync(path.join(out, 'run-result.json'), JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(out, 'run-events.json'), JSON.stringify(log, null, 2));
} finally {
  await context.close().catch(() => undefined);
  await browser.close();
  await mock.stop?.();
}
