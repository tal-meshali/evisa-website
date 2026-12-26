/**
 * Read models and steps the traveler site asked for. Every call checks that the order belongs to the
 * signed-in user (`orders.user_id = actor.id`); anything else is `not_found`.
 */
import { and, desc, eq, inArray, isNull, ne, sql } from 'drizzle-orm';
import {
  checkApplyWindow, compileValidator, parseMrzTd3, WELL_KNOWN_KEYS, type Actor, type ApplicationStatus, type FxRate, type ValidationIssue,
} from '@evisa/core';
import type { Db } from '../client';
import { guarded, refuse } from '../errors';
import { activityLog, applications, consents, countryState, decisions, documents, filings, infoRequests, orderLines, orders, priceSnapshots } from '../schema';
import {
  configFor, dataKey, inTx, loadApplication, loadOrder, logActivity, orderApplications, readAnswers, readTripAnswers, requireOwner, sealAnswers, today,
  type Ctx, type OrderRow,
} from './internal';
import { activePrice, assertPayable, buildQuote, completeness, freezeIn, orderView, requireRequested, type OrderCompleteness, type OrderView, type PriceSnapshotView } from './orders';
import { runChecksIn } from './checks';
import { detailsConfirmationIn } from './details';
export type { OrderCompleteness };

/** `live` or `draft` for one country (no row = draft). Anyone on the server may read it. */
export async function getCountryState(db: Db, _actor: Actor | undefined, input: { code: string }): Promise<'live' | 'draft'> {
  const [r] = await guarded(() => db.orm.select().from(countryState).where(eq(countryState.countryCode, String(input.code ?? '').toUpperCase())));
  return r?.state === 'live' ? 'live' : 'draft';
}

/**
 * What is still missing before the order can be paid: per step and per traveler, the required keys not yet
 * answered, the rule failures, the required documents not uploaded, and the declarations not accepted.
 * Uses the same validator as the browser. Owner only. Refusals: traveler_required, not_found, order_purged.
 */
export function getOrderCompleteness(db: Db, actor: Actor, input: { orderId: string }): Promise<OrderCompleteness> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    requireOwner(actor, order);
    return completeness(ctx, order);
  });
}

export interface MyOrderDetail extends OrderView {
  /** Name as typed, for the trips list (null after deletion). */
  travelers: Array<{ applicationId: string; position: number; surname: string | null; givenNames: string | null; status: ApplicationStatus; filingId: string | null }>;
  filings: Array<{ filingId: string; position: number; governmentReference: string | null; filedAt: Date | null; applicationIds: string[] }>;
  decisions: Array<{ decisionId: string; applicationId: string; outcome: 'approved' | 'rejected'; decisionDate: string; fileAvailable: boolean }>;
  /** The lines that were paid (empty before payment): one per traveler per fee type. */
  paidLines: PriceSnapshotView['lines'];
  filingDeadlineAt: Date | null;
}

/**
 * One order for its owner with everything My trips shows: the `OrderView` plus filings (government reference
 * once filed, filed at), decisions (id, outcome, date) and the paid lines. Never includes the agent-side data
 * (checks, assignment, activity). Does not re-pin the config (use `resumeOrder` to continue a draft).
 * Refusals: traveler_required, not_found.
 */
export function getMyOrder(db: Db, actor: Actor, input: { orderId: string } | { publicNo: string }): Promise<MyOrderDetail> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, input as { orderId?: string; publicNo?: string }, false);
    requireOwner(actor, order);
    const view = await orderView(ctx, order);
    const apps = await orderApplications(ctx, order.id);
    const fs = await ctx.tx.select().from(filings).where(eq(filings.orderId, order.id)).orderBy(filings.position);
    const decs = apps.length
      ? await ctx.tx.select({ d: decisions, deleted: documents.deletedAt }).from(decisions).innerJoin(documents, eq(documents.id, decisions.documentId)).where(inArray(decisions.applicationId, apps.map((a) => a.id)))
      : [];
    return {
      ...view,
      travelers: apps.map((a) => ({ applicationId: a.id, position: a.position, surname: a.surname, givenNames: a.givenNames, status: a.status, filingId: a.filingId })),
      // The reference is shown to the traveler only once the filing was submitted.
      filings: fs.map((f) => ({ filingId: f.id, position: f.position, governmentReference: f.submittedAt ? f.govReference : null, filedAt: f.submittedAt, applicationIds: apps.filter((a) => a.filingId === f.id).map((a) => a.id) })),
      decisions: decs.map(({ d, deleted }) => ({ decisionId: d.id, applicationId: d.applicationId, outcome: d.outcome, decisionDate: d.decisionDate, fileAvailable: deleted === null })),
      paidLines: order.paidAt ? (view.price?.lines ?? []) : [],
      filingDeadlineAt: order.filingDeadlineAt,
    };
  });
}

