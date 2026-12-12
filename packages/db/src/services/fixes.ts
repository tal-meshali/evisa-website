/**
 * Opening a fix request ("Needs fixes"): the one place that writes the request, moves the application, pauses
 * the filing promise and queues the action-needed email. Used by staff (`requestInfo`), by our own checks when
 * they fail after payment, and after a government email asks for a correction.
 */
import { eq } from 'drizzle-orm';
import { pausePromise, type Actor } from '@evisa/core';
import { refuse } from '../errors';
import { infoRequests, orders } from '../schema';
import { enqueue, logActivity, type ApplicationRow, type Ctx, type OrderRow } from './internal';
import { applyTransition } from './transition';

export interface FixRequestItems {
  items: Array<{ type: 'field' | 'document'; key: string; label: string }>;
  labels: string[];
  message: string;
  templateKey: string | null;
}

export async function openFixRequest(
  ctx: Ctx, actor: Actor, order: OrderRow, app: ApplicationRow, built: FixRequestItems, author: { staffId: string } | { basis: string },
): Promise<{ infoRequestId: string; status: ApplicationRow['status'] }> {
  const from = app.status;
  if (from !== 'paid' && from !== 'filing' && from !== 'submitted' && from !== 'in_process') return refuse('illegal_transition', { status: from });
  if (!order.paidAt) refuse('order_not_paid');
  const [req] = await ctx.tx.insert(infoRequests).values({
    applicationId: app.id, fromStatus: from, items: built.items.map((i) => ({ type: i.type, key: i.key, replacedAt: null })),
    templateKey: built.templateKey, message: built.message || null,
    createdBy: 'staffId' in author ? author.staffId : null, createdBasis: 'basis' in author ? author.basis.slice(0, 200) : null, createdAt: ctx.now,
  }).returning();
  const t = await applyTransition(ctx, actor, order, app, 'requestInfo', { infoRequestId: req!.id });
  // Our filing promise waits for the customer. Nothing to pause once the request was filed.
  if ((from === 'paid' || from === 'filing') && !order.promisePausedAt && order.promiseDeadlineAt && order.hardDeadlineAt) {
    const p = pausePromise({ promiseDeadlineAt: order.promiseDeadlineAt, hardDeadlineAt: order.hardDeadlineAt, now: ctx.now });
    await ctx.tx.update(orders).set({ promisePausedAt: ctx.now, promiseRemainingMs: p.remainingMs, filingDeadlineAt: p.filingDeadlineAt }).where(eq(orders.id, order.id));
    order.promisePausedAt = ctx.now;
  }
  await logActivity(ctx, actor, {
    action: 'info.requested', orderId: order.id, applicationId: app.id, fields: built.items.map((i) => (i.type === 'document' ? `document.${i.key}` : i.key)),
    meta: { infoRequestId: req!.id, templateKey: built.templateKey, from, ...('basis' in author ? { basis: author.basis.slice(0, 200) } : {}) },
  });
  await enqueue(ctx, 'info.requested', order.id, { orderId: order.id, publicNo: order.publicNo, applicationId: app.id, infoRequestId: req!.id, labels: built.labels });
  return { infoRequestId: req!.id, status: t.to };
}
