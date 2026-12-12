/** Solve the CAPTCHA from a phone (lib/browser-filing/live-core.ts): the gate, input rules and the hub, with fake pages. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clampToViewport, InputLimiter, LiveHub, liveAllowed, liveGate, liveStream, parseLiveInput, sameOrigin, type LivePage, type LiveRun,
} from '@/lib/browser-filing/live-core';
import { parseEvent, parseFrameEvent, tapToPage } from '@/lib/browser-filing/live-view';

const ME = 'a1111111-1111-4111-8111-111111111111';
const OTHER = 'b2222222-2222-4222-8222-222222222222';
const waiting = (claimedBy: string | null = ME): LiveRun => ({ status: 'running', waitingFor: { kind: 'captcha', message: 'Solve it' }, claimedBy });

describe('liveGate', () => {
  it('refuses without a run, when the run is not running or not waiting on the CAPTCHA', () => {
    expect(liveGate(null, ME)).toEqual({ ok: false, code: 'noRun' });
    expect(liveGate({ ...waiting(), status: 'stopped' }, ME)).toEqual({ ok: false, code: 'notWaiting' });
    expect(liveGate({ ...waiting(), status: 'awaitingPayment', waitingFor: { kind: 'payment', message: '' } }, ME)).toEqual({ ok: false, code: 'notWaiting' });
    expect(liveGate({ ...waiting(), waitingFor: null }, ME)).toEqual({ ok: false, code: 'notWaiting' });
    expect(liveGate({ ...waiting(), waitingFor: { kind: 'unverifiedPage', message: '' } }, ME)).toEqual({ ok: false, code: 'notWaiting' });
  });
  it('refuses another worker and says who holds it', () => {
    expect(liveGate(waiting(OTHER), ME)).toEqual({ ok: false, code: 'claimed', claimedBy: OTHER });
  });
  it('lets the holder in, and asks for the claim when nobody holds it', () => {
    expect(liveGate(waiting(ME), ME)).toEqual({ ok: true, claim: false });
    expect(liveGate(waiting(null), ME)).toEqual({ ok: true, claim: true });
    expect(liveAllowed(waiting(ME), ME)).toBe(true);
    expect(liveAllowed(waiting(null), ME)).toBe(false);
    expect(liveAllowed(waiting(OTHER), ME)).toBe(false);
  });
});

describe('input rules', () => {
  it('accepts a click or a wheel in numbers only', () => {
    expect(parseLiveInput({ type: 'click', x: 10.5, y: 20 })).toEqual({ type: 'click', x: 10.5, y: 20 });
    expect(parseLiveInput({ type: 'wheel', dx: 0, dy: 300 })).toEqual({ type: 'wheel', x: null, y: null, dx: 0, dy: 300 });
    expect(parseLiveInput({ type: 'wheel', x: 5, y: 6, dy: -99999 })).toEqual({ type: 'wheel', x: 5, y: 6, dx: 0, dy: -2000 });
    for (const bad of [
      null, 'click', [], {}, { type: 'key', key: 'Enter' }, { type: 'type', text: 'abc' }, { type: 'goto', url: 'https://x.test' },
      { type: 'click', x: '1', y: 2 }, { type: 'click', x: 1 }, { type: 'click', x: Number.NaN, y: 1 }, { type: 'click', x: Infinity, y: 1 },
      { type: 'click', x: 1e9, y: 1 }, { type: 'wheel', dx: 0, dy: 0 }, { type: 'wheel', dy: 'x' }, { type: 'wheel', dy: 10, x: 'a' },
    ]) expect(parseLiveInput(bad), JSON.stringify(bad)).toBeNull();
  });
  it('clamps a point into the viewport; no point = the middle', () => {
    const vp = { width: 1280, height: 900 };
    expect(clampToViewport(-50, 5000, vp)).toEqual({ x: 0, y: 899 });
    expect(clampToViewport(640.4, 10.6, vp)).toEqual({ x: 640, y: 11 });
    expect(clampToViewport(null, null, vp)).toEqual({ x: 640, y: 450 });
  });
  it('rate-limits per viewer: 10 per second', () => {
    let now = 1000;
    const l = new InputLimiter(10, 1000, () => now);
    for (let i = 0; i < 10; i++) expect(l.allow('a')).toBe(true);
    expect(l.allow('a')).toBe(false);
    expect(l.allow('b')).toBe(true);
    now += 1001;
    expect(l.allow('a')).toBe(true);
  });
  it('same origin: Sec-Fetch-Site and Origin must be this host or BACKOFFICE_URL', () => {
    const h = (o: Record<string, string>) => new Headers(o);
    const bo = 'http://localhost:3001';
    expect(sameOrigin(h({ host: '192.168.1.20:3001', origin: 'http://192.168.1.20:3001', 'sec-fetch-site': 'same-origin' }), bo, true)).toBe(true);
    expect(sameOrigin(h({ host: 'proxy.internal', origin: 'http://localhost:3001' }), bo, true)).toBe(true);
    expect(sameOrigin(h({ host: 'localhost:3001', origin: 'https://evil.test' }), bo, true)).toBe(false);
    expect(sameOrigin(h({ host: 'localhost:3001', origin: 'http://localhost:3001', 'sec-fetch-site': 'cross-site' }), bo, true)).toBe(false);
    expect(sameOrigin(h({ host: 'localhost:3001', origin: 'null' }), bo, true)).toBe(false);
    expect(sameOrigin(h({ host: 'localhost:3001' }), bo, true)).toBe(false);
    expect(sameOrigin(h({ host: 'localhost:3001' }), bo, false)).toBe(true);
  });
});

/** A fake page: no CDP (so the hub falls back to screenshots), a fixed viewport, and a log of mouse calls. */
function fakePage() {
  const calls: string[] = [];
  let shots = 0;
  const page: LivePage & { calls: string[]; shots: () => number } = {
    calls,
    shots: () => shots,
    viewportSize: () => ({ width: 1280, height: 900 }),
    screenshot: async () => { shots++; return Buffer.from([0xff, 0xd8, 0xff, 0xd9]); },
    mouse: {
      click: async (x, y) => { calls.push(`click ${x},${y}`); },
      move: async (x, y) => { calls.push(`move ${x},${y}`); },
      wheel: async (dx, dy) => { calls.push(`wheel ${dx},${dy}`); },
    },
    context: () => ({ newCDPSession: async () => { throw new Error('no CDP'); } }),
    isClosed: () => false,
  };
  return page;
}

