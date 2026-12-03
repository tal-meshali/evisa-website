import { attempt, issueDecisionLink } from '@evisa/db';
import { db } from '@/lib/data';
import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { isUuid, loadMyOrder } from '@/lib/order';
import { sessionFromHeaders, signInPath } from '@/lib/session';

/**
 * Decision download (DESIGN 2.17). A POST, so link previews and prefetch never issue a file link. Owner only:
 * the order must be the signed-in traveler's and list this decision; the service layer checks ownership again,
 * re-hashes the stored file and logs the access. Success is a 303 to a 60-second link that serves the
 * government's bytes unchanged.
 */
export async function POST(request: Request, { params }: { params: Promise<{ orderNo: string; decisionId: string }> }) {
  const { orderNo, decisionId } = await params;
  if (!sameOrigin(request)) return forbidden();
  const session = await sessionFromHeaders(request.headers);
  if (!session) return seeOther(signInPath('/trips'));
  const unavailable = `/trips?download=unavailable&order=${encodeURIComponent(orderNo)}#${encodeURIComponent(orderNo)}`;
  const loaded = isUuid(decisionId) ? await loadMyOrder(session.actor, { publicNo: orderNo }) : null;
  if (!loaded || !loaded.order.decisions.some((d) => d.decisionId === decisionId && d.fileAvailable)) return seeOther(unavailable);
  const link = await attempt(() => issueDecisionLink(db(), session.actor, { decisionId }));
  if (!link.ok) {
    console.warn('decision link refused', link.code);
    return seeOther(unavailable);
  }
  return seeOther(link.value.url);
}
