/**
 * Traveler-side services: accounts, draft orders, answers, consents, quote and price freeze.
 */
import { randomUUID } from 'node:crypto';
import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import {
  checkApplyWindow, compileValidator, hardDeadline, isIsoDate, MAX_ORDER_TRAVELERS, POLICY, quoteOrder as coreQuote, QuoteError, resolveTrack, TRAVELER_EDITABLE, WELL_KNOWN_KEYS,
  type Actor, type Answers, type AnswerValue, type ApplicationStatus, type FxRate, type Quote, type ServiceComponent, type ValidationIssue,
} from '@evisa/core';
import { blindIndex, generateDataKey, sha256Hex } from '@evisa/core/server';
import { isUrgentTrack, tripDateKeys, type OfferedCountry } from '@evisa/countries';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, checkResults, checkRuns, consents, countryState, documents, infoRequests, orderLines, orders, priceSnapshots, staff, users } from '../schema';
import { markReadyIfChecksPass, runChecksIn } from './checks';
import { requireSpecialConsentForSave } from './sensitive';
import { activeServiceRule, orderUrgent, writeOrderUrgent } from './pricing';
import { applyTransition } from './transition';
import {
  configFor, configOrNone, dataKey, enqueue, inTx, loadApplication, loadOrder, logActivity, orderApplications, purgeAfter, readAnswers, readTripAnswers,
  refreshPurgeAfter, requireOwner, requireStaff, sealAnswers, sealTripAnswers, strOrNull, today, type ApplicationRow, type Ctx, type OrderRow,
} from './internal';

const normEmail = (e: string): string => {
  const v = (e ?? '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : refuse('invalid_input', { field: 'email' });
};

/**
 * Find or create the traveler account for an email (after the app verified the email code).
 * System actor only. Returns the id to use as `actor.id` for `{ kind: 'traveler' }`.
 */
export function ensureUser(db: Db, actor: Actor, input: { email: string }): Promise<{ userId: string; created: boolean }> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'system') refuse('system_required');
    const email = normEmail(input.email);
    const ins = await ctx.tx.insert(users).values({ email }).onConflictDoNothing().returning({ id: users.id });
    if (ins[0]) return { userId: ins[0].id, created: true };
    const [u] = await ctx.tx.select({ id: users.id }).from(users).where(eq(users.email, email));
    return { userId: u!.id, created: false };
  });
}

/**
 * Create a staff row (the admin's invite command). Admin, or the system actor for bootstrap and seed.
 * Pass `id` to reuse the auth library's user id, so `actor.id` from the staff session is `staff.id`.
 * Refusals: admin_required, invalid_input, conflict (email already used).
 */
export function createStaff(db: Db, actor: Actor, input: { email: string; displayName: string; role: 'agent' | 'admin'; id?: string }): Promise<{ staffId: string }> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'system') await requireStaff(ctx, actor, 'admin');
    if (input.role !== 'agent' && input.role !== 'admin') refuse('invalid_input', { field: 'role' });
    if (!input.displayName?.trim()) refuse('invalid_input', { field: 'displayName' });
    const ins = await ctx.tx.insert(staff).values({ id: input.id ?? randomUUID(), email: normEmail(input.email), displayName: input.displayName.trim(), role: input.role })
      .onConflictDoNothing().returning({ id: staff.id });
    if (!ins[0]) return refuse('conflict', { field: 'email' });
    await logActivity(ctx, actor, { action: 'staff.created', meta: { staffId: ins[0].id, role: input.role } });
    return { staffId: ins[0].id };
  });
}

/** Change a staff member's role or active flag. Admin only. Refusals: admin_required, not_found. */
export function updateStaff(db: Db, actor: Actor, input: { staffId: string; role?: 'agent' | 'admin'; active?: boolean; displayName?: string }): Promise<void> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor, 'admin');
    const patch: Partial<typeof staff.$inferInsert> = {};
    if (input.role) patch.role = input.role;
    if (input.active !== undefined) patch.active = input.active;
    if (input.displayName?.trim()) patch.displayName = input.displayName.trim();
    if (!Object.keys(patch).length) return;
    const r = await ctx.tx.update(staff).set(patch).where(eq(staff.id, input.staffId)).returning({ id: staff.id });
    if (!r[0]) refuse('not_found', { what: 'staff' });
    await logActivity(ctx, actor, { action: 'staff.updated', fields: Object.keys(patch), meta: { staffId: input.staffId } });
  });
}

// ---- views ----

