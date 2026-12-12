/**
 * Solve the CAPTCHA from a phone (Tal 2026-12-12): the filing browser stays on the filing computer; a staff
 * member's phone gets a live picture of the run's page and sends taps back. This module is the part that needs
 * no database and no session, so it is tested with fake pages and with a real Playwright page:
 *
 * - `liveGate`: who may watch a run's page, and when (only while the run waits on the CAPTCHA).
 * - `parseLiveInput`, `clampToViewport`, `InputLimiter`: the only input accepted is a click or a wheel scroll
 *   at a page position, inside the viewport, at most 10 per second per viewer. No keys, no text, no navigation.
 * - `LiveHub`: one picture feed per run (CDP screencast, or screenshots when the screencast is unavailable),
 *   shared by the viewers and stopped when the last one leaves. Every frame is checked against the gate before
 *   it is sent: the moment the run stops waiting on the CAPTCHA, the feed ends (the pages after it hold passport
 *   data and are never streamed). Frames are kept in memory only (the latest one) and never stored or logged.
 * - `liveStream`: the text/event-stream body the route sends. It carries no picture, only "frame N is ready"
 *   ({ seq, width, height }): iOS Safari's EventSource cut long data lines (a photo-heavy image challenge as one
 *   base64 line), so the phone fetches the JPEG itself from the frame route, `LiveHub.frameFor`, under the same gate.
 *
 * The person solves the CAPTCHA themselves. Nothing here reads, answers or changes the CAPTCHA: it forwards
 * the person's own pointer input to the page and pictures of the page back.
 */

/** The part of a run the gate reads (a `BrowserRunView`). */
export interface LiveRun {
  status: string;
  waitingFor: { kind: string; message: string } | null;
  claimedBy: string | null;
}

/** The part of a Playwright `Page` this module uses (structural, so tests can pass a fake). */
export interface LivePage {
  viewportSize(): { width: number; height: number } | null;
  screenshot(opts: { type: 'jpeg'; quality: number }): Promise<Buffer | Uint8Array>;
  mouse: {
    click(x: number, y: number): Promise<void>;
    move(x: number, y: number): Promise<void>;
    wheel(dx: number, dy: number): Promise<void>;
  };
  context(): { newCDPSession(page: never): Promise<CdpLike> };
  isClosed(): boolean;
}

export interface CdpLike {
  send(method: string, params?: Record<string, unknown>): Promise<unknown>;
  on(event: string, fn: (payload: never) => void): unknown;
  detach(): Promise<void>;
}

export type LiveRefusal = 'noRun' | 'notWaiting' | 'claimed';
export type LiveGate = { ok: true; claim: boolean } | { ok: false; code: LiveRefusal; claimedBy?: string };

/**
 * The single rule of the live view: the run exists, is running, waits on the CAPTCHA, and the caller is the
 * staff member who took the CAPTCHA. `claim: true` when nobody took it yet (opening the live page takes it,
 * through `claimCaptcha`). Input and frames need `claim: false`, i.e. the caller already holds the CAPTCHA.
 */
export function liveGate(run: LiveRun | null | undefined, actorId: string): LiveGate {
  if (!run) return { ok: false, code: 'noRun' };
  if (run.status !== 'running' || run.waitingFor?.kind !== 'captcha') return { ok: false, code: 'notWaiting' };
  if (run.claimedBy && run.claimedBy !== actorId) return { ok: false, code: 'claimed', claimedBy: run.claimedBy };
  return { ok: true, claim: !run.claimedBy };
}

/** True when this staff member may see frames and send input now (holds the CAPTCHA of a run waiting on it). */
export const liveAllowed = (run: LiveRun | null | undefined, actorId: string): boolean => {
  const g = liveGate(run, actorId);
  return g.ok && !g.claim;
};

// ------------------------------------------------------------------------------------------------ input

export type LiveInput = { type: 'click'; x: number; y: number } | { type: 'wheel'; x: number | null; y: number | null; dx: number; dy: number };

const MAX_COORD = 100_000;
const WHEEL_MAX = 2_000;
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= MAX_COORD ? v : null);

