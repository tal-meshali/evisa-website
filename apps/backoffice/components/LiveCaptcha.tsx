'use client';

/**
 * The phone side of "Solve the CAPTCHA from a phone" (Tal 2026-12-12). Shows the live picture of the filing
 * browser: the event stream says "frame N is ready" and the page fetches that JPEG from the frame route (no
 * picture goes through the stream: iOS Safari's EventSource cut long base64 lines, and the picture froze on the
 * image challenge), at most one request at a time, always the latest; it is shown through a blob: URL because
 * the CSP allows no data: images. The picture fits the phone's width (or is shown at 100% on demand); a tap on it
 * is mapped by its displayed size to the page position in the filing browser and sent; the scroll buttons and a
 * mouse wheel send a scroll. Nothing else is sent. Frames are never kept: each one replaces the last, and the
 * picture is dropped as soon as the run moves on.
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent, type WheelEvent } from 'react';
import { Button } from '@evisa/ui';
import type { LiveState } from '@/lib/browser-filing/live-core';
import { parseEvent, parseFrameEvent, tapToPage } from '@/lib/browser-filing/live-view';
import { t } from '@/messages/en';
import { StepUpForm } from './forms';

type Status = 'connecting' | 'waiting' | 'lost' | 'done' | 'ended' | 'claimed' | 'notWaiting' | 'noRun' | 'stepUp' | 'busy';
const FINAL: Status[] = ['done', 'ended', 'claimed', 'notWaiting', 'noRun', 'stepUp', 'busy'];

function fromState(s: LiveState): Status {
  if (s.state === 'waiting') return 'waiting';
  if (s.state === 'moved-on') return s.running ? 'done' : 'ended';
  return s.code;
}

const STEP = 300;
/** The server's largest wheel step; "to the top / bottom" sends a few of them. */
const FAR = 2000;
const FAR_STEPS = 4;