export interface TravelerApplicationView {
  applicationId: string;
  position: number;
  isLead: boolean;
  status: ApplicationStatus;
  answersVersion: number;
  /** Decrypted answers. Server-side only; send to the browser only for the signed-in owner. */
  answers: Answers;
  /** Open info request, when the status is needs_fixes. */
  infoRequest: { id: string; message: string | null; items: Array<{ type: 'field' | 'document'; key: string; replaced: boolean }> } | null;
  hasDecision: boolean;
}
export interface OrderView {
  orderId: string;
  publicNo: string;
  email: string;
  countryCode: string;
  productCode: string;
  nationality: string;
  configVersion: number;
  arrivalDate: string | null;
  exitDate: string | null;
  paidAt: Date | null;
  purged: boolean;
  tripAnswers: Answers;
  tripAnswersVersion: number;
  applications: TravelerApplicationView[];
  /** Declarations of the pinned config version still to accept before payment. */
  missingConsents: Array<{ key: string; version: number }>;
  /** Active frozen price, if any. */
  price: PriceSnapshotView | null;
}
export interface PriceSnapshotView {
  priceSnapshotId: string;
  currency: 'ILS';
  governmentTotalMinor: number;
  serviceTotalMinor: number;
  totalMinor: number;
  fx: FxRate[];
  frozenAt: Date;
  /**
   * One line per traveler per fee type. `travelerRef` is the application id (what the payment event echoes).
   * `components`: a service fee line's explained sub-lines (base, each modifier), frozen with the price; empty
   * on government lines and on prices frozen before the pricing platform.
   */
  lines: Array<{
    orderLineId: string; travelerRef: string; kind: 'government_fee' | 'service_fee'; amountMinor: number; currency: 'ILS'; original: { amountMinor: number; currency: string }; components: ServiceComponent[];
    /** Government fee lines priced by a government child band: the band ("child under 12"). Absent otherwise. */
    ageBand?: { underAge: number };
  }>;
  /**
   * The service rule this price was frozen with (pricing platform). `urgent`: since 0009, filed on the
   * government's urgent track (same as `government.track === 'urgent'`).
   */
  serviceRule: { source: 'config' | 'admin'; ruleId: string | null; version: number | null; placeholder: boolean; urgent: boolean };
  /** Government track (0009): the product the price was quoted for; null on prices frozen before 0009. */
  government: { productCode: string | null; track: 'standard' | 'urgent' };
}

export async function activePrice(ctx: Ctx, orderId: string): Promise<PriceSnapshotView | null> {
  const [snap] = await ctx.tx.select().from(priceSnapshots).where(and(eq(priceSnapshots.orderId, orderId), isNull(priceSnapshots.supersededAt)));
  if (!snap) return null;
  const lines = await ctx.tx.select({ l: orderLines, position: applications.position }).from(orderLines)
    .innerJoin(applications, eq(applications.id, orderLines.applicationId)).where(eq(orderLines.priceSnapshotId, snap.id)).orderBy(applications.position, orderLines.kind);
  return {
    priceSnapshotId: snap.id, currency: 'ILS', governmentTotalMinor: snap.governmentTotalMinor, serviceTotalMinor: snap.serviceTotalMinor,
    totalMinor: snap.totalMinor, fx: snap.fx, frozenAt: snap.frozenAt,
    lines: lines.map(({ l }) => ({
      orderLineId: l.id, travelerRef: l.applicationId, kind: l.kind, amountMinor: l.amountMinor, currency: 'ILS', original: { amountMinor: l.originalAmountMinor, currency: l.originalCurrency }, components: l.components,
      ...(l.ageBandUnder !== null ? { ageBand: { underAge: l.ageBandUnder } } : {}),
    })),
    serviceRule: { source: snap.serviceRuleSource, ruleId: snap.serviceRuleId, version: snap.serviceRuleVersion, placeholder: snap.servicePlaceholder, urgent: snap.urgent },
    government: { productCode: snap.productCode, track: snap.productCode !== null && snap.urgent ? 'urgent' : 'standard' },
  };
}

export async function orderView(ctx: Ctx, order: OrderRow): Promise<OrderView> {
  const apps = await orderApplications(ctx, order.id);
  const purged = !!order.purgedAt || !order.wrappedDek;
  const key = purged ? null : await dataKey(ctx, order);
  const open = await ctx.tx.select().from(infoRequests).innerJoin(applications, eq(applications.id, infoRequests.applicationId))
    .where(and(eq(applications.orderId, order.id), isNull(infoRequests.resolvedAt)));
  const config = configOrNone(ctx, order);
  const accepted = await ctx.tx.select().from(consents).where(eq(consents.orderId, order.id));
  const missingConsents = config
    ? config.declarations.filter((d) => !accepted.some((c) => c.declarationKey === d.key && c.version === d.version)).map((d) => ({ key: d.key, version: d.version }))
    : [];
  const views: TravelerApplicationView[] = [];
  for (const a of apps) {
    const req = open.find((o) => o.info_requests.applicationId === a.id)?.info_requests;
    views.push({
      applicationId: a.id, position: a.position, isLead: a.position === 0, status: a.status, answersVersion: a.answersVersion,
      answers: key ? await readAnswers(ctx, order, a, key) : {},
      infoRequest: req ? { id: req.id, message: req.message, items: req.items.map((i) => ({ type: i.type, key: i.key, replaced: !!i.replacedAt })) } : null,
      hasDecision: a.decisionId !== null,
    });
  }
  return {
    orderId: order.id, publicNo: order.publicNo, email: order.email, countryCode: order.countryCode, productCode: order.productCode,
    nationality: order.nationality, configVersion: order.configVersion, arrivalDate: order.arrivalDate, exitDate: order.exitDate,
    paidAt: order.paidAt, purged, tripAnswers: key ? await readTripAnswers(ctx, order, key) : {}, tripAnswersVersion: order.tripAnswersVersion,
    applications: views, missingConsents, price: await activePrice(ctx, order.id),
  };
}

/** The config's trip-level arrival and exit date fields, when it has them (the real configs do). */
function dateKeys(config: OfferedCountry): { arrival: string; exit: string } | null {
  try {
    return tripDateKeys(config);
  } catch {
    return null;
  }
}