/** A click at (x, y) or a wheel scroll by (dx, dy), in page CSS pixels. Anything else is refused (null). */
export function parseLiveInput(body: unknown): LiveInput | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (b.type === 'click') {
    const x = num(b.x);
    const y = num(b.y);
    return x === null || y === null ? null : { type: 'click', x, y };
  }
  if (b.type === 'wheel') {
    const dx = b.dx === undefined ? 0 : num(b.dx);
    const dy = b.dy === undefined ? 0 : num(b.dy);
    if (dx === null || dy === null || (dx === 0 && dy === 0)) return null;
    const x = b.x === undefined || b.x === null ? null : num(b.x);
    const y = b.y === undefined || b.y === null ? null : num(b.y);
    if ((b.x != null && x === null) || (b.y != null && y === null)) return null;
    const clampD = (v: number) => Math.max(-WHEEL_MAX, Math.min(WHEEL_MAX, v));
    return { type: 'wheel', x, y, dx: clampD(dx), dy: clampD(dy) };
  }
  return null;
}

/** Keeps a point inside the page's viewport (CSS pixels); null position = the middle of the viewport. */
export function clampToViewport(x: number | null, y: number | null, vp: { width: number; height: number }): { x: number; y: number } {
  const c = (v: number | null, max: number) => (v === null ? Math.floor(max / 2) : Math.max(0, Math.min(max - 1, Math.round(v))));
  return { x: c(x, vp.width), y: c(y, vp.height) };
}

/** At most `max` events per `windowMs` per key (a sliding window). */
export class InputLimiter {
  private readonly hits = new Map<string, number[]>();
  constructor(private readonly max = 10, private readonly windowMs = 1000, private readonly now: () => number = Date.now) {}
  allow(key: string): boolean {
    const t = this.now();
    const recent = (this.hits.get(key) ?? []).filter((h) => t - h < this.windowMs);
    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(t);
    this.hits.set(key, recent);
    return true;
  }
  forget(key: string): void {
    this.hits.delete(key);
  }
}

/**
 * Same-origin rule of the input route (and the stream): a browser's `Sec-Fetch-Site`, when sent, must be
 * `same-origin`; `Origin` (required when `requireOrigin`) must be this request's own host or the configured
 * BACKOFFICE_URL. Session cookies are SameSite=Strict as well.
 */
