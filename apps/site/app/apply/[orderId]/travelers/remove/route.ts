import { attempt, removeTraveler } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/travelers`;
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return owned;
  const applicationId = String((await request.formData()).get('applicationId') ?? '');
  // Only a traveler of this order can be removed through this order's URL.
  if (!owned.order.applications.some((a) => a.applicationId === applicationId)) return seeOther(`${back}?notice=remove-refused`);
  const removed = await attempt(() => removeTraveler(db(), owned.actor, { applicationId }));
  return seeOther(removed.ok ? `${back}?removed=1` : `${back}?notice=remove-refused`);
}