export interface MyInfoRequest {
  infoRequestId: string; orderId: string; publicNo: string; countryCode: string; applicationId: string; position: number;
  /** The agent's message. Shown after sign-in only; it is never emailed. */
  message: string | null;
  createdAt: Date;
  items: Array<{ type: 'field' | 'document'; key: string; label: string; replaced: boolean }>;
  /** True when every item was replaced and `resolveInfo` will be accepted. */
  canResolve: boolean;
}

/**
 * Open info requests ("things to fix") across the traveler's orders, or for one order. Owner only.
 * Refusals: traveler_required.
 */
export function listMyInfoRequests(db: Db, actor: Actor, input: { orderId?: string } = {}): Promise<MyInfoRequest[]> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'traveler') refuse('traveler_required');
    const rows = await ctx.tx.select({ r: infoRequests, a: applications, o: orders }).from(infoRequests)
      .innerJoin(applications, eq(applications.id, infoRequests.applicationId)).innerJoin(orders, eq(orders.id, applications.orderId))
      .where(and(eq(orders.userId, actor.id), isNull(infoRequests.resolvedAt), input.orderId ? eq(orders.id, input.orderId) : undefined))
      .orderBy(desc(infoRequests.createdAt));
    return rows.map(({ r, a, o }) => {
      const config = ctx.deps.countries(o.countryCode);
      const label = (i: { type: string; key: string }) => (config?.availability !== 'offered' ? i.key
        : i.type === 'field' ? (config.fields.find((f) => f.key === i.key)?.label.en ?? i.key) : (config.documents.find((d) => d.kind === i.key)?.label.en ?? i.key));
      return {
        infoRequestId: r.id, orderId: o.id, publicNo: o.publicNo, countryCode: o.countryCode, applicationId: a.id, position: a.position, message: r.message, createdAt: r.createdAt,
        items: r.items.map((i) => ({ type: i.type, key: i.key, label: label(i), replaced: !!i.replacedAt })), canResolve: r.items.every((i) => !!i.replacedAt),
      };
    });
  });
}

/**
 * Store the two MRZ lines read from the traveler's passport page (by whatever reader the app uses; reading
 * the image is not part of this package) and report what they say. The lines go into the encrypted answers
 * under the reserved key `passport.mrz`, where the checks compare them with the typed fields.
 * `outcome: 'unreadable'` (wrong shape or a failed check digit) stores nothing.
 * The parsed fields are returned so the form can be pre-filled; they are passport-grade data.
 * Refusals: traveler_required, not_found, not_editable, order_purged, version_conflict.
 */
export function recordPassportScan(db: Db, actor: Actor, input: { applicationId: string; mrz: string | string[]; expectedVersion: number; documentId?: string }): Promise<
  { outcome: 'unreadable'; reason: string } |
  { outcome: 'read'; version: number; fields: { surname: string; givenNames: string; passportNumber: string; nationality: string; dateOfBirth: string; sex: 'M' | 'F' | 'X'; expiryDate: string } }
> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (app.status !== 'draft' && app.status !== 'needs_fixes') refuse('not_editable', { status: app.status });
    // After payment the scan can be replaced only while an agent is waiting for the traveler.
    if (order.paidAt && app.status !== 'needs_fixes') refuse('not_editable', { status: app.status, reason: 'paid' });
    if (app.answersVersion !== input.expectedVersion) refuse('version_conflict', { currentVersion: app.answersVersion });
    const parsed = parseMrzTd3(input.mrz, { currentYear: ctx.now.getUTCFullYear() });
    if (!parsed.ok) return { outcome: 'unreadable' as const, reason: parsed.reason };
    if (!parsed.mrz.valid) return { outcome: 'unreadable' as const, reason: 'check_digit_failed' };
    const key = await dataKey(ctx, order);
    const answers = { ...(await readAnswers(ctx, order, app, key)), [WELL_KNOWN_KEYS.passportMrz]: (Array.isArray(input.mrz) ? input.mrz.join('\n') : input.mrz).toUpperCase() };
    const version = app.answersVersion + 1;
    const sealed = sealAnswers(key, app.id, answers);
    await ctx.tx.update(applications).set({ answersEnc: sealed, answersVersion: version, updatedAt: ctx.now }).where(eq(applications.id, app.id));
    app.answersEnc = sealed;
    app.answersVersion = version;
    await logActivity(ctx, actor, { action: 'passport.scan_recorded', orderId: order.id, applicationId: app.id, fields: [WELL_KNOWN_KEYS.passportMrz], meta: { version, documentId: input.documentId ?? null } });
    // The checks compare the scan with the typed fields: a paid order gets a fresh run for the new answers.
    if (order.paidAt) await runChecksIn(ctx, actor, order, app, 'traveler_edit');
    const m = parsed.mrz;
    return { outcome: 'read' as const, version, fields: { surname: m.surname, givenNames: m.givenNames, passportNumber: m.passportNumber, nationality: m.nationality, dateOfBirth: m.dateOfBirth!, sex: m.sex, expiryDate: m.expiryDate! } };
  });
}

