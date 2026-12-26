/**
 * Loading an order for the signed-in traveler, and the guards of the apply flow (DESIGN 1.4, 2.7).
 * All access checks are the service layer's: someone else's order answers not_found, and the site shows
 * the same "cannot open" state for "not yours" and "does not exist".
 */
import 'server-only';
import { redirect } from 'next/navigation';
import type { Actor } from '@evisa/core';
import { getCountryVersion, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import { attempt, getMyOrder, getOrderCompleteness, listOrderDocuments, quoteOrder, resumeOrder, type DocumentView, type MyOrderDetail, type OrderCompleteness, type OrderView } from '@evisa/db';
import { countryStates, db, offeredCountry } from './data';
import { feeView, type FeeView } from './fees';
import { fxRates } from './fx';
import { requirement } from './requirements';
import { requireSession, type SiteSession } from './session';
import { getMessages } from '@/messages/server';
import { todayInIsrael, type Messages } from '@/messages';

export type ApplyStep = 'trip' | 'travelers' | 'documents' | 'review';
export const APPLY_STEPS: readonly ApplyStep[] = ['trip', 'travelers', 'documents', 'review'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string): boolean => UUID.test(value);

/** The config an order is read with: the pinned version once paid, the newest one for an unpaid draft. */
export function configForOrder(order: Pick<OrderView, 'countryCode' | 'configVersion' | 'paidAt'>): OfferedCountry | undefined {
  if (order.paidAt) {
    const pinned = getCountryVersion(order.countryCode, order.configVersion);
    if (pinned && pinned.availability === 'offered') return pinned;
  }
  return offeredCountry(order.countryCode);
}

export interface OrderContext {
  session: SiteSession;
  actor: Actor;
  order: OrderView;
  config: OfferedCountry;
  product: OfferedCountry['products'][number];
  dateKeys: { arrival: string; exit: string };
  completeness: OrderCompleteness;
  steps: Record<ApplyStep, boolean>;
  fees: FeeView | null;
  countryLive: boolean;
}

export async function loadOwnedOrder(actor: Actor, orderId: string): Promise<{ order: OrderView; config: OfferedCountry } | null> {
  if (!isUuid(orderId)) return null;
  const result = await attempt(() => resumeOrder(db(), actor, { orderId }));
  if (!result.ok) return null;
  const config = configForOrder(result.value);
  return config ? { order: result.value, config } : null;
}

export function stepsDone(completeness: OrderCompleteness): Record<ApplyStep, boolean> {
  return {
    trip: completeness.trip.complete,
    travelers: completeness.travelers.every((tr) => tr.missingKeys.length === 0 && tr.issues.length === 0),
    documents: completeness.documents.complete,
    review: false,
  };
}

export function firstIncompleteStep(steps: Record<ApplyStep, boolean>): ApplyStep {
  return APPLY_STEPS.find((s) => !steps[s]) ?? 'review';
}

export async function orderFees(actor: Actor, order: OrderView, config: OfferedCountry): Promise<FeeView | null> {
  const m = await getMessages();
  const quote = await attempt(() => quoteOrder(db(), actor, { orderId: order.orderId, fx: fxRates() }));
  if (!quote.ok) return null;
  return feeView(m, { lines: quote.value.lines, fx: quote.value.fx, adjective: m.loc(config.content.adjective), travelers: order.applications.length, placeholder: quote.value.servicePlaceholder, urgentTrack: quote.value.government.track === 'urgent' });
}

/**
 * Everything a step page needs, or null for the "cannot open" state. Redirects: no session -> sign-in;
 * paid -> confirmation; a step whose predecessors are incomplete -> the first incomplete step, except Review
 * when the dates or the passport cannot be served (Review then shows why).
 */
export async function applyContext(orderId: string, step: ApplyStep | 'any'): Promise<OrderContext | null> {
  const session = await requireSession(`/apply/${orderId}/${step === 'any' ? 'trip' : step}`);
  const loaded = await loadOwnedOrder(session.actor, orderId);
  if (!loaded) return null;
  const { order, config } = loaded;
  if (order.paidAt && step !== 'any') redirect(`/apply/${order.orderId}/confirmation`);
  const completeness = await getOrderCompleteness(db(), session.actor, { orderId: order.orderId });
  const steps = stepsDone(completeness);
  // Review S4: when the dates can no longer be served, Review explains it (no pay button, official link)
  // instead of the guard's generic "finish the earlier steps first".
  const window = order.arrivalDate ? requirement(config, { productCode: order.productCode, passport: order.nationality, arrival: order.arrivalDate, today: todayInIsrael() }) : null;
  const cannotServe = step === 'review' && (window?.kind === 'too_late' || window?.kind === 'not_served');
  if (step !== 'any' && !cannotServe) {
    const first = firstIncompleteStep(steps);
    if (APPLY_STEPS.indexOf(step) > APPLY_STEPS.indexOf(first)) redirect(`/apply/${order.orderId}/${first}?notice=finish-first`);
  }
  const [fees, states] = await Promise.all([orderFees(session.actor, order, config), countryStates()]);
  return {
    session,
    actor: session.actor,
    order,
    config,
    product: config.products.find((p) => p.code === order.productCode) ?? config.products[0]!,
    dateKeys: tripDateKeys(config),
    completeness,
    steps,
    fees,
    countryLive: states[config.code] === 'live',
  };
}

export async function orderDocuments(actor: Actor, orderId: string): Promise<DocumentView[] | null> {
  const result = await attempt(() => listOrderDocuments(db(), actor, { orderId }));
  return result.ok ? result.value.filter((d) => !d.superseded && !d.deleted && d.source === 'traveler') : null;
}

/** The receipt: the frozen lines that were charged, never a fresh quote. Null before payment. */
export function paidFees(m: Messages, order: OrderView, config: OfferedCountry): FeeView | null {
  if (!order.paidAt || !order.price) return null;
  return feeView(m, { lines: order.price.lines, fx: order.price.fx, adjective: m.loc(config.content.adjective), travelers: new Set(order.price.lines.map((l) => l.travelerRef)).size, placeholder: order.price.serviceRule.placeholder, urgentTrack: order.price.government.track === 'urgent' });
}

const ORDER_NO = /^DV-\d{5,12}$/;
export const isOrderNo = (value: string): boolean => ORDER_NO.test(value);

/** A paid or unpaid order by its public number, for My trips and the fix flow. Does not re-pin the config. */
export async function loadMyOrder(actor: Actor, input: { orderId: string } | { publicNo: string }): Promise<{ order: MyOrderDetail; config: OfferedCountry } | null> {
  if ('publicNo' in input ? !isOrderNo(input.publicNo) : !isUuid(input.orderId)) return null;
  const result = await attempt(() => getMyOrder(db(), actor, input));
  if (!result.ok) return null;
  const config = configForOrder(result.value);
  return config ? { order: result.value, config } : null;
}
