/**
 * Read models and steps the traveler site asked for. Every call checks that the order belongs to the
 * signed-in user (`orders.user_id = actor.id`); anything else is `not_found`.
 */
import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import {
  checkApplyWindow, compileValidator, parseMrzTd3, WELL_KNOWN_KEYS, type Actor, type ApplicationStatus, type FxRate, type ValidationIssue,
} from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { activityLog, applications, consents, countryState, decisions, documents, filings, infoRequests, orderLines, orders, priceSnapshots } from '../schema';
import {
  configFor, dataKey, inTx, loadApplication, loadOrder, logActivity, orderApplications, readAnswers, readTripAnswers, requireOwner, sealAnswers, today,
  type Ctx, type OrderRow,
} from './internal';
import { activePrice, buildQuote, dropPrice, orderView, type OrderView, type PriceSnapshotView } from './orders';

/** `live` or `draft` for one country (no row = draft). Anyone on the server may read it. */
export async function getCountryState(db: Db, _actor: Actor | undefined, input: { code: string }): Promise<'live' | 'draft'> {
  const [r] = await db.orm.select().from(countryState).where(eq(countryState.countryCode, (input.code ?? '').toUpperCase()));
  return r?.state === 'live' ? 'live' : 'draft';
}

export interface OrderCompleteness {
  complete: boolean;
  trip: { complete: boolean; missingKeys: string[]; issues: ValidationIssue[]; applyWindow: 'too_early' | 'open' | 'too_late' | null };
  travelers: Array<{ applicationId: string; position: number; complete: boolean; missingKeys: string[]; issues: ValidationIssue[]; missingDocuments: string[] }>;
  documents: { complete: boolean };
  consents: { complete: boolean; missing: Array<{ key: string; version: number }> };
}

