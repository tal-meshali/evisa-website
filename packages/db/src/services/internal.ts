/**
 * Shared plumbing for the service layer. Not exported from the package index.
 */
import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import type { OfferedCountry } from '@evisa/countries';
import {
  addDays, findSensitiveInText, isEmpty, POLICY, WELL_KNOWN_KEYS, zonedDate,
  type Actor, type Answers, type ApplicationStatus,
} from '@evisa/core';
import { decryptJson, encryptJson } from '@evisa/core/server';
import type { Db, DbDeps, Tx } from '../client';
import { refuse } from '../errors';
import { accessLog, activityLog, applications, checkResults, checkRuns, orders, outbox, staff, type AccessPurpose } from '../schema';

export interface Ctx {
  tx: Tx;
  deps: DbDeps;
  now: Date;
}

export type OrderRow = typeof orders.$inferSelect;
export type ApplicationRow = typeof applications.$inferSelect;

export function inTx<T>(db: Db, fn: (ctx: Ctx) => Promise<T>): Promise<T> {
  return db.orm.transaction((tx) => fn({ tx, deps: db.deps, now: db.deps.now() }));
}

export const today = (ctx: Ctx): string => zonedDate(ctx.now, POLICY.workWeek.timeZone);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: unknown): s is string => typeof s === 'string' && UUID.test(s);
export const needUuid = (s: unknown, what: string): string => (isUuid(s) ? s : refuse('invalid_input', { field: what }));

// ---- actors ----

/** Staff with a role and a second factor in this session, whose staff row is active. */
export async function requireStaff(ctx: Ctx, actor: Actor, role?: 'admin'): Promise<{ id: string; role: 'agent' | 'admin'; displayName: string }> {
  if (actor.kind !== 'staff' || !actor.role || !isUuid(actor.id)) refuse('staff_required');
  if (!(actor.mfaVerifiedAt instanceof Date)) refuse('mfa_required');
  const [row] = await ctx.tx.select().from(staff).where(eq(staff.id, actor.id));
  if (!row) return refuse('staff_required');
  if (!row.active) refuse('staff_inactive');
  // The database row, not the session, decides the role.
  if (role === 'admin' && row.role !== 'admin') refuse('admin_required');
  return { id: row.id, role: row.role, displayName: row.displayName };
}

export function requireSystem(actor: Actor): void {
  if (actor.kind !== 'system') refuse('system_required');
}

/** A traveler may only touch their own order. Anything else looks like "not found". */
export function requireOwner(actor: Actor, order: OrderRow): void {
  if (actor.kind !== 'traveler') refuse('traveler_required');
  if (!order.userId || order.userId !== actor.id) refuse('not_found');
}

// ---- loading ----

export async function loadOrder(ctx: Ctx, where: { orderId?: string; publicNo?: string }, lock = true): Promise<OrderRow> {
  const cond = where.orderId ? eq(orders.id, needUuid(where.orderId, 'orderId')) : eq(orders.publicNo, String(where.publicNo ?? ''));
  const q = ctx.tx.select().from(orders).where(cond);
  const [row] = lock ? await q.for('update') : await q;
  return row ?? refuse('not_found', { what: 'order' });
}

/** Locks the order first, then the application (one lock order everywhere, so no deadlocks). */
export async function loadApplication(ctx: Ctx, applicationId: string): Promise<{ app: ApplicationRow; order: OrderRow }> {
  const [peek] = await ctx.tx.select({ orderId: applications.orderId }).from(applications).where(eq(applications.id, needUuid(applicationId, 'applicationId')));
  if (!peek) return refuse('not_found', { what: 'application' });
  const order = await loadOrder(ctx, { orderId: peek.orderId });
  const [app] = await ctx.tx.select().from(applications).where(eq(applications.id, applicationId)).for('update');
  return app ? { app, order } : refuse('not_found', { what: 'application' });
}

export const orderApplications = (ctx: Ctx, orderId: string): Promise<ApplicationRow[]> =>
  ctx.tx.select().from(applications).where(eq(applications.orderId, orderId)).orderBy(applications.position);

export function configFor(ctx: Ctx, countryCode: string): OfferedCountry {
  const c = ctx.deps.countries(countryCode);
  if (!c || c.availability !== 'offered') return refuse('country_not_offered', { countryCode });
  return c;
}

// ---- encrypted answers ----

export async function dataKey(ctx: Ctx, order: OrderRow): Promise<Uint8Array> {
  if (!order.wrappedDek || order.purgedAt) return refuse('order_purged');
  return ctx.deps.keyWrapper.unwrap(order.wrappedDek, order.id);
}

export async function readAnswers(ctx: Ctx, order: OrderRow, app: ApplicationRow, key?: Uint8Array): Promise<Answers> {
  if (!app.answersEnc) return {};
  return decryptJson<Answers>(key ?? (await dataKey(ctx, order)), app.answersEnc, `answers:${app.id}`);
}

export async function readTripAnswers(ctx: Ctx, order: OrderRow, key?: Uint8Array): Promise<Answers> {
  if (!order.tripAnswersEnc) return {};
  return decryptJson<Answers>(key ?? (await dataKey(ctx, order)), order.tripAnswersEnc, `trip:${order.id}`);
}

