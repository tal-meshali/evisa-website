import { attempt, resolveInfo } from '@evisa/db';
import { db } from '@/lib/data';
import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { isUuid, loadMyOrder } from '@/lib/order';
import { sessionFromHeaders, signInPath } from '@/lib/session';

/** "Send to our team" (DESIGN 2.16): resolveInfo as the owner. Refused while an item is still open. */
export async function POST(request: Request, { params }: { params: Promise<{ orderNo: string; requestId: string }> }) {
  const { orderNo, requestId } = await params;
  const page = `/trips/${orderNo}/fix/${requestId}`;
  if (!sameOrigin(request)) return forbidden();
  const session = await sessionFromHeaders(request.headers);
  if (!session) return seeOther(signInPath(page));
  if (!isUuid(requestId)) return seeOther(page);
  const loaded = await loadMyOrder(session.actor, { publicNo: orderNo });
  if (!loaded) return seeOther(page);
  const result = await attempt(() => resolveInfo(db(), session.actor, { infoRequestId: requestId }));
  if (result.ok) return seeOther('/trips?sent=1');
  if (result.code === 'info_items_not_replaced') return seeOther(`${page}?errors=1`);
  // Already resolved (or not this traveler's request): the page shows the resolved state.
  if (result.code === 'no_open_info_request' || result.code === 'illegal_transition' || result.code === 'not_found') return seeOther(page);
  return seeOther(`${page}?e=unavailable`);
}
