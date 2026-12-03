import { getOrderCompleteness } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const base = `/apply/${orderId}`;
  const owned = await ownedOrderForPost(request, orderId, `${base}/documents`);
  if (owned instanceof Response) return owned;
  if (owned.order.paidAt) return seeOther(`${base}/confirmation`);
  const completeness = await getOrderCompleteness(db(), owned.actor, { orderId });
  return seeOther(completeness.documents.complete ? `${base}/review` : `${base}/documents?errors=1`);
}