async function readEvents(stream: ReadableStream<Uint8Array>, until: (events: Array<{ event: string; data: any }>) => boolean, ms = 5000) {
  const reader = stream.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const events: Array<{ event: string; data: any }> = [];
  const deadline = Date.now() + ms;
  let ended = false;
  while (!until(events) && Date.now() < deadline) {
    const r = await Promise.race([reader.read(), new Promise<null>((res) => setTimeout(() => res(null), deadline - Date.now()))]);
    if (!r) break;
    if (r.done) { ended = true; break; }
    buf += dec.decode(r.value, { stream: true });
    let i: number;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const block = buf.slice(0, i);
      buf = buf.slice(i + 2);
      const ev = /^event: (.+)$/m.exec(block)?.[1];
      const data = /^data: (.+)$/m.exec(block)?.[1];
      if (ev && data) events.push({ event: ev, data: JSON.parse(data) });
    }
  }
  return { events, ended, reader };
}

describe('LiveHub with a fake page', () => {
  const hubs: LiveHub[] = [];
  afterEach(() => { for (const h of hubs) h.end('f1'); hubs.length = 0; });

  it('falls back to screenshots, forwards a clamped click and a wheel, refuses a non-holder, and rate-limits', async () => {
    const page = fakePage();
    const run = waiting(ME);
    const hub = new LiveHub({ lookup: () => ({ run, page }), tickMs: 50, limiter: new InputLimiter(3, 1000) });
    hubs.push(hub);
    // Not watching yet: refused.
    expect(await hub.input('f1', ME, { type: 'click', x: 1, y: 1 })).toEqual({ ok: false, code: 'notWatching' });
    const { events, reader } = await readEvents(liveStream(hub, 'f1', ME), (e) => e.some((x) => x.event === 'frame'));
    expect(events[0]).toEqual({ event: 'state', data: { state: 'waiting' } });
    const frame = events.find((e) => e.event === 'frame')!.data;
    // The stream says which frame is ready, and carries no picture.
    expect(Object.keys(frame).sort()).toEqual(['height', 'seq', 'width']);
    expect(frame).toMatchObject({ width: 1280, height: 900 });
    expect(frame.seq).toBeGreaterThan(0);
    expect(page.shots()).toBeGreaterThan(0);
    // The picture comes from the hub, to the holder who watches.
    const got = hub.frameFor('f1', ME);
    expect(got.ok).toBe(true);
    if (got.ok) {
      expect(got.frame.seq).toBeGreaterThanOrEqual(frame.seq);
      expect([...got.frame.data]).toEqual([0xff, 0xd8, 0xff, 0xd9]);
    }
    expect(hub.frameFor('f1', OTHER)).toEqual({ ok: false, code: 'claimed' });

    expect(await hub.input('f1', ME, { type: 'click', x: 5000, y: -3 })).toEqual({ ok: true });
    expect(await hub.input('f1', ME, { type: 'wheel', x: null, y: null, dx: 0, dy: 300 })).toEqual({ ok: true });
    expect(page.calls).toEqual(['click 1279,0', 'move 640,450', 'wheel 0,300']);
    expect(await hub.input('f1', OTHER, { type: 'click', x: 1, y: 1 })).toEqual({ ok: false, code: 'claimed' });
    expect(await hub.input('f1', ME, { type: 'click', x: 1, y: 1 })).toEqual({ ok: true });
    expect(await hub.input('f1', ME, { type: 'click', x: 1, y: 1 })).toEqual({ ok: false, code: 'tooFast' });
    await reader.cancel();
    expect(hub.viewers('f1')).toBe(0);
  });

  it('refuses to subscribe a worker who does not hold the CAPTCHA, and ends the feed when the wait ends', async () => {
    const page = fakePage();
    const run: LiveRun = waiting(ME);
    const hub = new LiveHub({ lookup: () => ({ run, page }), tickMs: 50 });
    hubs.push(hub);
    expect(hub.subscribe('f1', { actorId: OTHER, frame: () => undefined, end: () => undefined })).toBeNull();
    let closed = 0;
    const stream = liveStream(hub, 'f1', ME, { onClose: () => closed++ });
    const first = await readEvents(stream, (e) => e.some((x) => x.event === 'frame'));
    run.waitingFor = null; // the run moved on
    hub.check('f1');
    const rest: string[] = [];
    const dec = new TextDecoder();
    for (;;) { const r = await first.reader.read(); if (r.done) break; rest.push(dec.decode(r.value)); }
    expect(rest.join('')).toContain('"state":"moved-on","running":true');
    expect(closed).toBe(1);
    const shots = page.shots();
    await new Promise((r) => setTimeout(r, 200));
    expect(page.shots()).toBe(shots); // the feed stopped
    expect(await hub.input('f1', ME, { type: 'click', x: 1, y: 1 })).toEqual({ ok: false, code: 'notWaiting' });
  });

  it('a stream opened while not allowed says so and ends', async () => {
    const hub = new LiveHub({ lookup: () => ({ run: waiting(OTHER), page: fakePage() }) });
    const { events, ended } = await readEvents(liveStream(hub, 'f1', ME), () => false, 1000);
    expect(ended).toBe(true);
    expect(events.map((e) => e.event)).toEqual(['state']);
    expect(events.some((e) => e.event === 'frame')).toBe(false);
  });
});