/**
 * Record that the data collection notice was shown on the Travelers step: an activity-log entry with the
 * hash of the exact notice text (64 hex characters). Idempotent per order and hash.
 * Refusals: traveler_required, not_found, invalid_input.
 */
export function recordCollectionNoticeShown(db: Db, actor: Actor, input: { orderId: string; contentHash: string }): Promise<{ recorded: boolean }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (!/^[0-9a-f]{64}$/.test(input.contentHash ?? '')) refuse('invalid_input', { field: 'contentHash' });
    const [seen] = await ctx.tx.select({ id: activityLog.id }).from(activityLog)
      .where(and(eq(activityLog.orderId, order.id), eq(activityLog.action, 'notice.collection_shown'), sql`${activityLog.meta}->>'contentHash' = ${input.contentHash}`)).limit(1);
    if (seen) return { recorded: false };
    await logActivity(ctx, actor, { action: 'notice.collection_shown', orderId: order.id, meta: { contentHash: input.contentHash } });
    return { recorded: true };
  });
}

/**
 * The step before the gateway: check the order can be paid and freeze its price.
 *  - `order_incomplete` ({ completeness }) when a required answer, document or the trip dates are missing;
 *  - `consents_missing` ({ missing }) when a declaration of the pinned config was not accepted;
 *  - `price_changed` ({ totalMinor, governmentFeeMinor, serviceFeeMinor }) when the total priced now with
 *    `fx` differs from `expectedTotalMinor`, the total the traveler saw on the review page (stale total:
 *    a rate, a date of birth, the product or the traveler list changed since). Nothing is frozen then;
 *    show the new total and ask again.
 * On success the price is frozen (as `freezePriceSnapshot`) and returned with what `createCharge` needs.
 * With `requireDetailsConfirmed: true` (the traveler site passes it) the traveler must also have confirmed the
 * details at the order's current details revision (`confirmDetails`), else `details_not_confirmed` ({ revision }).
 * Owner only. Other refusals: not_found, order_paid, order_purged, country_not_live, fx_rate_missing,
 * fx_rate_invalid, nationality_not_served.
 */
export function startPayment(db: Db, actor: Actor, input: { orderId: string; fx: FxRate[]; expectedTotalMinor: number; requireDetailsConfirmed?: boolean }): Promise<{ orderPublicNo: string; payerEmail: string; price: PriceSnapshotView }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (order.paidAt) refuse('order_paid');
    await assertPayable(ctx, order);
    if (input.requireDetailsConfirmed) {
      const confirmation = await detailsConfirmationIn(ctx, order);
      if (!confirmation.confirmed) refuse('details_not_confirmed', { revision: confirmation.revision });
    }
    const quote = await buildQuote(ctx, order, await orderApplications(ctx, order.id), input.fx ?? []);
    if (!Number.isInteger(input.expectedTotalMinor) || quote.totals.totalMinor !== input.expectedTotalMinor)
      refuse('price_changed', { totalMinor: quote.totals.totalMinor, governmentFeeMinor: quote.totals.governmentFeeMinor, serviceFeeMinor: quote.totals.serviceFeeMinor });
    const price = await freezeIn(ctx, actor, order, quote, 'payment.started');
    return { orderPublicNo: order.publicNo, payerEmail: order.email, price };
  });
}

/**
 * The traveler changed the site's language: emails about their orders follow. One order when `orderId` is given
 * (at payment), else all of theirs. Refusals: traveler_required, invalid_input, not_found.
 */
export function setTravelerLocale(db: Db, actor: Actor, input: { locale: 'en' | 'he'; orderId?: string }): Promise<{ changed: number }> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'traveler') refuse('traveler_required');
    if (input.locale !== 'en' && input.locale !== 'he') refuse('invalid_input', { field: 'locale' });
    if (input.orderId) requireOwner(actor, await loadOrder(ctx, { orderId: input.orderId }));
    const rows = await ctx.tx.update(orders).set({ locale: input.locale })
      .where(and(eq(orders.userId, actor.id), ne(orders.locale, input.locale), input.orderId ? eq(orders.id, input.orderId) : undefined)).returning({ id: orders.id });
    return { changed: rows.length };
  });
}
