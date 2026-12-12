/**
 * The frame route (GET /api/filings/<id>/live/frame): same origin, a signed-in staff session, then the hub's gate
 * (`liveFrame` → `LiveHub.frameFor`, tested in live-captcha.test.ts). The session and the hub are stubbed here.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FrameResult } from '@/lib/browser-filing/live-core';

const state = vi.hoisted(() => ({ session: { state: 'ok', actor: { id: 'me' } } as Record<string, unknown>, frame: null as unknown, calls: [] as string[] }));
vi.mock('@/lib/env', () => ({ ENV: { backofficeUrl: 'http://localhost:3001' } }));
vi.mock('@/lib/session', () => ({ getSessionState: async () => state.session }));
vi.mock('@/lib/browser-filing/live', () => ({
  liveFrame: (_s: unknown, filingId: string) => { state.calls.push(filingId); return state.frame as FrameResult; },
}));

const { GET } = await import('@/app/api/filings/[filingId]/live/frame/route');
const ID = 'c3333333-3333-4333-8333-333333333333';
const req = (headers: Record<string, string> = { host: 'localhost:3001', 'sec-fetch-site': 'same-origin' }) =>
  ({ headers: new Headers(headers) }) as never;
const call = (id = ID, headers?: Record<string, string>) => GET(req(headers), { params: Promise.resolve({ filingId: id }) });

describe('GET /api/filings/<id>/live/frame', () => {
  beforeEach(() => {
    state.session = { state: 'ok', actor: { id: 'me' } };
    state.frame = { ok: true, frame: { seq: 7, data: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]), width: 1280, height: 900 } };
    state.calls = [];
  });

  it('serves the latest frame as image/jpeg, never cached', async () => {
    const r = await call();
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toBe('image/jpeg');
    expect(r.headers.get('cache-control')).toBe('no-store');
    expect(r.headers.get('x-frame-seq')).toBe('7');
    expect(r.headers.get('x-frame-width')).toBe('1280');
    expect([...new Uint8Array(await r.arrayBuffer())]).toEqual([0xff, 0xd8, 0xff, 0xd9]);
  });

  it('refuses a cross-site request, no session, a bad id, before asking the hub', async () => {
    expect((await call(ID, { host: 'localhost:3001', 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect((await call(ID, { host: 'localhost:3001', origin: 'https://evil.test' })).status).toBe(403);
    state.session = { state: 'none' };
    expect((await call()).status).toBe(401);
    state.session = { state: 'enrol' };
    expect((await call()).status).toBe(401);
    state.session = { state: 'ok', actor: { id: 'me' } };
    expect((await call('../x')).status).toBe(404);
    expect(state.calls).toEqual([]);
  });

  it('refuses when not holding, not watching, not waiting or the run moved on, with no picture', async () => {
    for (const [code, status] of [['claimed', 403], ['notWatching', 409], ['notWaiting', 409], ['noRun', 409], ['noFrame', 404]] as const) {
      state.frame = { ok: false, code };
      const r = await call();
      expect(r.status, code).toBe(status);
      expect(r.headers.get('content-type'), code).not.toContain('image');
      expect(await r.text()).toBe(code);
    }
  });
});