describe('LiveHub.frameFor (the gate of the frame route)', () => {
  it('serves the latest frame only to the holder who is watching, and nothing once the run moved on', async () => {
    const page = fakePage();
    const run: LiveRun = waiting(ME);
    let target: { run: LiveRun; page: LivePage } | null = { run, page };
    const hub = new LiveHub({ lookup: () => target, tickMs: 30 });
    // Holding the CAPTCHA but not watching: refused.
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'notWatching' });
    const seen: number[] = [];
    const leave = hub.subscribe('f1', { actorId: ME, frame: (f) => seen.push(f.seq), end: () => undefined })!;
    await vi.waitFor(() => expect(seen.length).toBeGreaterThan(1), { timeout: 3000 });
    const r = hub.frameFor('f1', ME);
    expect(r.ok && r.frame.seq).toBeGreaterThanOrEqual(seen.at(-1)!);
    expect(r.ok && r.frame.data[0]).toBe(0xff);
    // Not the holder.
    expect(hub.frameFor('f1', OTHER)).toEqual({ ok: false, code: 'claimed' });
    // Nobody holds it any more (the claim moved): refused, not served.
    run.claimedBy = null;
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'notWatching' });
    run.claimedBy = ME;
    // The run stops waiting: refused at once, even before the feed notices.
    run.waitingFor = { kind: 'payment', message: 'Pay' };
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'notWaiting' });
    // ...and after the feed ended, back to waiting does not bring the old frame back.
    hub.check('f1');
    expect(hub.viewers('f1')).toBe(0);
    run.waitingFor = { kind: 'captcha', message: 'Solve it' };
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'notWatching' });
    // The run is gone.
    target = null;
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'noRun' });
    leave();
    hub.end('f1');
  });

  it('says noFrame before the first picture', () => {
    const page = fakePage();
    page.screenshot = () => new Promise(() => undefined); // never comes
    const hub = new LiveHub({ lookup: () => ({ run: waiting(ME), page }), tickMs: 10_000 });
    const leave = hub.subscribe('f1', { actorId: ME, frame: () => undefined, end: () => undefined })!;
    expect(hub.frameFor('f1', ME)).toEqual({ ok: false, code: 'noFrame' });
    leave();
  });
});

