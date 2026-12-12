/**
 * POST: one tap or scroll on the filing browser's CAPTCHA page, from the live view (Tal 2026-12-12).
 * JSON { type: 'click', x, y } or { type: 'wheel', x?, y?, dx, dy }, page CSS pixels. Only from this app's own
 * pages (Origin and Sec-Fetch-Site; the session cookie is SameSite=Strict too), only from the staff member who
 * holds the CAPTCHA while watching the stream, at most 10 per second. No keys, no text, no navigation.
 */
import type { NextRequest } from 'next/server';
import { ENV } from '@/lib/env';
import { sendLiveInput } from '@/lib/browser-filing/live';
import { sameOrigin } from '@/lib/browser-filing/live-core';
import { isUuid } from '@/lib/mapping';
import { extendIdleWindow, getSessionState } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (status: number, body: unknown) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const STATUS: Record<string, number> = { invalid: 400, noRun: 409, notWaiting: 409, claimed: 403, notWatching: 409, tooFast: 429, failed: 502 };

export async function POST(request: NextRequest, { params }: { params: Promise<{ filingId: string }> }) {
  const { filingId } = await params;
  if (!sameOrigin(request.headers, ENV.backofficeUrl, true)) return json(403, { ok: false, code: 'forbidden' });
  // A cross-site form cannot send JSON without a preflight this route never answers.
  if (!(request.headers.get('content-type') ?? '').toLowerCase().startsWith('application/json')) return json(415, { ok: false, code: 'invalid' });
  const s = await getSessionState();
  if (s.state !== 'ok') return json(401, { ok: false, code: 'signIn' });
  if (!isUuid(filingId)) return json(404, { ok: false, code: 'noRun' });
  const text = await request.text();
  if (text.length > 512) return json(413, { ok: false, code: 'invalid' });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, { ok: false, code: 'invalid' });
  }
  const r = await sendLiveInput(s, filingId, body);
  // A person's tap is activity: it keeps the session's idle window open, like a server action does.
  if (r.ok) await extendIdleWindow(s.sessionId).catch(() => undefined);
  return json(r.ok ? 200 : STATUS[r.code] ?? 400, r);
}