export const sealAnswers = (key: Uint8Array, applicationId: string, answers: Answers): Buffer => encryptJson(key, answers, `answers:${applicationId}`);
export const sealTripAnswers = (key: Uint8Array, orderId: string, answers: Answers): Buffer => encryptJson(key, answers, `trip:${orderId}`);

export const strOrNull = (v: unknown): string | null => (typeof v === 'string' && !isEmpty(v) ? v : null);

/** Passport numbers and dates of birth of every traveler in the order (for the free-text refusal). */
export async function knownSensitive(ctx: Ctx, order: OrderRow): Promise<{ passportNumbers: string[]; datesOfBirth: string[] }> {
  const out = { passportNumbers: [] as string[], datesOfBirth: [] as string[] };
  if (!order.wrappedDek) return out;
  const key = await dataKey(ctx, order);
  for (const app of await orderApplications(ctx, order.id)) {
    const a = await readAnswers(ctx, order, app, key);
    const p = strOrNull(a[WELL_KNOWN_KEYS.passportNumber]);
    const d = strOrNull(a[WELL_KNOWN_KEYS.dateOfBirth]);
    if (p) out.passportNumbers.push(p);
    if (d) out.datesOfBirth.push(d);
  }
  return out;
}

/** Refuse free text that holds a passport number or a date of birth. The refusal names kinds and positions only. */
export function refuseSensitiveText(ctx: Ctx, text: string | null | undefined, known: { passportNumbers: string[]; datesOfBirth: string[] }, field: string): void {
  if (!text) return;
  const found = findSensitiveInText(text, known, { referenceYear: ctx.now.getUTCFullYear() });
  if (found.length) refuse('sensitive_data_in_text', { field, matches: found });
}

// ---- logs and outbox ----

export interface LogEntry {
  action: string;
  orderId?: string | null;
  applicationId?: string | null;
  filingId?: string | null;
  fromStatus?: ApplicationStatus | null;
  toStatus?: ApplicationStatus | null;
  /** Field names only. */
  fields?: string[];
  /** Non-personal facts only: ids, counts, codes. */
  meta?: Record<string, unknown>;
}

export async function logActivity(ctx: Ctx, actor: Actor, e: LogEntry): Promise<void> {
  await ctx.tx.insert(activityLog).values({
    at: ctx.now, actorKind: actor.kind, actorId: actor.id, action: e.action,
    orderId: e.orderId ?? null, applicationId: e.applicationId ?? null, filingId: e.filingId ?? null,
    fromStatus: e.fromStatus ?? null, toStatus: e.toStatus ?? null, fields: e.fields ?? [], meta: e.meta ?? {},
  });
}

export async function logAccess(ctx: Ctx, actor: Actor, purpose: AccessPurpose, ref: { orderId?: string | null; applicationId?: string | null; documentId?: string | null }): Promise<void> {
  await ctx.tx.insert(accessLog).values({
    at: ctx.now, actorKind: actor.kind, actorId: actor.id, purpose,
    orderId: ref.orderId ?? null, applicationId: ref.applicationId ?? null, documentId: ref.documentId ?? null,
  });
}

export type OutboxTopic = 'order.paid' | 'info.requested' | 'filing.submitted' | 'decision.recorded' | 'application.status_changed';

export async function enqueue(ctx: Ctx, topic: OutboxTopic, orderId: string, payload: Record<string, unknown>): Promise<void> {
  await ctx.tx.insert(outbox).values({ topic, orderId, payload, createdAt: ctx.now });
}

// ---- checks ----

export async function latestRun(ctx: Ctx, applicationId: string) {
  const [run] = await ctx.tx.select().from(checkRuns).where(eq(checkRuns.applicationId, applicationId)).orderBy(desc(checkRuns.createdAt), desc(checkRuns.id)).limit(1);
  if (!run) return null;
  const results = await ctx.tx.select().from(checkResults).where(eq(checkResults.runId, run.id));
  return { run, results, failuresWithoutOverride: results.filter((r) => r.result === 'fail' && !r.overrideAt).length };
}

// ---- retention ----

/** When the order's personal data is due for deletion (decision 5 defaults in POLICY.retention). */
export function purgeAfter(input: { paidAt: Date | null; createdAt: Date; tripEnd: string | null; rejectedAt: Date[] }): Date {
  const day = 86_400_000;
  if (!input.paidAt) return new Date(input.createdAt.getTime() + POLICY.retention.unpaidDraftDays * day);
  const times = input.rejectedAt.map((d) => d.getTime() + POLICY.retention.afterRefusalDays * day);
  if (input.tripEnd) times.push(Date.parse(`${addDays(input.tripEnd, POLICY.retention.afterTripEndDays + 1)}T00:00:00Z`));
  else times.push(input.paidAt.getTime() + (POLICY.retention.afterTripEndDays + 365) * day);
  return new Date(Math.max(...times));
}

export function tripEnd(order: OrderRow, config: OfferedCountry | undefined): string | null {
  if (order.exitDate) return order.exitDate;
  if (!order.arrivalDate) return null;
  const stay = config?.products.find((p) => p.code === order.productCode)?.stayDays ?? 90;
  return addDays(order.arrivalDate, stay);
}

export { and, eq, isNull, sql };
