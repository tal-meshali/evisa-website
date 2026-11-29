import { getOrderCompleteness } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const base = `/apply/${orderId}`;
  const owned = await ownedOrderForPost(request, orderId, `${base}/trip`);
  if (owned instanceof Response) return owned;
  if (owned.order.paidAt) return seeOther(`${base}/confirmation`);
  // The server re-validates the saved values; nothing posted is trusted.
  const completeness = await getOrderCompleteness(db(), owned.actor, { orderId });
  return seeOther(completeness.trip.complete ? `${base}/travelers` : `${base}/trip?errors=1`);
}
