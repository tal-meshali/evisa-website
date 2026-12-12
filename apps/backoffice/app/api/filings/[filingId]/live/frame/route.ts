/**
 * GET: the latest picture of the filing browser's CAPTCHA page, image/jpeg (Tal 2026-12-12, Solve from phone).
 * The event stream (`../route.ts`) says "frame N is ready" and the phone fetches it here: iOS Safari's
 * EventSource cut long base64 lines, so no picture goes through the stream. Same gate as the stream: this app's
 * own pages, a signed-in staff member with a verified authenticator code, who holds the CAPTCHA of a run
 * waiting on it and is watching the stream now. Once the run stops waiting, nothing is served. `?seq=` only
 * keeps each request distinct; the latest frame is served, its number in `X-Frame-Seq`. Never cached or stored.
 */
import type { NextRequest } from 'next/server';
import { ENV } from '@/lib/env';
import { liveFrame } from '@/lib/browser-filing/live';
import { sameOrigin } from '@/lib/browser-filing/live-core';
import { isUuid } from '@/lib/mapping';
import { getSessionState } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const plain = (status: number, text: string) => new Response(text, { status, headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' } });
const STATUS: Record<string, number> = { noRun: 409, notWaiting: 409, claimed: 403, notWatching: 409, noFrame: 404 };

export async function GET(request: NextRequest, { params }: { params: Promise<{ filingId: string }> }) {
  const { filingId } = await params;
  if (!sameOrigin(request.headers, ENV.backofficeUrl, false)) return plain(403, 'Forbidden.');
  const s = await getSessionState();
  if (s.state !== 'ok') return plain(401, 'Sign in first.');
  if (!isUuid(filingId)) return plain(404, 'Not found.');
  const r = liveFrame(s, filingId);
  if (!r.ok) return plain(STATUS[r.code] ?? 409, r.code);
  const f = r.frame;
  return new Response(new Uint8Array(f.data), {
    headers: {
      'content-type': 'image/jpeg',
      'content-length': String(f.data.byteLength),
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-frame-seq': String(f.seq),
      'x-frame-width': String(f.width),
      'x-frame-height': String(f.height),
    },
  });
}