/** Copy `orders.arrival_date` / `exit_date` into the encrypted trip answers under the config's date keys. */
async function mirrorDatesToAnswers(ctx: Ctx, order: OrderRow, config: OfferedCountry): Promise<void> {
  const keys = dateKeys(config);
  if (!keys || !order.wrappedDek) return;
  const key = await dataKey(ctx, order);
  const answers = { ...(await readTripAnswers(ctx, order, key)) };
  if (order.arrivalDate) answers[keys.arrival] = order.arrivalDate; else delete answers[keys.arrival];
  if (order.exitDate) answers[keys.exit] = order.exitDate; else delete answers[keys.exit];
  const enc = sealTripAnswers(key, order.id, answers);
  await ctx.tx.update(orders).set({ tripAnswersEnc: enc, tripAnswersVersion: order.tripAnswersVersion + 1 }).where(eq(orders.id, order.id));
  order.tripAnswersEnc = enc;
  order.tripAnswersVersion += 1;
}

async function isLive(ctx: Ctx, code: string): Promise<boolean> {
  const [s] = await ctx.tx.select().from(countryState).where(eq(countryState.countryCode, code));
  return s?.state === 'live';
}

function checkTrip(input: { arrivalDate?: string | null; exitDate?: string | null }): void {
  if (input.arrivalDate != null && !isIsoDate(input.arrivalDate)) refuse('invalid_input', { field: 'arrivalDate' });
  if (input.exitDate != null && !isIsoDate(input.exitDate)) refuse('invalid_input', { field: 'exitDate' });
  if (input.arrivalDate && input.exitDate && input.exitDate < input.arrivalDate) refuse('invalid_input', { field: 'exitDate' });
}

/**
 * Create an unpaid draft order with `travelerCount` empty applications (position 0 is the lead).
 * Actor: the traveler (`actor.id` = users.id from `ensureUser`). Pins the current config version and
 * creates the order's data key.
 * Refusals: traveler_required, country_not_offered, country_not_live, unknown_product, nationality_not_served,
 * invalid_input, too_many_travelers.
 */
export function createDraftOrder(db: Db, actor: Actor, input: {
  countryCode: string; productCode: string; email: string; travelerCount: number;
  arrivalDate?: string | null; exitDate?: string | null; nationality?: string;
  /** The language the traveler uses the site in. Default 'en'. */
  locale?: 'en' | 'he';
}): Promise<OrderView> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'traveler') refuse('traveler_required');
    const [user] = await ctx.tx.select().from(users).where(eq(users.id, actor.id));
    if (!user) refuse('traveler_required');
    const config = configFor(ctx, input.countryCode);
    if (!(await isLive(ctx, config.code))) refuse('country_not_live', { countryCode: config.code });
    const product = config.products.find((p) => p.code === input.productCode) ?? refuse('unknown_product');
    const nationality = input.nationality ?? POLICY.nationalitiesServed[0];
    if (!product.nationalities.includes(nationality) || !(POLICY.nationalitiesServed as readonly string[]).includes(nationality)) refuse('nationality_not_served', { nationality });
    if (!Number.isInteger(input.travelerCount) || input.travelerCount < 1) refuse('invalid_input', { field: 'travelerCount' });
    if (input.travelerCount > MAX_ORDER_TRAVELERS) refuse('too_many_travelers', { max: MAX_ORDER_TRAVELERS });
    checkTrip(input);

    const orderId = randomUUID();
    const wrappedDek = Buffer.from(await ctx.deps.keyWrapper.wrap(generateDataKey(), orderId));
    const [order] = await ctx.tx.insert(orders).values({
      id: orderId, userId: actor.id, email: normEmail(input.email), countryCode: config.code, productCode: product.code, nationality,
      configVersion: config.version, locale: input.locale === 'he' ? 'he' : 'en', arrivalDate: input.arrivalDate ?? null, exitDate: input.exitDate ?? null, wrappedDek,
      createdAt: ctx.now, updatedAt: ctx.now, purgeAfter: purgeAfter({ paidAt: null, createdAt: ctx.now, tripEnd: null, rejectedAt: [] }),
    }).returning();
    await ctx.tx.insert(applications).values(Array.from({ length: input.travelerCount }, (_, position) => ({ orderId, position, createdAt: ctx.now, updatedAt: ctx.now })));
    // Naming an urgent-track product directly is choosing urgent (the government's urgent track).
    if (isUrgentTrack(product)) await writeOrderUrgent(ctx, orderId, true);
    await logActivity(ctx, actor, { action: 'order.created', orderId, meta: { countryCode: config.code, productCode: product.code, configVersion: config.version, travelers: input.travelerCount } });
    await mirrorDatesToAnswers(ctx, order!, config);
    return orderView(ctx, order!);
  });
}

/**
 * Load an order for its owner, with decrypted answers ("come back on any device").
 * An unpaid draft is re-pinned to the newest config version. After payment the version never changes.
 * Refusals: traveler_required, not_found.
 */
export function resumeOrder(db: Db, actor: Actor, input: { orderId: string } | { publicNo: string }): Promise<OrderView> {
  return inTx(db, async (ctx) => {
    let order = await loadOrder(ctx, input as { orderId?: string; publicNo?: string });
    requireOwner(actor, order);
    const config = ctx.deps.countries(order.countryCode);
    if (!order.paidAt && !order.purgedAt && config?.availability === 'offered' && config.version !== order.configVersion) {
      [order] = await ctx.tx.update(orders).set({ configVersion: config.version }).where(eq(orders.id, order.id)).returning() as [OrderRow];
      await logActivity(ctx, actor, { action: 'order.repinned', orderId: order.id, fields: ['configVersion'], meta: { configVersion: config.version } });
    }
    return orderView(ctx, order);
  });
}

