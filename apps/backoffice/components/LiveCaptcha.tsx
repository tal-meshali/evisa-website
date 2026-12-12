'use client';

/**
 * The phone side of "Solve the CAPTCHA from a phone" (Tal 2026-12-12). Shows the live picture of the filing
 * browser (an event stream of JPEG frames, shown through blob: URLs because the CSP allows no data: images),
 * maps a tap on the picture to the page position in the filing browser, and sends it; the scroll buttons and a
 * mouse wheel send a scroll. Nothing else is sent. Frames are never kept: each one replaces the last, and the
 * picture is dropped as soon as the run moves on.
 */
import { useCallback, useEffect, useRef, useState, type MouseEvent, type WheelEvent } from 'react';
import { Button } from '@evisa/ui';
import type { LiveState } from '@/lib/browser-filing/live-core';
import { t } from '@/messages/en';
import { StepUpForm } from './forms';

type Status = 'connecting' | 'waiting' | 'lost' | 'done' | 'ended' | 'claimed' | 'notWaiting' | 'noRun' | 'stepUp' | 'busy';
const FINAL: Status[] = ['done', 'ended', 'claimed', 'notWaiting', 'noRun', 'stepUp', 'busy'];

function fromState(s: LiveState): Status {
  if (s.state === 'waiting') return 'waiting';
  if (s.state === 'moved-on') return s.running ? 'done' : 'ended';
  return s.code;
}

function toBlob(base64: string): Blob {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'image/jpeg' });
}

const STEP = 300;

export function LiveCaptcha({ filingId, initial }: { filingId: string; initial: LiveState }) {
  const [status, setStatus] = useState<Status>(initial.state === 'refused' ? fromState(initial) : 'connecting');
  const [name, setName] = useState(initial.state === 'refused' ? initial.name : undefined);
  const [frame, setFrame] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [attempt, setAttempt] = useState(initial.state === 'refused' ? 0 : 1);
  const size = useRef({ width: 1280, height: 900 });
  const lastWheel = useRef(0);

  // Connect (again on "Try again"). A refused first state waits for the button.
  useEffect(() => {
    if (attempt === 0) return;
    setStatus('connecting');
    const es = new EventSource(`/api/filings/${encodeURIComponent(filingId)}/live`);
    let final = false;
    const drop = () => setFrame((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    es.addEventListener('state', (e) => {
      const s = JSON.parse((e as MessageEvent<string>).data) as LiveState;
      const next = fromState(s);
      if (s.state === 'refused') setName(s.name);
      setStatus(next);
      if (FINAL.includes(next)) {
        final = true;
        es.close();
        drop();
      }
    });
    es.addEventListener('frame', (e) => {
      if (final) return;
      const f = JSON.parse((e as MessageEvent<string>).data) as { data: string; width: number; height: number };
      size.current = { width: f.width, height: f.height };
      const url = URL.createObjectURL(toBlob(f.data));
      setFrame((prev) => { if (prev) URL.revokeObjectURL(prev); return url; });
    });
    // The browser reconnects by itself; the next `state` event says where things are.
    es.onerror = () => { if (!final) setStatus('lost'); };
    return () => { final = true; es.close(); drop(); };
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

  const at = (e: { clientX: number; clientY: number }, img: HTMLElement) => {
    const r = img.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: ((e.clientX - r.left) / r.width) * size.current.width, y: ((e.clientY - r.top) / r.height) * size.current.height };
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
          <button type="button" className="bo-live__screen" aria-label={t('live.image')} onClick={onTap} onWheel={onWheel} data-testid="live-screen">
            {/* eslint-disable-next-line @next/next/no-img-element -- a blob: frame of the live stream */}
            <img src={frame!} alt="" draggable={false} />
          </button>
          <div className="bo-row bo-live__controls">
            <Button size="sm" variant="secondary" onClick={() => void send({ type: 'wheel', dx: 0, dy: -STEP })} aria-label={t('live.scrollUp')}>▲</Button>
            <Button size="sm" variant="secondary" onClick={() => void send({ type: 'wheel', dx: 0, dy: STEP })} aria-label={t('live.scrollDown')}>▼</Button>
          </div>
          <p className="bo-p bo-small" role="alert" data-testid="live-note">{note}</p>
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
