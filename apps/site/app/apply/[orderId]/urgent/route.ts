import { attempt, setOrderUrgent } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

/**
 * The traveler's filing-speed choice on Review (pricing platform). The service layer refuses urgent where the
 * country's pricing rule offers none, and any change after payment. Back to Review, which quotes again.
 */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/review`;
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return owned;
  if (owned.order.paidAt) return seeOther(`/apply/${orderId}/confirmation`);
  const form = await request.formData();
  const choice = form.get('speed');
  if (choice !== 'urgent' && choice !== 'standard') return seeOther(`${back}?urgent=failed#filing-speed`);
  const r = await attempt(() => setOrderUrgent(db(), owned.actor, { orderId, urgent: choice === 'urgent' }));
  return seeOther(`${back}?urgent=${r.ok ? 'saved' : 'failed'}#filing-speed`);
}