async function completeness(ctx: Ctx, order: OrderRow): Promise<OrderCompleteness> {
  const config = configFor(ctx, order.countryCode);
  const validator = compileValidator(config.fields);
  const key = await dataKey(ctx, order);
  const tripAnswers = await readTripAnswers(ctx, order, key);
  const base = { today: today(ctx), arrivalDate: order.arrivalDate, exitDate: order.exitDate, tripAnswers };
  const split = (issues: ValidationIssue[]) => ({ missingKeys: issues.filter((i) => i.rule === 'required').map((i) => i.fieldKey), issues: issues.filter((i) => i.rule !== 'required') });
  const tripIssues = validator.validate({ ...base, answers: tripAnswers }, 'trip');
  const apps = await orderApplications(ctx, order.id);
  const docs = apps.length ? await ctx.tx.select().from(documents).where(and(inArray(documents.applicationId, apps.map((a) => a.id)), eq(documents.source, 'traveler'), isNull(documents.supersededAt), isNull(documents.deletedAt))) : [];
  const travelers = [];
  for (const a of apps) {
    const issues = validator.validate({ ...base, answers: await readAnswers(ctx, order, a, key) }, 'traveler');
    const missingDocuments = config.documents.filter((d) => d.required && !docs.some((x) => x.applicationId === a.id && x.kind === d.kind)).map((d) => d.kind);
    travelers.push({ applicationId: a.id, position: a.position, complete: issues.length === 0 && missingDocuments.length === 0, ...split(issues), missingDocuments });
  }
  const accepted = await ctx.tx.select().from(consents).where(eq(consents.orderId, order.id));
  const missing = config.declarations.filter((d) => !accepted.some((c) => c.declarationKey === d.key && c.version === d.version)).map((d) => ({ key: d.key, version: d.version }));
  const applyWindow = order.arrivalDate ? checkApplyWindow(config.timing, order.arrivalDate, today(ctx)).state : null;
  const trip = { complete: tripIssues.length === 0 && !!order.arrivalDate && applyWindow !== 'too_late', ...split(tripIssues), applyWindow };
  const documentsComplete = travelers.every((t) => t.missingDocuments.length === 0);
  return {
    complete: trip.complete && travelers.every((t) => t.complete) && missing.length === 0,
    trip, travelers, documents: { complete: documentsComplete }, consents: { complete: missing.length === 0, missing },
  };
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
    if (app.status !== 'draft' && app.status !== 'needs_info') refuse('not_editable', { status: app.status });
    if (app.answersVersion !== input.expectedVersion) refuse('version_conflict', { currentVersion: app.answersVersion });
    const parsed = parseMrzTd3(input.mrz, { currentYear: ctx.now.getUTCFullYear() });
    if (!parsed.ok) return { outcome: 'unreadable' as const, reason: parsed.reason };
    if (!parsed.mrz.valid) return { outcome: 'unreadable' as const, reason: 'check_digit_failed' };
    const key = await dataKey(ctx, order);
    const answers = { ...(await readAnswers(ctx, order, app, key)), [WELL_KNOWN_KEYS.passportMrz]: (Array.isArray(input.mrz) ? input.mrz.join('\n') : input.mrz).toUpperCase() };
    const version = app.answersVersion + 1;
    await ctx.tx.update(applications).set({ answersEnc: sealAnswers(key, app.id, answers), answersVersion: version, updatedAt: ctx.now }).where(eq(applications.id, app.id));
    await logActivity(ctx, actor, { action: 'passport.scan_recorded', orderId: order.id, applicationId: app.id, fields: [WELL_KNOWN_KEYS.passportMrz], meta: { version, documentId: input.documentId ?? null } });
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
 * Owner only. Other refusals: not_found, order_paid, order_purged, country_not_live, fx_rate_missing,
 * fx_rate_invalid, nationality_not_served.
 */
export function startPayment(db: Db, actor: Actor, input: { orderId: string; fx: FxRate[]; expectedTotalMinor: number }): Promise<{ orderPublicNo: string; payerEmail: string; price: PriceSnapshotView }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (order.paidAt) refuse('order_paid');
    const [state] = await ctx.tx.select().from(countryState).where(eq(countryState.countryCode, order.countryCode));
    if (state?.state !== 'live') refuse('country_not_live', { countryCode: order.countryCode });
    const c = await completeness(ctx, order);
    if (!c.trip.complete || !c.travelers.every((t) => t.complete)) refuse('order_incomplete', { completeness: { trip: c.trip, travelers: c.travelers } });
    if (!c.consents.complete) refuse('consents_missing', { missing: c.consents.missing });
    const quote = await buildQuote(ctx, order, await orderApplications(ctx, order.id), input.fx ?? []);
    if (!Number.isInteger(input.expectedTotalMinor) || quote.totals.totalMinor !== input.expectedTotalMinor)
      refuse('price_changed', { totalMinor: quote.totals.totalMinor, governmentFeeMinor: quote.totals.governmentFeeMinor, serviceFeeMinor: quote.totals.serviceFeeMinor });
    await dropPrice(ctx, order.id);
    const [snap] = await ctx.tx.insert(priceSnapshots).values({
      orderId: order.id, configVersion: order.configVersion, currency: 'ILS', governmentTotalMinor: quote.totals.governmentFeeMinor,
      serviceTotalMinor: quote.totals.serviceFeeMinor, totalMinor: quote.totals.totalMinor, fx: quote.fx, frozenAt: ctx.now,
    }).returning();
    await ctx.tx.insert(orderLines).values(quote.lines.map((l) => ({
      orderId: order.id, priceSnapshotId: snap!.id, applicationId: l.travelerRef, kind: l.kind, amountMinor: l.amountMinor, currency: 'ILS',
      originalAmountMinor: l.original.amountMinor, originalCurrency: l.original.currency, createdAt: ctx.now,
    })));
    await logActivity(ctx, actor, { action: 'payment.started', orderId: order.id, meta: { priceSnapshotId: snap!.id, totalMinor: quote.totals.totalMinor } });
    return { orderPublicNo: order.publicNo, payerEmail: order.email, price: (await activePrice(ctx, order.id))! };
  });
}
