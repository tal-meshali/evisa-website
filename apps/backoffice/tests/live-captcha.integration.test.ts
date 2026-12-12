/**
 * Solve the CAPTCHA from a phone, with a real Chromium page (headless) on a tiny local fixture: a fake
 * "captcha" checkbox and an Enter button. No real reCAPTCHA and no portal: the page is set with setContent and
 * every network request is refused. The test plays the phone: it opens the stream, gets a frame, taps the
 * checkbox at its page coordinates through the hub, and sees the stream end when the run stops waiting.
 */
import { existsSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium, type Browser, type Page } from '@playwright/test';
import { defaultChromium } from '@evisa/portal-runner';
import { LiveHub, liveStream, type LivePage, type LiveRun } from '@/lib/browser-filing/live-core';

const exe = defaultChromium() ?? chromium.executablePath();
const available = !!exe && existsSync(exe);
if (!available) console.warn('SKIPPED: live CAPTCHA integration test: no Chromium for playwright-core');

const ME = 'a1111111-1111-4111-8111-111111111111';
const FIXTURE = `<!doctype html><html><head><meta charset="utf-8"><title>Fixture</title>
<style>body{margin:0;font:16px sans-serif} #box{position:absolute;left:200px;top:300px;width:40px;height:40px;margin:0}
#enter{position:absolute;left:200px;top:400px;width:120px;height:40px} .tall{height:3000px}</style></head>
<body><div class="tall"><input type="checkbox" id="box" aria-label="I am not a robot (fake)"><button id="enter">Enter</button></div></body></html>`;

type Ev = { event: string; data: any };
function sseReader(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const queue: Ev[] = [];
  let ended = false;
  const pump = async (): Promise<boolean> => {
    const r = await reader.read();
    if (r.done) { ended = true; return false; }
    buf += dec.decode(r.value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const block = buf.slice(0, i);
      buf = buf.slice(i + 2);
      const ev = /^event: (.+)$/m.exec(block)?.[1];
      const data = /^data: (.+)$/m.exec(block)?.[1];
      if (ev && data) queue.push({ event: ev, data: JSON.parse(data) });
    }
    return true;
  };
  return {
    queue,
    get ended() { return ended; },
    async next(pred: (e: Ev) => boolean, ms = 10_000): Promise<Ev | null> {
      const deadline = Date.now() + ms;
      for (;;) {
        const i = queue.findIndex(pred);
        if (i >= 0) return queue.splice(i, 1)[0]!;
        if (ended || Date.now() > deadline) return null;
        await Promise.race([pump(), new Promise((r) => setTimeout(r, Math.max(1, deadline - Date.now())))]);
      }
    },
    async drain(ms = 5000): Promise<boolean> {
      const deadline = Date.now() + ms;
      while (!ended && Date.now() < deadline) await Promise.race([pump(), new Promise((r) => setTimeout(r, Math.max(1, deadline - Date.now())))]);
      return ended;
    },
    cancel: () => reader.cancel(),
  };
}

