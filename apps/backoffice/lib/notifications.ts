/**
 * What the notification bell shows: the open "needs attention" flags this staff member has not read. The same
 * shape comes from the layout (first paint) and from `GET /api/notifications` (every refresh after it).
 */
import 'server-only';
import { t } from '@/messages/en';
import { formatInstant } from './format';
import { detailHref, ORDER_NO } from './paths';
import { unreadAttention, type AttentionView, type StaffActor } from './services';

export interface NotificationView {
  id: string;
  title: string;
  text: string;
  /** What the automation wrote down, when it says more than `text`. */
  detail: string | null;
  /** Israel time, ready to show. */
  raised: string;
  order: { orderNo: string; href: string } | null;
}
export interface NotificationFeed {
  /** Newest first. */
  items: NotificationView[];
  /** All unread ones, also those not in `items`. */
  total: number;
}

export const NOTIFICATIONS_SHOWN = 50;

/** Kinds whose stored detail is a fixed sentence that says the same as `attention.todo.*`. */
const DETAIL_REPEATS: ReadonlySet<AttentionView['kind']> = new Set(['government_correction', 'mailbox_unreadable', 'no_news', 'resubmit_correction'] as const);

export function toNotification(f: AttentionView): NotificationView {
  const orderNo = f.orderNo && ORDER_NO.test(f.orderNo) ? f.orderNo : null;
  return {
    id: f.id,
    title: t(`attention.kind.${f.kind}`),
    text: t(`attention.todo.${f.kind}`),
    detail: f.detail && !DETAIL_REPEATS.has(f.kind) ? f.detail : null,
    raised: formatInstant(f.createdAt),
    // A flag on a whole filing names no traveler: `/orders/<no>` picks the first one that is not decided.
    order: orderNo ? { orderNo, href: f.applicationId ? detailHref(orderNo, f.applicationId) : `/orders/${orderNo}` } : null,
  };
}

export async function notificationFeed(actor: StaffActor): Promise<NotificationFeed> {
  const r = await unreadAttention(actor, NOTIFICATIONS_SHOWN);
  return { items: r.items.map(toNotification), total: r.total };
}