describe('phone page helpers', () => {
  it('maps a tap by the DISPLAYED size of the picture, not the frame size', () => {
    // A 1280x900 frame shown 390px wide (fit to an iPhone), 60px from the top of the layout viewport.
    const rect = { left: 0, top: 60, width: 390, height: 390 * (900 / 1280) };
    const frame = { width: 1280, height: 900 };
    expect(tapToPage({ clientX: 195, clientY: 60 + rect.height / 2 }, rect, frame)).toEqual({ x: 640, y: 450 });
    expect(tapToPage({ clientX: 0, clientY: 60 }, rect, frame)).toEqual({ x: 0, y: 0 });
    expect(tapToPage({ clientX: 390, clientY: 60 + rect.height }, rect, frame)).toEqual({ x: 1280, y: 900 });
    const p = tapToPage({ clientX: 100, clientY: 160 }, rect, frame)!;
    expect(p.x).toBeCloseTo((100 / 390) * 1280, 0);
    expect(p.y).toBeCloseTo((100 / rect.height) * 900, 0);
    // A picture shown at 100% inside a scrolled box (rect starts left of the screen): same rule.
    expect(tapToPage({ clientX: 100, clientY: 100 }, { left: -500, top: 0, width: 1280, height: 900 }, frame)).toEqual({ x: 600, y: 100 });
  });
  it('refuses a tap outside the picture or with no size', () => {
    const frame = { width: 1280, height: 900 };
    expect(tapToPage({ clientX: 400, clientY: 10 }, { left: 0, top: 0, width: 390, height: 274 }, frame)).toBeNull();
    expect(tapToPage({ clientX: 10, clientY: -1 }, { left: 0, top: 0, width: 390, height: 274 }, frame)).toBeNull();
    expect(tapToPage({ clientX: 0, clientY: 0 }, { left: 0, top: 0, width: 0, height: 0 }, frame)).toBeNull();
    expect(tapToPage({ clientX: 0, clientY: 0 }, { left: 0, top: 0, width: 10, height: 10 }, { width: 0, height: 0 })).toBeNull();
  });
  it('never throws on a bad event', () => {
    expect(parseEvent('{"state":"waiting"}')).toEqual({ state: 'waiting' });
    expect(parseEvent('{"data":"/9j/4AAQ')).toBeNull(); // a cut line
    expect(parseEvent(undefined)).toBeNull();
    expect(parseFrameEvent('{"seq":3,"width":1280,"height":900}')).toEqual({ seq: 3, width: 1280, height: 900 });
    for (const bad of ['{"seq":3,"width":1280', 'null', '"x"', '{"seq":"3","width":1280,"height":900}', '{"seq":1,"width":0,"height":900}']) expect(parseFrameEvent(bad), bad).toBeNull();
  });
});
