/**
 * GET: the live picture of a filing browser's CAPTCHA page, as text/event-stream (Tal 2026-12-12, Solve from
 * phone). Events: `state` ({ state: waiting | moved-on | refused }) and `frame` ({ seq, width, height: frame seq
 * is ready at `./frame`; width and height are the page viewport in CSS pixels; no picture goes through the
 * stream, iOS Safari cut long lines). A staff session with a verified authenticator code is required;
 * opening the stream takes the CAPTCHA when nobody holds it. The stream ends the moment the run stops waiting
 * on the CAPTCHA. Nothing is cached, stored or logged except "opened / closed" in the activity log.
 */
import type { NextRequest } from 'next/server';
import { ENV } from '@/lib/env';
import { openLiveStream } from '@/lib/browser-filing/live';
import { sameOrigin } from '@/lib/browser-filing/live-core';
import { isUuid } from '@/lib/mapping';
import { getSessionState } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const plain = (status: number, text: string) => new Response(text, { status, headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=utf-8' } });

export async function GET(request: NextRequest, { params }: { params: Promise<{ filingId: string }> }) {
  const { filingId } = await params;
  if (!sameOrigin(request.headers, ENV.backofficeUrl, false)) return plain(403, 'Forbidden.');
  const s = await getSessionState();
  if (s.state !== 'ok') return plain(401, 'Sign in first.');
  if (!isUuid(filingId)) return plain(404, 'Not found.');
  const body = await openLiveStream(s, filingId, request.signal);
  return new Response(body, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no',
      'x-content-type-options': 'nosniff',
    },
  });
}
