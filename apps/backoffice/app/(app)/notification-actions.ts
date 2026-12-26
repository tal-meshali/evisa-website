'use server';

import { readAttention } from '@/lib/services';
import { requireStaff } from '@/lib/session';

/**
 * The signed-in person has read these notifications. The service checks the ids and their number. Nothing is
 * revalidated: the bell updates itself, and re-rendering a request page would write access-log rows.
 */
export async function markNotificationsReadAction(ids: string[]): Promise<{ ok: boolean }> {
  const s = await requireStaff();
  const r = await readAttention(s.actor, ids);
  return { ok: r.ok };
}
