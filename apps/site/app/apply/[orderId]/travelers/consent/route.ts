/**
 * POST from the religion / health notice on the Travelers step (Tal's decision A). Records the traveler's
 * explicit consent for one traveler of this order, with the version and hash of the notice text built here on
 * the server. Without the ticked box nothing is recorded and the page says the box is needed. The form carries
 * no answer value.
 */
import { attempt, recordSpecialCategoryConsent } from '@evisa/db';
import { db } from '@/lib/data';
import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';
import { specialCategoryNotice } from '@/lib/legal';
import { asLocale } from '@/i18n/locale';
import { getMessages } from '@/messages/server';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const base = `/apply/${orderId}/travelers`;
  const owned = await ownedOrderForPost(request, orderId, base);
  if (owned instanceof Response) return owned;
  const form = await request.formData();
  const applicationId = String(form.get('applicationId') ?? '');
  // Only a traveler of this order, through this order's URL.
  if (!owned.order.applications.some((a) => a.applicationId === applicationId)) return seeOther(base);
  const back = `${base}?t=${applicationId}`;
  if (owned.order.paidAt) return seeOther(`/apply/${orderId}/confirmation`);
  if (form.get('agree') !== 'yes') return seeOther(`${back}&consent=required#sc-${applicationId}`);
  // The language the notice was shown in: the stored hash is of that text.
  const locale = asLocale(form.get('lang')) ?? (await getMessages()).locale;
  const notice = await specialCategoryNotice(owned.config, locale);
  if (!notice) return seeOther(back);
  const result = await attempt(() =>
    recordSpecialCategoryConsent(db(), owned.actor, { applicationId, noticeVersion: notice.version, noticeSha256: notice.contentHash, locale }),
  ).catch(() => null);
  if (!result?.ok) return seeOther(`${back}&consent=failed#sc-${applicationId}`);
  return seeOther(`${back}&consent=recorded#sc-${applicationId}`);
}