export interface OrderSummary {
  orderId: string; publicNo: string; countryCode: string; productCode: string; arrivalDate: string | null; paidAt: Date | null; createdAt: Date;
  applications: Array<{ applicationId: string; position: number; status: ApplicationStatus; hasDecision: boolean }>;
}

/** The signed-in traveler's orders, newest first ("My trips"). No answers. Refusal: traveler_required. */
export function listMyOrders(db: Db, actor: Actor, _input: Record<string, never> = {}): Promise<OrderSummary[]> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'traveler') refuse('traveler_required');
    const rows = await ctx.tx.select().from(orders).where(eq(orders.userId, actor.id)).orderBy(desc(orders.createdAt));
    const out: OrderSummary[] = [];
    for (const o of rows) {
      const apps = await orderApplications(ctx, o.id);
      out.push({
        orderId: o.id, publicNo: o.publicNo, countryCode: o.countryCode, productCode: o.productCode, arrivalDate: o.arrivalDate, paidAt: o.paidAt, createdAt: o.createdAt,
        applications: apps.map((a) => ({ applicationId: a.id, position: a.position, status: a.status, hasDecision: a.decisionId !== null })),
      });
    }
    return out;
  });
}

function editableUnpaid(actor: Actor, order: OrderRow): void {
  requireOwner(actor, order);
  if (order.purgedAt) refuse('order_purged');
  if (order.paidAt) refuse('order_paid');
}

export async function dropPrice(ctx: Ctx, orderId: string): Promise<void> {
  await ctx.tx.update(priceSnapshots).set({ supersededAt: ctx.now }).where(and(eq(priceSnapshots.orderId, orderId), isNull(priceSnapshots.supersededAt)));
}

/**
 * Change trip dates or product on an unpaid draft. Any frozen price is dropped (quote again).
 * Refusals: not_found, order_paid, order_purged, unknown_product, invalid_input.
 */
export function updateTrip(db: Db, actor: Actor, input: { orderId: string; arrivalDate?: string | null; exitDate?: string | null; productCode?: string }): Promise<OrderView> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    editableUnpaid(actor, order);
    const next = {
      arrivalDate: input.arrivalDate === undefined ? order.arrivalDate : input.arrivalDate,
      exitDate: input.exitDate === undefined ? order.exitDate : input.exitDate,
      productCode: input.productCode ?? order.productCode,
    };
    checkTrip(next);
    const config = configFor(ctx, order);
    if (!config.products.some((p) => p.code === next.productCode)) refuse('unknown_product');
    // The traveler picks a standard product; the stored urgent choice keeps it on the government's urgent track
    // where that product has one (orders.product_code is always the product we file).
    const urgentChoice = await orderUrgent(ctx, order.id);
    const named = config.products.find((p) => p.code === next.productCode);
    const wantUrgent = isUrgentTrack(named) || urgentChoice;
    next.productCode = resolveTrack(config, next.productCode, wantUrgent).productCode;
    if (isUrgentTrack(named) && !urgentChoice) await writeOrderUrgent(ctx, order.id, true);
    const [updated] = await ctx.tx.update(orders).set(next).where(eq(orders.id, order.id)).returning();
    await mirrorDatesToAnswers(ctx, updated!, config);
    await dropPrice(ctx, order.id);
    await logActivity(ctx, actor, { action: 'order.trip_updated', orderId: order.id, fields: Object.keys(input).filter((k) => k !== 'orderId') });
    return orderView(ctx, updated!);
  });
}

/** Add an empty traveler to an unpaid draft. Refusals: not_found, order_paid, order_purged, too_many_travelers. */
export function addTraveler(db: Db, actor: Actor, input: { orderId: string }): Promise<{ applicationId: string; position: number }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    editableUnpaid(actor, order);
    const apps = await orderApplications(ctx, order.id);
    if (apps.length >= MAX_ORDER_TRAVELERS) refuse('too_many_travelers', { max: MAX_ORDER_TRAVELERS });
    const [a] = await ctx.tx.insert(applications).values({ orderId: order.id, position: apps.length, createdAt: ctx.now, updatedAt: ctx.now }).returning();
    await dropPrice(ctx, order.id);
    await logActivity(ctx, actor, { action: 'traveler.added', orderId: order.id, applicationId: a!.id });
    return { applicationId: a!.id, position: a!.position };
  });
}

/** Remove a traveler from an unpaid draft (their answers go with them). Refusals: not_found, order_paid, last_traveler. */
export async function removeTraveler(db: Db, actor: Actor, input: { applicationId: string }): Promise<void> {
  const fileKeys: string[] = [];
  await inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    editableUnpaid(actor, order);
    const apps = await orderApplications(ctx, order.id);
    if (apps.length <= 1) refuse('last_traveler');
    await dropPrice(ctx, order.id);
    await ctx.tx.delete(orderLines).where(eq(orderLines.applicationId, app.id));
    const runs = await ctx.tx.select({ id: checkRuns.id }).from(checkRuns).where(eq(checkRuns.applicationId, app.id));
    for (const r of runs) await ctx.tx.delete(checkResults).where(eq(checkResults.runId, r.id));
    await ctx.tx.delete(checkRuns).where(eq(checkRuns.applicationId, app.id));
    const docs = await ctx.tx.select().from(documents).where(eq(documents.applicationId, app.id));
    for (const d of docs) if (d.storageKey) fileKeys.push(d.storageKey);
    await ctx.tx.delete(documents).where(eq(documents.applicationId, app.id));
    await logActivity(ctx, actor, { action: 'traveler.removed', orderId: order.id, applicationId: app.id, meta: { position: app.position, documents: docs.length } });
    await ctx.tx.delete(applications).where(eq(applications.id, app.id));
    let position = 0;
    for (const a of apps) if (a.id !== app.id) await ctx.tx.update(applications).set({ position: position++ }).where(eq(applications.id, a.id));
  });
  // Files go only after the rows are gone for good; a failed delete leaves an orphan file, never a broken row.
  for (const key of fileKeys) await db.deps.fileStore.delete(key).catch(() => undefined);
}

