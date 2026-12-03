'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { offeredCountries } from '@/lib/countries';
import { isUuid, parseQueueFilters, queueQueryString } from '@/lib/mapping';
import { buildQueueView, type QueueView } from '@/lib/queue-view';
import { classifySearch } from '@/lib/search';
import { assignToStaff, orderScope } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { genericRefusal } from '@/lib/refusals';
import { t } from '@/messages/en';
import type { FormState } from '@/components/forms';

export interface SearchState {
  /** Results of a search whose term must not reach the address bar. */
  view?: QueueView;
  at?: number;
}

/**
 * Queue search (DESIGN.md 4.4). The term arrives by POST and is never logged here. Only an order number or a
 * name is written to `?q=`. Any other term (anything with a digit: a passport number, a government
 * reference, or no match) answers with the rows and leaves the address bar alone. A reference match no
 * longer goes to the address bar either, because `proxy.ts` drops every `?q=` that is not URL-safe before
 * the page renders (review S6).
 */
export async function searchAction(_prev: SearchState, data: FormData): Promise<SearchState> {
  const { actor } = await requireStaff('/applications');
  const codes = offeredCountries().map((c) => c.code);
  const filters = parseQueueFilters(Object.fromEntries([...data.entries()].filter(([k]) => k.startsWith('f_')).map(([k, v]) => [k.slice(2), String(v)])), codes);
  const c = classifySearch(String(data.get('term') ?? ''));
  const withoutQ = { ...filters, q: undefined, page: 1 };
  if (c.kind === 'empty') redirect(`/applications${queueQueryString(withoutQ)}`);
  if (c.urlSafe) redirect(`/applications${queueQueryString({ ...withoutQ, q: c.term })}`);

  const view = await buildQueueView(actor, withoutQ, c.term, new Date());
  return { view, at: Date.now() };
}

/** "Assign to me": one atomic update, only if nobody holds the order (DESIGN 4.6). */
export async function assignToMeAction(_prev: FormState, data: FormData): Promise<FormState> {
  const { actor } = await requireStaff('/applications');
  const orderId = String(data.get('orderId') ?? '');
  const orderNo = String(data.get('orderNo') ?? '');
  if (!isUuid(orderId)) return { error: t('error.generic'), at: Date.now() };
  if (!(await orderScope({ orderId }))?.paid) return { error: t('error.notFound.title'), at: Date.now() };
  const r = await assignToStaff(actor, { orderId, toStaffId: actor.id, onlyIfUnassigned: true });
  revalidatePath('/applications');
  if (!r.ok) return { error: genericRefusal(r), at: Date.now() };
  return { ok: t('queue.assign.done', { orderNo }), at: Date.now() };
}