export function sameOrigin(h: { get(name: string): string | null }, backofficeUrl: string, requireOrigin: boolean): boolean {
  const site = h.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  const origin = h.get('origin');
  if (!origin) return !requireOrigin;
  let o: URL;
  try {
    o = new URL(origin);
  } catch {
    return false;
  }
  if (o.protocol !== 'http:' && o.protocol !== 'https:') return false;
  const host = h.get('host');
  if (host && o.host.toLowerCase() === host.toLowerCase()) return true;
  try {
    return o.origin === new URL(backofficeUrl).origin;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------------------------------------ the hub

export interface LiveFrame {
  /** Increases with every frame of a feed. */
  seq: number;
  /** JPEG bytes. */
  data: Uint8Array;
  /** The page's viewport in CSS pixels: a tap is mapped from the shown picture to these. */
  width: number;
  height: number;
}

export type LiveState =
  | { state: 'waiting' }
  /** The run is no longer waiting on the CAPTCHA: `running` true = it goes on by itself. */
  | { state: 'moved-on'; running: boolean }
  | { state: 'refused'; code: LiveRefusal | 'stepUp' | 'busy'; name?: string };

export interface LiveViewer {
  actorId: string;
  frame(f: LiveFrame): void;
  /** The feed ended for this viewer (called once). */
  end(s: LiveState): void;
}

export interface LiveTarget {
  run: LiveRun;
  page: LivePage | null;
}

export interface LiveHubOptions {
  lookup: (filingId: string) => LiveTarget | null;
  /** Gate re-check and the screenshot fallback, in ms. */
  tickMs?: number;
  /** With the screencast on: a screenshot when no frame came for this long (an idle or hidden window). */
  stillMs?: number;
  quality?: number;
  maxWidth?: number;
  /**
   * true = Chromium's screencast. Default false: screenshots only (each a complete composited page). Seen
   * 2026-12-12 on a real phone: the screencast delivered reCAPTCHA image grids with every second column missing.
   */
  screencast?: boolean;
  limiter?: InputLimiter;
}

interface Feed {
  filingId: string;
  page: LivePage;
  viewers: Set<LiveViewer>;
  cdp: CdpLike | null;
  timer: ReturnType<typeof setInterval> | null;
  last: LiveFrame | null;
  lastAt: number;
  shooting: boolean;
  closed: boolean;
  seq: number;
}

export type InputResult = { ok: true } | { ok: false; code: LiveRefusal | 'notWatching' | 'tooFast' | 'failed' };
export type FrameResult = { ok: true; frame: LiveFrame } | { ok: false; code: LiveRefusal | 'notWatching' | 'noFrame' };

/** The frame event of the stream: no picture, only which frame is ready and the page size it pictures. */
export type LiveFrameEvent = Pick<LiveFrame, 'seq' | 'width' | 'height'>;

/** JPEG quality: a phone over a VPN; the CAPTCHA images stay readable at 50. */
const QUALITY = 50;

export class LiveHub {
  private readonly feeds = new Map<string, Feed>();
  private readonly limiter: InputLimiter;
  constructor(private readonly opts: LiveHubOptions) {
    this.limiter = opts.limiter ?? new InputLimiter(10, 1000);
  }

  /** Viewers currently watching a run (for tests and the activity log). */
  viewers(filingId: string): number {
    return this.feeds.get(filingId)?.viewers.size ?? 0;
  }

  private state(filingId: string, actorId: string): LiveState | null {
    const t = this.opts.lookup(filingId);
    const g = liveGate(t?.run, actorId);
    if (g.ok && !g.claim && t?.page && !t.page.isClosed()) return null;
    if (g.ok) return { state: 'moved-on', running: false };
    if (g.code === 'claimed') return { state: 'refused', code: 'claimed' };
    return { state: 'moved-on', running: t?.run.status === 'running' };
  }

  /**
   * Adds a viewer to the run's feed (starting it if needed). The caller must hold the CAPTCHA already
   * (`claimCaptcha` first). Returns null and calls nothing when the gate refuses; else a function that removes
   * the viewer.
   */
  subscribe(filingId: string, viewer: LiveViewer): (() => void) | null {
    if (this.state(filingId, viewer.actorId)) return null;
    const target = this.opts.lookup(filingId)!;
    let feed = this.feeds.get(filingId);
    if (feed && feed.page !== target.page) {
      this.stopFeed(feed, { state: 'moved-on', running: true });
      feed = undefined;
    }
    if (!feed) {
      feed = { filingId, page: target.page!, viewers: new Set(), cdp: null, timer: null, last: null, lastAt: 0, shooting: false, closed: false, seq: 0 };
      this.feeds.set(filingId, feed);
      void this.startFeed(feed);
    }
    feed.viewers.add(viewer);
    if (feed.last) viewer.frame(feed.last);
    const f = feed;
    return () => {
      if (!f.viewers.delete(viewer)) return;
      this.limiter.forget(`${filingId}:${viewer.actorId}`);
      if (!f.viewers.size) this.stopFeed(f, null);
    };
  }

  /**
   * Re-checks the gate of every viewer of a run now. Called by the run as soon as its hand-off state changes,
   * so a feed ends before the run moves on to a page with passport data.
   */
  check(filingId: string): void {
    const feed = this.feeds.get(filingId);
    if (!feed) return;
    for (const v of [...feed.viewers]) {
      const s = this.state(filingId, v.actorId);
      if (s) this.drop(feed, v, s);
    }
  }

  /** Ends every viewer of a run (the run stopped waiting, or was stopped). */
  end(filingId: string, s: LiveState = { state: 'moved-on', running: true }): void {
    const feed = this.feeds.get(filingId);
    if (feed) this.stopFeed(feed, s);
  }

  /**
   * The latest frame of a run's feed, for the frame route: the same gate as input (the caller holds the CAPTCHA
   * of a run waiting on it, and is watching the stream now). Nothing once the run stopped waiting: the gate
   * refuses, and the feed dropped its frame when it stopped.
   */
  frameFor(filingId: string, actorId: string): FrameResult {
    const t = this.opts.lookup(filingId);
    const g = liveGate(t?.run, actorId);
    if (!g.ok) return { ok: false, code: g.code };
    if (g.claim || !t?.page || t.page.isClosed()) return { ok: false, code: 'notWatching' };
    const feed = this.feeds.get(filingId);
    if (!feed || feed.closed || feed.page !== t.page || ![...feed.viewers].some((v) => v.actorId === actorId)) return { ok: false, code: 'notWatching' };
    return feed.last ? { ok: true, frame: feed.last } : { ok: false, code: 'noFrame' };
  }

  /** A click or a wheel scroll from a viewer who holds the CAPTCHA and is watching the run now. */
  async input(filingId: string, actorId: string, input: LiveInput): Promise<InputResult> {
    const t = this.opts.lookup(filingId);
    const g = liveGate(t?.run, actorId);
    if (!g.ok) return { ok: false, code: g.code };
    if (g.claim) return { ok: false, code: 'notWatching' };
    const feed = this.feeds.get(filingId);
    if (!feed || feed.closed || feed.page !== t?.page || ![...feed.viewers].some((v) => v.actorId === actorId)) return { ok: false, code: 'notWatching' };
    if (!this.limiter.allow(`${filingId}:${actorId}`)) return { ok: false, code: 'tooFast' };
    const page = feed.page;
    const vp = page.viewportSize() ?? (feed.last ? { width: feed.last.width, height: feed.last.height } : null);
    if (!vp) return { ok: false, code: 'failed' };
    try {
      if (input.type === 'click') {
        const p = clampToViewport(input.x, input.y, vp);
        await page.mouse.click(p.x, p.y);
      } else {
        const p = clampToViewport(input.x, input.y, vp);
        await page.mouse.move(p.x, p.y);
        await page.mouse.wheel(input.dx, input.dy);
      }
      return { ok: true };
    } catch {
      return { ok: false, code: 'failed' };
    }
  }

  // ---------------------------------------------------------------------------------------------- feed

  private drop(feed: Feed, v: LiveViewer, s: LiveState): void {
    if (!feed.viewers.delete(v)) return;
    try {
      v.end(s);
    } catch {
      /* the viewer's stream is already gone */
    }
    if (!feed.viewers.size) this.stopFeed(feed, null);
  }

  private deliver(feed: Feed, shot: Omit<LiveFrame, 'seq'>): void {
    if (feed.closed) return;
    // The gate is checked for every frame, before it leaves this process.
    for (const v of [...feed.viewers]) {
      const s = this.state(feed.filingId, v.actorId);
      if (s) this.drop(feed, v, s);
    }
    if (feed.closed || !feed.viewers.size) return;
    const frame: LiveFrame = { ...shot, seq: ++feed.seq };
    feed.last = frame;
    feed.lastAt = Date.now();
    for (const v of feed.viewers) {
      try {
        v.frame(frame);
      } catch {
        /* a closed stream: its cancel removes it */
      }
    }
  }

  private size(feed: Feed, fallback?: { width: number; height: number }) {
    return feed.page.viewportSize() ?? fallback ?? { width: 1280, height: 900 };
  }

  private async shoot(feed: Feed): Promise<void> {
    if (feed.shooting || feed.closed || feed.page.isClosed()) return;
    feed.shooting = true;
    try {
      const buf = await feed.page.screenshot({ type: 'jpeg', quality: this.opts.quality ?? QUALITY });
      const vp = this.size(feed);
      this.deliver(feed, { data: new Uint8Array(buf), width: vp.width, height: vp.height });
    } catch {
      /* the page is busy navigating or closed: the next tick tries again */
    } finally {
      feed.shooting = false;
    }
  }

  private async startFeed(feed: Feed): Promise<void> {
    const tickMs = this.opts.tickMs ?? 333;
    const stillMs = this.opts.stillMs ?? 2000;
    let screencast = false;
    if (this.opts.screencast === true) try {
      const cdp = await feed.page.context().newCDPSession(feed.page as never);
      if (feed.closed) {
        await cdp.detach().catch(() => undefined);
        return;
      }
      feed.cdp = cdp;
      cdp.on('Page.screencastFrame', ((f: { data: string; sessionId: number; metadata?: { deviceWidth?: number; deviceHeight?: number } }) => {
        cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined);
        const md = f.metadata;
        const vp = this.size(feed, md?.deviceWidth && md?.deviceHeight ? { width: Math.round(md.deviceWidth), height: Math.round(md.deviceHeight) } : undefined);
        this.deliver(feed, { data: new Uint8Array(Buffer.from(f.data, 'base64')), width: vp.width, height: vp.height });
      }) as never);
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: this.opts.quality ?? QUALITY, maxWidth: this.opts.maxWidth ?? 1280, everyNthFrame: 1 });
      screencast = true;
    } catch {
      if (feed.cdp) await feed.cdp.detach().catch(() => undefined);
      feed.cdp = null;
    }
    if (feed.closed) return;
    // The gate is re-checked on every tick too; with no screencast, a screenshot is taken on each tick (about 3/s).
    feed.timer = setInterval(() => {
      this.check(feed.filingId);
      if (feed.closed) return;
      if (!screencast || Date.now() - feed.lastAt > stillMs) void this.shoot(feed);
    }, tickMs);
    feed.timer.unref?.();
    void this.shoot(feed);
  }

  private stopFeed(feed: Feed, s: LiveState | null): void {
    if (feed.closed) return;
    feed.closed = true;
    feed.last = null;
    if (this.feeds.get(feed.filingId) === feed) this.feeds.delete(feed.filingId);
    if (feed.timer) clearInterval(feed.timer);
    const cdp = feed.cdp;
    feed.cdp = null;
    if (cdp) void cdp.send('Page.stopScreencast').catch(() => undefined).finally(() => cdp.detach().catch(() => undefined));
    const viewers = [...feed.viewers];
    feed.viewers.clear();
    if (s)
      for (const v of viewers) {
        try {
          v.end(s);
        } catch {
          /* gone */
        }
      }
  }
}