export function LiveCaptcha({ filingId, initial }: { filingId: string; initial: LiveState }) {
  const [status, setStatus] = useState<Status>(initial.state === 'refused' ? fromState(initial) : 'connecting');
  const [name, setName] = useState(initial.state === 'refused' ? initial.name : undefined);
  const [frame, setFrame] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [attempt, setAttempt] = useState(initial.state === 'refused' ? 0 : 1);
  const [fit, setFit] = useState(true);
  const [size, setSize] = useState({ width: 1280, height: 900 });
  const sizeRef = useRef(size);
  const lastWheel = useRef(0);

  // Connect (again on "Try again"). A refused first state waits for the button.
  useEffect(() => {
    if (attempt === 0) return;
    setStatus('connecting');
    const base = `/api/filings/${encodeURIComponent(filingId)}/live`;
    const es = new EventSource(base);
    const abort = new AbortController();
    let final = false;
    // The newest frame announced, and the newest one shown or being fetched. One request at a time.
    let wanted = 0;
    let have = 0;
    let busy = false;
    let gen = 0; // bumped when a new feed restarts the numbers: an answer for the old numbering is ignored
    const drop = () => setFrame((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    const pull = async () => {
      if (busy || final || wanted <= have) return;
      busy = true;
      const asked = wanted;
      const g = gen;
      try {
        const r = await fetch(`${base}/frame?seq=${asked}`, { credentials: 'same-origin', cache: 'no-store', signal: abort.signal });
        if (g !== gen) return;
        if (!r.ok) {
          // Refused or not there (the run moved on): the stream says what happened; do not ask again for this one.
          have = Math.max(have, asked);
          return;
        }
        const seq = Number(r.headers.get('x-frame-seq')) || asked;
        const w = Number(r.headers.get('x-frame-width'));
        const h = Number(r.headers.get('x-frame-height'));
        const blob = await r.blob();
        if (final || g !== gen) return;
        have = Math.max(have, seq, asked);
        if (w > 0 && h > 0 && (w !== sizeRef.current.width || h !== sizeRef.current.height)) {
          sizeRef.current = { width: w, height: h };
          setSize(sizeRef.current);
        }
        const url = URL.createObjectURL(blob.type === 'image/jpeg' ? blob : new Blob([blob], { type: 'image/jpeg' }));
        setFrame((prev) => { if (prev) URL.revokeObjectURL(prev); return url; });
      } catch {
        if (g === gen) have = Math.max(have, asked); // aborted or the network failed: the next frame event tries again
      } finally {
        busy = false;
        if (!final && wanted > have) void pull();
      }
    };
    es.addEventListener('state', (e) => {
      const s = parseEvent<LiveState>((e as MessageEvent<string>).data);
      if (!s || typeof s !== 'object' || typeof s.state !== 'string') return;
      const next = fromState(s);
      if (s.state === 'refused') setName(s.name);
      setStatus(next);
      if (FINAL.includes(next)) {
        final = true;
        es.close();
        abort.abort();
        drop();
      }
    });
    es.addEventListener('frame', (e) => {
      if (final) return;
      const f = parseFrameEvent((e as MessageEvent<string>).data);
      if (!f) return;
      // A new stream (after a reconnect) starts its numbers again.
      if (f.seq < wanted) { wanted = 0; have = 0; gen++; }
      wanted = Math.max(wanted, f.seq);
      void pull();
    });
    // The browser reconnects by itself; the next `state` event says where things are.
    es.onerror = () => { if (!final) setStatus('lost'); };
    return () => { final = true; es.close(); abort.abort(); drop(); };
  }, [filingId, attempt]);

  const send = useCallback(async (body: Record<string, unknown>) => {
    try {
      const r = await fetch(`/api/filings/${encodeURIComponent(filingId)}/live/input`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store',
      });
      setNote(r.ok ? '' : t(r.status === 429 ? 'live.slowDown' : 'live.tapFailed'));
    } catch {
      setNote(t('live.tapFailed'));
    }
  }, [filingId]);

  // The displayed size of the picture (fit to the phone, or 100%), not the JPEG's natural size.
  const at = (e: { clientX: number; clientY: number }, img: HTMLElement) => tapToPage(e, img.getBoundingClientRect(), sizeRef.current);
  const far = async (dy: number) => {
    for (let i = 0; i < FAR_STEPS; i++) await send({ type: 'wheel', dx: 0, dy });
  };
  const onTap = (e: MouseEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.querySelector('img');
    // A keyboard press has no position: only a real tap or click is forwarded.
    if (!img || e.detail === 0) return;
    const p = at(e, img);
    if (p) void send({ type: 'click', ...p });
  };
  const onWheel = (e: WheelEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.querySelector('img');
    const now = Date.now();
    if (!img || now - lastWheel.current < 150) return;
    lastWheel.current = now;
    const p = at(e, img);
    if (p) void send({ type: 'wheel', ...p, dx: Math.round(e.deltaX), dy: Math.round(e.deltaY) });
  };

  const message =
    status === 'connecting' ? t('live.connecting')
    : status === 'waiting' ? t('live.waiting')
    : status === 'lost' ? t('live.lost')
    : status === 'done' ? t('live.done')
    : status === 'ended' ? t('live.ended')
    : status === 'claimed' ? t('live.claimed', { name: name ?? t('live.someone') })
    : status === 'notWaiting' ? t('live.notWaiting')
    : status === 'noRun' ? t('live.noRun')
    : status === 'stepUp' ? t('live.stepUp')
    : t('browser.refused.busy');
  const watching = (status === 'waiting' || status === 'lost' || status === 'connecting') && !!frame;

  return (
    <div className="bo-live__body">
      <p className={`bo-live__status bo-live__status--${status}`} role="status" aria-live="polite" data-testid="live-status" data-status={status}>{message}</p>
      {watching ? (
        <>
          <div className={`bo-live__viewport${fit ? '' : ' bo-live__viewport--actual'}`} data-testid="live-viewport">
            <button type="button" className="bo-live__screen" aria-label={t('live.image')} onClick={onTap} onWheel={onWheel} data-testid="live-screen">
              {/* eslint-disable-next-line @next/next/no-img-element -- a blob: frame of the live stream */}
              <img src={frame!} alt="" draggable={false} width={size.width} height={size.height} />
            </button>
          </div>
          <div className="bo-live__footer">
            <div className="bo-live__controls">
              <Button variant="secondary" onClick={() => void far(-FAR)} aria-label={t('live.scrollTop')}>⤒</Button>
              <Button variant="secondary" onClick={() => void send({ type: 'wheel', dx: 0, dy: -STEP })} aria-label={t('live.scrollUp')}>▲</Button>
              <Button variant="secondary" onClick={() => void send({ type: 'wheel', dx: 0, dy: STEP })} aria-label={t('live.scrollDown')}>▼</Button>
              <Button variant="secondary" onClick={() => void far(FAR)} aria-label={t('live.scrollBottom')}>⤓</Button>
              <Button variant="ghost" onClick={() => setFit((v) => !v)} aria-pressed={!fit} data-testid="live-zoom">{t('live.zoomActual')}</Button>
            </div>
            <p className="bo-p bo-small bo-live__note" role="alert" data-testid="live-note">{note}</p>
          </div>
        </>
      ) : null}
      {status === 'stepUp' ? <StepUpForm /> : null}
      {['stepUp', 'claimed', 'notWaiting', 'noRun', 'busy'].includes(status) ? (
        <div className="bo-row">
          <Button size="sm" variant="secondary" onClick={() => setAttempt((n) => n + 1)} data-testid="live-retry">{t('common.tryAgain')}</Button>
        </div>
      ) : null}
    </div>
  );
}
