import { addTraveler, attempt } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/travelers`;
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return owned;
  const added = await attempt(() => addTraveler(db(), owned.actor, { orderId }));
  return seeOther(added.ok ? `${back}?t=${added.value.applicationId}` : back);
}