export interface SaveResult {
  /** New version to send as `expectedVersion` next time. */
  version: number;
  /** Validation issues for the keys just saved (the values are stored anyway, so a draft can be half done). */
  issues: ValidationIssue[];
}

// Control characters are never part of an answer (tab and line breaks are allowed in long text).
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const isAnswerValue = (v: unknown): v is AnswerValue =>
  v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= 4000 && !CONTROL.test(v));

/** Answers that decide the price (child price, nationality). */
const PRICE_KEYS: readonly string[] = [WELL_KNOWN_KEYS.dateOfBirth, WELL_KNOWN_KEYS.nationality];

/**
 * After payment the traveler can change only what an agent asked for: the application must be `needs_fixes`
 * and every key must be an unreplaced or replaced item of an open info request of this order.
 */
async function requireRequested(ctx: Ctx, orderId: string, applicationId: string | null, keys: string[], type: 'field' | 'document'): Promise<void> {
  const open = await ctx.tx.select({ r: infoRequests }).from(infoRequests).innerJoin(applications, eq(applications.id, infoRequests.applicationId))
    .where(and(eq(applications.orderId, orderId), isNull(infoRequests.resolvedAt), applicationId ? eq(infoRequests.applicationId, applicationId) : undefined));
  const asked = new Set(open.flatMap(({ r }) => r.items.filter((i) => i.type === type).map((i) => i.key)));
  if (open.length === 0) refuse('not_editable', { reason: 'paid' });
  for (const k of keys) if (!asked.has(k)) refuse('not_editable', { reason: 'not_requested', key: k });
}
export { requireRequested };

/**
 * The answers or trip answers of a paid order changed: every request that was already in filing goes back to
 * paid (through the one status writer, which also clears the filing's ticks), so the checks decide again.
 */
async function reopenReady(ctx: Ctx, actor: Actor, order: OrderRow, apps: ApplicationRow[]): Promise<void> {
  for (const a of apps) if (a.status === 'filing') await applyTransition(ctx, actor, order, a, 'recheck', { answersChanged: true });
}

/** Mark matching items of the open info request as replaced. */
export async function markInfoItems(ctx: Ctx, applicationId: string, type: 'field' | 'document', keys: string[]): Promise<void> {
  const [open] = await ctx.tx.select().from(infoRequests).where(and(eq(infoRequests.applicationId, applicationId), isNull(infoRequests.resolvedAt))).for('update');
  if (!open) return;
  let changed = false;
  const items = open.items.map((i) => (i.type === type && keys.includes(i.key) && !i.replacedAt ? ((changed = true), { ...i, replacedAt: ctx.now.toISOString() }) : i));
  if (changed) await ctx.tx.update(infoRequests).set({ items }).where(eq(infoRequests.id, open.id));
}

/**
 * Save several traveler-level answers with an optimistic version check.
 * Actor: the traveler who owns the order, while the application is draft or needs_fixes.
 * Keys must be traveler-level field keys of the country config (or the reserved `passport.mrz`).
 * Re-encrypts the answers, refreshes the search columns and blind index, marks info-request items as
 * replaced, and (when the order is paid) re-runs the checks. The activity log gets field names only.
 * Refusals: not_found, traveler_required, order_purged, not_editable, version_conflict ({ currentVersion }),
 * unknown_field ({ key }), invalid_input, special_category_consent_missing ({ applicationId, keys, categories }: a religion or
 * health answer without this traveler's consent, see `recordSpecialCategoryConsent`).
 */
