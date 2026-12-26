import { notificationFeed } from '@/lib/notifications';
import { getSessionState } from '@/lib/session';

export const dynamic = 'force-dynamic';

const headers = { 'Cache-Control': 'no-store' };

/**
 * The signed-in staff member's unread notifications, for the bell's own refresh. A plain GET on purpose: a server
 * action would extend the idle window and a page refresh would write access-log rows. 401 without a complete
 * session (password, authenticator, active staff row).
 */
export async function GET() {
  const s = await getSessionState();
  if (s.state !== 'ok') return Response.json({ error: 'unauthorized' }, { status: 401, headers });
  try {
    return Response.json(await notificationFeed(s.actor), { headers });
  } catch {
    return Response.json({ error: 'unavailable' }, { status: 503, headers });
  }
}
