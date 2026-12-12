/**
 * Solve the CAPTCHA from a phone (Tal 2026-12-12), the server side of the two routes
 * `GET /api/filings/<id>/live` (the event stream), `GET /api/filings/<id>/live/frame` (the latest picture) and `POST /api/filings/<id>/live/input` (taps). The rules
 * live in `live-core.ts`; this file adds the staff session, the claim and the activity log. Server only.
 *
 * - Opening the stream takes the CAPTCHA when nobody holds it (`claimCaptcha`, same refusals, and the same fresh
 *   authenticator code as the "Solve the CAPTCHA" button), and is refused when another worker holds it.
 * - "Live CAPTCHA view opened / closed by <name>" goes to the activity log of the filing. No frame and no tap
 *   position is stored or logged anywhere.
 */
import 'server-only';
import { staffList, logLiveView } from '../services';
import type { StaffSession } from '../session';
import { browserRun, claimCaptcha, liveHub } from './index';
import { liveGate, liveStream, parseLiveInput, refusedStream, type FrameResult, type InputResult, type LiveState } from './live-core';

/** Viewers of one run at once (one person, a phone and a laptop tab, is the normal case). */
const MAX_VIEWERS = 3;

async function nameOf(s: StaffSession, staffId: string | undefined): Promise<string | undefined> {
  if (!staffId) return undefined;
  const all = await staffList(s.actor).catch(() => []);
  return all.find((x) => x.staffId === staffId)?.displayName;
}

/** The state the phone page shows before it connects (no claim, nothing logged). */
export async function liveStateFor(s: StaffSession, filingId: string): Promise<LiveState> {
  const g = liveGate(browserRun(filingId), s.actor.id);
  if (g.ok) return g.claim && !s.mfaFresh ? { state: 'refused', code: 'stepUp' } : { state: 'waiting' };
  return g.code === 'claimed' ? { state: 'refused', code: 'claimed', name: await nameOf(s, g.claimedBy) } : { state: 'refused', code: g.code };
}

/** The body of the event stream for this staff member, or a stream that says why not. */
export async function openLiveStream(s: StaffSession, filingId: string, signal: AbortSignal): Promise<ReadableStream<Uint8Array>> {
  const g = liveGate(browserRun(filingId), s.actor.id);
  if (!g.ok) return refusedStream(g.code === 'claimed' ? { state: 'refused', code: 'claimed', name: await nameOf(s, g.claimedBy) } : { state: 'refused', code: g.code });
  if (g.claim) {
    // Same rule as the "Solve the CAPTCHA" button: taking the CAPTCHA needs a fresh authenticator code.
    if (!s.mfaFresh) return refusedStream({ state: 'refused', code: 'stepUp' });
    const r = await claimCaptcha(s.actor, filingId);
    if (!r.ok) {
      const run = browserRun(filingId);
      return refusedStream(r.code === 'claimed' ? { state: 'refused', code: 'claimed', name: await nameOf(s, run?.claimedBy ?? undefined) } : { state: 'refused', code: r.code });
    }
  }
  if (liveHub.viewers(filingId) >= MAX_VIEWERS) return refusedStream({ state: 'refused', code: 'busy' });
  await logLiveView(s.actor, { filingId, event: 'opened' }).catch(() => undefined);
  return liveStream(liveHub, filingId, s.actor.id, {
    signal,
    onClose: () => void logLiveView(s.actor, { filingId, event: 'closed' }).catch(() => undefined),
  });
}

/** One tap or scroll from the phone. `invalid`: not a click or wheel in numbers. */
export async function sendLiveInput(s: StaffSession, filingId: string, body: unknown): Promise<InputResult | { ok: false; code: 'invalid' }> {
  const input = parseLiveInput(body);
  if (!input) return { ok: false, code: 'invalid' };
  return liveHub.input(filingId, s.actor.id, input);
}

/** The latest picture for the phone, only for the staff member who holds the CAPTCHA and watches the stream now. */
export function liveFrame(s: StaffSession, filingId: string): FrameResult {
  return liveHub.frameFor(filingId, s.actor.id);
}
