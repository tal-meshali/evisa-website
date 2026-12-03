import { notFound, redirect } from 'next/navigation';
import { detailHref, ORDER_NO } from '@/lib/paths';
import { orderOverview } from '@/lib/services';
import { requireStaff } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** `/orders/DV-20418`: the order's first application that is not decided, lead traveler first (DESIGN.md 3). */
export default async function OrderRedirect({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const s = await requireStaff(`/orders/${ORDER_NO.test(orderNo) ? orderNo : ''}`);
  if (!ORDER_NO.test(orderNo)) notFound();
  const r = await orderOverview(s.actor, orderNo);
  // Staff see paid orders only (review S3); an unpaid order looks like one that does not exist.
  if (!r.ok || !r.value.paidAt) notFound();
  const travelers = [...r.value.travelers].sort((a, b) => a.position - b.position);
  const pick = travelers.find((x) => x.status !== 'approved' && x.status !== 'rejected') ?? travelers[0];
  if (!pick) notFound();
  redirect(detailHref(orderNo, pick.applicationId));
}