export function saveAnswers(db: Db, actor: Actor, input: { applicationId: string; answers: Record<string, AnswerValue>; expectedVersion: number }): Promise<SaveResult> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (!TRAVELER_EDITABLE.includes(app.status)) refuse('not_editable', { status: app.status });
    // After payment only the info-request path is open: needs_fixes, and only the fields that were asked for.
    if (order.paidAt && app.status !== 'needs_fixes') refuse('not_editable', { status: app.status, reason: 'paid' });
    if (app.answersVersion !== input.expectedVersion) refuse('version_conflict', { currentVersion: app.answersVersion });
    const config = configFor(ctx, order);
    const validator = compileValidator(config.fields);
    const keys = Object.keys(input.answers ?? {});
    if (keys.length === 0) refuse('invalid_input', { field: 'answers' });
    for (const k of keys) {
      if (k !== WELL_KNOWN_KEYS.passportMrz && validator.field(k)?.level !== 'traveler') refuse('unknown_field', { key: k });
      if (!isAnswerValue(input.answers[k])) refuse('invalid_input', { field: k });
    }
    if (order.paidAt) await requireRequested(ctx, order.id, app.id, keys.filter((k) => k !== WELL_KNOWN_KEYS.passportMrz), 'field');
    // Religion / health answers only after this traveler's explicit consent (services/sensitive.ts).
    await requireSpecialConsentForSave(ctx, config, app, input.answers);
    const key = await dataKey(ctx, order);
    const before = await readAnswers(ctx, order, app, key);
    const answers = { ...before };
    for (const k of keys) {
      const v = input.answers[k]!;
      if (v === null) delete answers[k];
      else answers[k] = typeof v === 'string' ? v.trim() : v;
    }
    const priceBasisChanged = PRICE_KEYS.some((k) => keys.includes(k) && (answers[k] ?? null) !== (before[k] ?? null));
    const passport = strOrNull(answers[WELL_KNOWN_KEYS.passportNumber]);
    const version = app.answersVersion + 1;
    const sealed = sealAnswers(key, app.id, answers);
    app.answersEnc = sealed; // the checks below read from this row object
    await ctx.tx.update(applications).set({
      answersEnc: sealed, answersVersion: version, updatedAt: ctx.now,
      surname: strOrNull(answers[WELL_KNOWN_KEYS.surname]), givenNames: strOrNull(answers[WELL_KNOWN_KEYS.givenNames]),
      passportHmac: passport ? blindIndex(ctx.deps.passportHmacKey, passport) : null,
    }).where(eq(applications.id, app.id));
    app.answersVersion = version;
    await logActivity(ctx, actor, { action: 'answers.saved', orderId: order.id, applicationId: app.id, fields: keys, meta: { version } });
    await markInfoItems(ctx, app.id, 'field', keys);
    if (priceBasisChanged) {
      // The frozen price was made for the old date of birth or nationality: unpaid, it is dropped (quote again);
      // paid, the money cannot follow the edit, so an admin is told.
      if (!order.paidAt) await dropPrice(ctx, order.id);
      else await enqueue(ctx, 'admin.alert', order.id, { kind: 'price_basis_changed', orderId: order.id, publicNo: order.publicNo, applicationId: app.id });
    }
    if (order.paidAt) await markReadyIfChecksPass(ctx, order, app.id, await runChecksIn(ctx, actor, order, app, 'traveler_edit'));
    const rc = { today: today(ctx), arrivalDate: order.arrivalDate, exitDate: order.exitDate, answers, tripAnswers: await readTripAnswers(ctx, order, key) };
    return { version, issues: keys.filter((k) => validator.has(k)).flatMap((k) => validator.validateField(k, answers[k], rc)) };
  });
}

/** Save one answer. Same rules and refusals as `saveAnswers`. */
export function saveAnswer(db: Db, actor: Actor, input: { applicationId: string; key: string; value: AnswerValue; expectedVersion: number }): Promise<SaveResult> {
  return saveAnswers(db, actor, { applicationId: input.applicationId, answers: { [input.key]: input.value }, expectedVersion: input.expectedVersion });
}

/**
 * Save trip-level answers (fields with `level: 'trip'`), versioned by `orders.trip_answers_version`.
 * Allowed while any application of the order is still draft or needs_fixes.
 * Refusals: as `saveAnswers`.
 */
export function saveTripAnswers(db: Db, actor: Actor, input: { orderId: string; answers: Record<string, AnswerValue>; expectedVersion: number }): Promise<SaveResult> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    const apps = await orderApplications(ctx, order.id);
    if (!apps.some((a) => TRAVELER_EDITABLE.includes(a.status))) refuse('not_editable');
    if (order.paidAt && !apps.some((a) => a.status === 'needs_fixes')) refuse('not_editable', { reason: 'paid' });
    if (order.tripAnswersVersion !== input.expectedVersion) refuse('version_conflict', { currentVersion: order.tripAnswersVersion });
    const validator = compileValidator(configFor(ctx, order).fields);
    const keys = Object.keys(input.answers ?? {});
    if (keys.length === 0) refuse('invalid_input', { field: 'answers' });
    for (const k of keys) {
      if (validator.field(k)?.level !== 'trip') refuse('unknown_field', { key: k });
      if (!isAnswerValue(input.answers[k])) refuse('invalid_input', { field: k });
    }
    // After payment: only trip fields an agent asked for, in an open info request of this order.
    if (order.paidAt) await requireRequested(ctx, order.id, null, keys, 'field');
    const key = await dataKey(ctx, order);
    const answers = { ...(await readTripAnswers(ctx, order, key)) };
    for (const k of keys) {
      const v = input.answers[k]!;
      if (v === null) delete answers[k];
      else answers[k] = typeof v === 'string' ? v.trim() : v;
    }
    const version = order.tripAnswersVersion + 1;
    const patch: Partial<typeof orders.$inferInsert> = { tripAnswersEnc: sealTripAnswers(key, order.id, answers), tripAnswersVersion: version };
    // The config's arrival and exit date fields also drive the deadline, the apply window and the price.
    const config = configFor(ctx, order);
    const dk = dateKeys(config);
    if (dk && (keys.includes(dk.arrival) || keys.includes(dk.exit))) {
      const arrival = strOrNull(answers[dk.arrival]), exit = strOrNull(answers[dk.exit]);
      patch.arrivalDate = arrival && isIsoDate(arrival) ? arrival : null;
      patch.exitDate = exit && isIsoDate(exit) && (!patch.arrivalDate || exit >= patch.arrivalDate) ? exit : null;
      if (order.paidAt) {
        if (!patch.arrivalDate) refuse('invalid_input', { field: dk.arrival });
        const hard = hardDeadline(config.timing, patch.arrivalDate!);
        patch.hardDeadlineAt = hard;
        patch.filingDeadlineAt = order.promisePausedAt || !order.promiseDeadlineAt || hard < order.promiseDeadlineAt ? hard : order.promiseDeadlineAt;
      }
    }
    // Trip answers (dates above all) can change the price: an unpaid order is always quoted again.
    if (!order.paidAt) await dropPrice(ctx, order.id);
    await ctx.tx.update(orders).set(patch).where(eq(orders.id, order.id));
    Object.assign(order, patch);
    await logActivity(ctx, actor, { action: 'trip_answers.saved', orderId: order.id, fields: keys, meta: { version } });
    if (order.paidAt) {
      // The trip answers belong to every traveler: whoever was already marked ready goes back to draft, and
      // everyone not yet with the government gets a fresh check run for the new trip answers.
      await reopenReady(ctx, actor, order, apps);
      for (const a of apps) if (a.status === 'paid' || a.status === 'needs_fixes') {
        await markInfoItems(ctx, a.id, 'field', keys);
        await markReadyIfChecksPass(ctx, order, a.id, await runChecksIn(ctx, actor, order, a, 'traveler_edit'));
      }
      // A moved trip moves the deletion date with it.
      if (patch.arrivalDate !== undefined) await refreshPurgeAfter(ctx, order);
    }
    const rc = { today: today(ctx), arrivalDate: order.arrivalDate, exitDate: order.exitDate, answers, tripAnswers: answers };
    return { version, issues: keys.flatMap((k) => validator.validateField(k, answers[k], rc)) };
  });
}