// ------------------------------------------------------------------------------------------------ the stream

const enc = new TextEncoder();
export const sseEvent = (event: string, data: unknown): Uint8Array => enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

/** A stream that says only why it is refused, then ends. */
export function refusedStream(s: LiveState): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(c) {
      c.enqueue(sseEvent('state', s));
      c.close();
    },
  });
}

/**
 * The text/event-stream body of the live view: `state` events (waiting, moved-on, refused) and `frame` events
 * ({ seq, width, height }: frame `seq` is ready at the frame route; no picture data goes through the stream). Ends when the run stops waiting on the CAPTCHA, when the viewer
 * goes away (`signal`, or the reader cancels), or when the gate refuses at the start. `onClose` runs once.
 */
export function liveStream(hub: LiveHub, filingId: string, actorId: string, opts: { signal?: AbortSignal; onClose?: () => void; heartbeatMs?: number } = {}): ReadableStream<Uint8Array> {
  let leave: (() => void) | null = null;
  let beat: ReturnType<typeof setInterval> | null = null;
  let done = false;
  let ctrl: ReadableStreamDefaultController<Uint8Array> | null = null;
  const finish = () => {
    if (done) return;
    done = true;
    if (beat) clearInterval(beat);
    leave?.();
    leave = null;
    try {
      ctrl?.close();
    } catch {
      /* already closed */
    }
    opts.onClose?.();
  };
  return new ReadableStream<Uint8Array>({
    start(c) {
      ctrl = c;
      const push = (chunk: Uint8Array) => {
        if (done) return;
        try {
          c.enqueue(chunk);
        } catch {
          finish();
        }
      };
      leave = hub.subscribe(filingId, {
        actorId,
        frame: (f) => push(sseEvent('frame', { seq: f.seq, width: f.width, height: f.height } satisfies LiveFrameEvent)),
        end: (s) => {
          push(sseEvent('state', s));
          leave = null;
          finish();
        },
      });
      if (!leave) {
        // The gate refused between the claim and now (the run moved on, or someone else holds the CAPTCHA).
        push(sseEvent('state', { state: 'moved-on', running: false } satisfies LiveState));
        finish();
        return;
      }
      push(sseEvent('state', { state: 'waiting' } satisfies LiveState));
      beat = setInterval(() => push(enc.encode(': keep-alive\n\n')), opts.heartbeatMs ?? 15_000);
      beat.unref?.();
      if (opts.signal?.aborted) finish();
      else opts.signal?.addEventListener('abort', finish, { once: true });
    },
    cancel() {
      finish();
    },
  });
}
