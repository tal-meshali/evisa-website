import { getOrderCompleteness } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const base = `/apply/${orderId}`;
  const owned = await ownedOrderForPost(request, orderId, `${base}/travelers`);
  if (owned instanceof Response) return owned;
  if (owned.order.paidAt) return seeOther(`${base}/confirmation`);
  const selected = new URL(request.url).searchParams.get('t');
  const completeness = await getOrderCompleteness(db(), owned.actor, { orderId });
  const answersDone = (tr: (typeof completeness.travelers)[number]) => tr.missingKeys.length === 0 && tr.issues.length === 0;
  const current = completeness.travelers.find((tr) => tr.applicationId === selected) ?? completeness.travelers[0];
  if (current && !answersDone(current)) return seeOther(`${base}/travelers?t=${current.applicationId}&errors=1`);
  const next = completeness.travelers.find((tr) => !answersDone(tr));
  return seeOther(next ? `${base}/travelers?t=${next.applicationId}` : `${base}/documents`);
}