/**
 * Record the declarations the lead traveler accepted. Each must be a declaration of the order's country
 * config at exactly that version; the stored hash is of the config's text in the given locale.
 * Idempotent per (order, key, version). Refusals: not_found, traveler_required, unknown_declaration ({ key, version }).
 */
export function recordConsents(db: Db, actor: Actor, input: { orderId: string; consents: Array<{ key: string; version: number; locale?: 'en' | 'he' }> }): Promise<{ recorded: number; missing: Array<{ key: string; version: number }> }> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    const config = configFor(ctx, order);
    let recorded = 0;
    for (const c of input.consents ?? []) {
      const d = config.declarations.find((x) => x.key === c.key && x.version === c.version) ?? refuse('unknown_declaration', { key: c.key, version: c.version });
      const locale = c.locale === 'he' && d.text.he ? 'he' : 'en';
      const ins = await ctx.tx.insert(consents).values({
        orderId: order.id, userId: actor.id, countryCode: config.code, declarationKey: d.key, version: d.version,
        textSha256: sha256Hex(locale === 'he' ? d.text.he! : d.text.en), locale, acceptedAt: ctx.now,
      }).onConflictDoNothing().returning({ id: consents.id });
      recorded += ins.length;
    }
    await logActivity(ctx, actor, { action: 'consents.recorded', orderId: order.id, fields: (input.consents ?? []).map((c) => `${c.key}@${c.version}`), meta: { recorded } });
    const all = await ctx.tx.select().from(consents).where(eq(consents.orderId, order.id));
    return { recorded, missing: config.declarations.filter((d) => !all.some((c) => c.declarationKey === d.key && c.version === d.version)).map((d) => ({ key: d.key, version: d.version })) };
  });
}

export async function buildQuote(ctx: Ctx, order: OrderRow, apps: ApplicationRow[], fx: readonly FxRate[]): Promise<Quote> {
  const config = configFor(ctx, order);
  const key = order.wrappedDek ? await dataKey(ctx, order) : null;
  const travelers = [];
  for (const a of apps) {
    const ans = key ? await readAnswers(ctx, order, a, key) : {};
    const nat = strOrNull(ans[WELL_KNOWN_KEYS.nationality]);
    travelers.push({ ref: a.id, nationality: nat && /^[A-Z]{3}$/.test(nat) ? nat : order.nationality, dateOfBirth: strOrNull(ans[WELL_KNOWN_KEYS.dateOfBirth]) });
  }
  // The service fee is priced by the country's active rule (pricing platform), with the order's urgent choice.
  const serviceRule = await activeServiceRule(ctx, order.countryCode);
  // Urgent = the government's urgent track: the stored choice, or an order already on the urgent product.
  const urgent = (await orderUrgent(ctx, order.id)) || isUrgentTrack(config.products.find((p) => p.code === order.productCode));
  try {
    return coreQuote(config, { productCode: order.productCode, travelers, arrivalDate: order.arrivalDate, fx, serviceRule, urgent });
  } catch (e) {
    if (e instanceof QuoteError) return refuse(e.code === 'no_travelers' || e.code === 'duplicate_traveler' ? 'invalid_input' : e.code);
    throw e;
  }
}

/**
 * Price the order now, without storing anything. `fx` is the exchange-rate snapshot the caller obtained.
 * `travelerRef` on each line is the application id. Owner, staff or system.
 * Refusals: not_found, fx_rate_missing, fx_rate_invalid, nationality_not_served, unknown_product.
 */
export function quoteOrder(db: Db, actor: Actor, input: { orderId: string; fx: FxRate[] }): Promise<Quote> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else if (actor.kind === 'staff') await requireStaff(ctx, actor);
    return buildQuote(ctx, order, await orderApplications(ctx, order.id), input.fx ?? []);
  });
}