describe.skipIf(!available)('live CAPTCHA view with a real Chromium page', () => {
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    browser = await chromium.launch({ headless: true, executablePath: exe });
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.route('**/*', (r) => r.abort('blockedbyclient')); // nothing leaves the machine
    page = await context.newPage();
    await page.setContent(FIXTURE);
  });
  afterAll(async () => { await browser?.close(); });

  it('streams frames, forwards a tap onto the checkbox, and ends when the run stops waiting', async () => {
    const run: LiveRun = { status: 'running', waitingFor: { kind: 'captcha', message: 'Solve it' }, claimedBy: ME };
    const hub = new LiveHub({ lookup: (id) => (id === 'filing-1' ? { run, page: page as unknown as LivePage } : null) });
    let closed = 0;
    const sse = sseReader(liveStream(hub, 'filing-1', ME, { onClose: () => closed++ }));

    expect((await sse.next((e) => e.event === 'state'))?.data).toEqual({ state: 'waiting' });
    const frame = await sse.next((e) => e.event === 'frame');
    expect(frame).not.toBeNull();
    expect(frame!.data).toMatchObject({ width: 1280, height: 900 });
    // The stream only says which frame is ready; the phone fetches the JPEG (the frame route = `frameFor`).
    expect(Object.keys(frame!.data).sort()).toEqual(['height', 'seq', 'width']);
    const got = hub.frameFor('filing-1', ME);
    expect(got.ok).toBe(true);
    if (!got.ok) return;
    expect(got.frame.seq).toBeGreaterThanOrEqual(frame!.data.seq);
    expect([got.frame.data[0], got.frame.data[1]]).toEqual([0xff, 0xd8]);
    expect(got.frame).toMatchObject({ width: 1280, height: 900 });

    // The phone maps its tap to page pixels; here the middle of the checkbox (200 + 20, 300 + 20).
    expect(await page.isChecked('#box')).toBe(false);
    expect(await hub.input('filing-1', ME, { type: 'click', x: 220, y: 320 })).toEqual({ ok: true });
    expect(await page.isChecked('#box')).toBe(true);

    // A scroll moves the page; nothing else (keys, text) has a way in.
    expect(await hub.input('filing-1', ME, { type: 'wheel', x: null, y: null, dx: 0, dy: 400 })).toEqual({ ok: true });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    // The run stops waiting on the CAPTCHA: the stream says so and ends at once, and the feed stops.
    run.waitingFor = null;
    hub.check('filing-1');
    expect((await sse.next((e) => e.event === 'state', 2000))?.data).toEqual({ state: 'moved-on', running: true });
    expect(await sse.drain(2000)).toBe(true);
    expect(closed).toBe(1);
    expect(hub.viewers('filing-1')).toBe(0);
    expect(await hub.input('filing-1', ME, { type: 'click', x: 220, y: 320 })).toEqual({ ok: false, code: 'notWaiting' });
    expect(hub.frameFor('filing-1', ME)).toEqual({ ok: false, code: 'notWaiting' });
  });

  it('keeps every stream event small however heavy the picture (iOS Safari cut long lines)', async () => {
    // A photo-like page: random-coloured cells compress badly, like the image challenge's photos.
    await page.setContent(`<!doctype html><body style="margin:0"><canvas id="c" width="1280" height="900"></canvas><script>
      const c = document.getElementById('c').getContext('2d');
      for (let y = 0; y < 900; y += 4) for (let x = 0; x < 1280; x += 4) { c.fillStyle = 'rgb(' + (Math.random()*255|0) + ',' + (Math.random()*255|0) + ',' + (Math.random()*255|0) + ')'; c.fillRect(x, y, 4, 4); }
    </script></body>`);
    const run: LiveRun = { status: 'running', waitingFor: { kind: 'captcha', message: 'Solve it' }, claimedBy: ME };
    const hub = new LiveHub({ lookup: () => ({ run, page: page as unknown as LivePage }), tickMs: 100, stillMs: 200 });
    const stream = liveStream(hub, 'filing-4', ME);
    const reader = stream.getReader();
    const dec = new TextDecoder();
    let text = '';
    const deadline = Date.now() + 10_000;
    while (!text.includes('event: frame') && Date.now() < deadline) {
      const r = await Promise.race([reader.read(), new Promise<null>((res) => setTimeout(() => res(null), 1000))]);
      if (r && !r.done) text += dec.decode(r.value, { stream: true });
    }
    expect(text).toContain('event: frame');
    for (const line of text.split('\n')) expect(line.length).toBeLessThan(200);
    const got = hub.frameFor('filing-4', ME);
    expect(got.ok && got.frame.data.byteLength).toBeGreaterThan(100_000);
    await reader.cancel();
    expect(hub.viewers('filing-4')).toBe(0);
  });

  it('ends the feed by itself (no call from the run) when the wait ends, and sends no frame after that', async () => {
    await page.setContent(FIXTURE);
    const run: LiveRun = { status: 'running', waitingFor: { kind: 'captcha', message: 'Solve it' }, claimedBy: ME };
    const hub = new LiveHub({ lookup: () => ({ run, page: page as unknown as LivePage }), tickMs: 100, stillMs: 200 });
    let changed = false;
    const frames: boolean[] = [];
    let ended: unknown = null;
    const leave = hub.subscribe('filing-2', { actorId: ME, frame: () => frames.push(changed), end: (s) => { ended = s; } });
    expect(leave).not.toBeNull();
    await expect.poll(() => frames.length, { timeout: 10_000 }).toBeGreaterThan(0);
    // The run goes on to the next hand-off; the page then shows what must never be streamed.
    run.waitingFor = { kind: 'payment', message: 'Pay' };
    changed = true;
    await page.evaluate(() => { document.body.innerHTML = '<h1>Next page</h1>'; });
    await expect.poll(() => ended, { timeout: 3000 }).toEqual({ state: 'moved-on', running: true });
    await new Promise((r) => setTimeout(r, 500));
    expect(frames.filter(Boolean)).toEqual([]);
    expect(hub.viewers('filing-2')).toBe(0);
  });

  it('uses the CDP screencast (frames come without screenshots) and stops it when the last viewer leaves', async () => {
    await page.setContent(FIXTURE);
    const run: LiveRun = { status: 'running', waitingFor: { kind: 'captcha', message: 'Solve it' }, claimedBy: ME };
    let shots = 0;
    const counted = Object.create(page as object) as LivePage;
    counted.screenshot = (async (o: { type: 'jpeg'; quality: number }) => { shots++; return page.screenshot(o); }) as LivePage['screenshot'];
    counted.context = () => page.context() as never;
    const hub = new LiveHub({ lookup: () => ({ run, page: counted }), stillMs: 60_000 });
    let frames = 0;
    const leave = hub.subscribe('filing-3', { actorId: ME, frame: () => { frames++; }, end: () => undefined })!;
    for (let i = 0; i < 5; i++) {
      await page.evaluate((n) => { document.title = String(n); document.body.style.background = n % 2 ? '#eee' : '#fff'; }, i);
      await page.waitForTimeout(150);
    }
    await expect.poll(() => frames, { timeout: 5000 }).toBeGreaterThan(shots);
    leave();
    expect(hub.viewers('filing-3')).toBe(0);
  });
});