export interface OrderCompleteness {
  complete: boolean;
  trip: { complete: boolean; missingKeys: string[]; issues: ValidationIssue[]; applyWindow: 'too_early' | 'open' | 'too_late' | null };
  travelers: Array<{ applicationId: string; position: number; complete: boolean; missingKeys: string[]; issues: ValidationIssue[]; missingDocuments: string[] }>;
  documents: { complete: boolean };
  consents: { complete: boolean; missing: Array<{ key: string; version: number }> };
}

export async function completeness(ctx: Ctx, order: OrderRow): Promise<OrderCompleteness> {
  const config = configFor(ctx, order);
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
 * The pay gate: the country is Live, every required answer, document and the trip dates are there, and every
 * declaration of the config was accepted. Refusals: country_not_live, order_incomplete, consents_missing.
 */
export async function assertPayable(ctx: Ctx, order: OrderRow): Promise<void> {
  if (!(await isLive(ctx, order.countryCode))) refuse('country_not_live', { countryCode: order.countryCode });
  const c = await completeness(ctx, order);
  if (!c.trip.complete || !c.travelers.every((t) => t.complete)) refuse('order_incomplete', { completeness: { trip: c.trip, travelers: c.travelers } });
  if (!c.consents.complete) refuse('consents_missing', { missing: c.consents.missing });
}

/** Write the frozen price for a quote (replacing any earlier one) and pin the order to the config it was priced under. */
export async function freezeIn(ctx: Ctx, actor: Actor, order: OrderRow, quote: Quote, action: 'price.frozen' | 'payment.started'): Promise<PriceSnapshotView> {
  const config = configFor(ctx, order);
  if (order.configVersion !== config.version) {
    await ctx.tx.update(orders).set({ configVersion: config.version }).where(eq(orders.id, order.id));
    order.configVersion = config.version;
  }
  // orders.product_code is the product we file: the quote's (the urgent-track product when urgent).
  if (order.productCode !== quote.productCode) {
    await ctx.tx.update(orders).set({ productCode: quote.productCode }).where(eq(orders.id, order.id));
    order.productCode = quote.productCode;
  }
  await dropPrice(ctx, order.id);
  const [snap] = await ctx.tx.insert(priceSnapshots).values({
    orderId: order.id, configVersion: config.version, currency: 'ILS', governmentTotalMinor: quote.totals.governmentFeeMinor,
    serviceTotalMinor: quote.totals.serviceFeeMinor, totalMinor: quote.totals.totalMinor, fx: quote.fx, frozenAt: ctx.now,
    serviceRuleId: quote.serviceRule.ruleId, serviceRuleVersion: quote.serviceRule.version, serviceRuleSource: quote.serviceRule.source,
    servicePlaceholder: quote.servicePlaceholder, urgent: quote.government.track === 'urgent', productCode: quote.productCode,
  }).returning();
  for (const l of quote.lines) {
    // The sub-lines must explain the whole line (pricing platform); government lines carry none.
    const parts = l.kind === 'service_fee' ? (l.components ?? []) : [];
    if (parts.length && parts.reduce((n, c) => n + c.amountMinor, 0) !== l.amountMinor) throw new Error('service fee sub-lines do not add up');
  }
  await ctx.tx.insert(orderLines).values(quote.lines.map((l) => ({
    orderId: order.id, priceSnapshotId: snap!.id, applicationId: l.travelerRef, kind: l.kind, amountMinor: l.amountMinor, currency: 'ILS',
    originalAmountMinor: l.original.amountMinor, originalCurrency: l.original.currency, createdAt: ctx.now,
    components: l.kind === 'service_fee' ? (l.components ?? []) : [],
    ageBandUnder: l.kind === 'government_fee' && l.ageBand ? l.ageBand.underAge : null,
  })));
  await logActivity(ctx, actor, { action, orderId: order.id, meta: { priceSnapshotId: snap!.id, totalMinor: quote.totals.totalMinor, governmentFeeMinor: quote.totals.governmentFeeMinor, serviceFeeMinor: quote.totals.serviceFeeMinor, lines: quote.lines.length, serviceRuleVersion: quote.serviceRule.version, productCode: quote.productCode, urgent: quote.government.track === 'urgent', urgentSurcharge: quote.serviceRule.urgentApplied } });
  return (await activePrice(ctx, order.id))!;
}

/**
 * Freeze the price before sending the traveler to the gateway: writes `price_snapshots` (with the exchange
 * rates used) and one `order_lines` row per traveler per fee type. Replaces any earlier frozen price of the
 * unpaid order. Charge exactly these lines; `markPaidFromPaymentEvent` compares the event with them.
 * Runs the same pay gate as `startPayment` (country Live, order complete, declarations accepted), so a price
 * can never be frozen, and so an order never paid, without the consent records. Prefer `startPayment`, which
 * also detects a stale total. Owner or system.
 * Refusals: not_found, order_paid, order_purged, trip_dates_missing, country_not_live, order_incomplete,
 * consents_missing, plus those of `quoteOrder`.
 */
export function freezePriceSnapshot(db: Db, actor: Actor, input: { orderId: string; fx: FxRate[] }): Promise<PriceSnapshotView> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else if (actor.kind !== 'system') refuse('forbidden');
    if (order.purgedAt) refuse('order_purged');
    if (order.paidAt) refuse('order_paid');
    if (!order.arrivalDate) refuse('trip_dates_missing');
    await assertPayable(ctx, order);
    const quote = await buildQuote(ctx, order, await orderApplications(ctx, order.id), input.fx ?? []);
    return freezeIn(ctx, actor, order, quote, 'price.frozen');
  });
}
