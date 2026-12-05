/**
 * Country Live/Draft switch, retention purge, outbox.
 */
import { and, asc, eq, inArray, isNull, lte, sql } from 'drizzle-orm';
import { canGoLive } from '@evisa/countries';
import type { Actor } from '@evisa/core';
import type { Db } from '../client';
import { guarded, refuse } from '../errors';
import { activityLog, applications, checkResults, checkRuns, countryState, decisionReasons, decisions, documents, emailLog, filings, formReports, govFeePayments, infoRequests, orders, outbox, rateLimits, refunds, staff } from '../schema';
import { cleanSystemText, inTx, logActivity, needUuid, requireStaff, requireSystem, type Ctx } from './internal';

export type CountryStateValue = 'draft' | 'live';

/** What the purge leaves in a text column that may not be empty. */
const REMOVED = '[deleted]';

/**
 * The Live/Draft state of every country that has a row. A country with no row is `draft`.
 * Readable by anyone on the server (the traveler site needs it); `actor` is accepted for symmetry.
 */
export async function getCountryStates(db: Db, _actor?: Actor, _input: Record<string, never> = {}): Promise<Record<string, CountryStateValue>> {
  const rows = await guarded(() => db.orm.select().from(countryState));
  return Object.fromEntries(rows.map((r) => [r.countryCode, r.state]));
}

/** True when new orders may be started for this country. */
export async function isCountryLive(db: Db, countryCode: string): Promise<boolean> {
  const [r] = await guarded(() => db.orm.select().from(countryState).where(eq(countryState.countryCode, String(countryCode ?? '').toUpperCase())));
  return r?.state === 'live';
}

/**
 * Switch a country between draft and live. Admin only. Live is refused unless `canGoLive(config)` passes
 * (the field list was verified by a watched real filing). Draft stops new orders; orders in flight continue.
 * Returns the number of paid orders still open, for the confirmation text.
 * Refusals: admin_required, country_not_offered, cannot_go_live ({ reason }), invalid_input.
 */
export function setCountryState(db: Db, actor: Actor, input: { countryCode?: string; code?: string; state: CountryStateValue }): Promise<{ countryCode: string; state: CountryStateValue; openOrders: number }> {
  return inTx(db, async (ctx) => {
    const admin = await requireStaff(ctx, actor, 'admin');
    const code = (input.countryCode ?? input.code ?? '').toUpperCase();
    if (input.state !== 'draft' && input.state !== 'live') refuse('invalid_input', { field: 'state' });
    const config = ctx.deps.countries(code);
    if (!config) return refuse('country_not_offered', { countryCode: code });
    if (input.state === 'live') {
      const ok = canGoLive(config);
      if (!ok.ok) refuse(config.availability === 'offered' ? 'cannot_go_live' : 'country_not_offered', { reason: ok.reason });
    }
    await ctx.tx.insert(countryState).values({ countryCode: code, state: input.state, updatedBy: admin.id, updatedAt: ctx.now })
      .onConflictDoUpdate({ target: countryState.countryCode, set: { state: input.state, updatedBy: admin.id, updatedAt: ctx.now } });
    await logActivity(ctx, actor, { action: 'country.state_set', fields: ['state'], meta: { countryCode: code, state: input.state } });
    return { countryCode: code, state: input.state, openOrders: await openOrdersIn(ctx, code) };
  });
}

/** Paid orders of a country with at least one traveler not yet decided (paid, needs_fixes, filing, submitted, in_process). */
async function openOrdersIn(ctx: Ctx, code: string): Promise<number> {
  const [n] = (await ctx.tx.execute(sql`SELECT count(DISTINCT o.id)::int AS n FROM orders o JOIN applications a ON a.order_id = o.id
    WHERE o.country_code = ${code} AND o.paid_at IS NOT NULL AND a.status IN ('paid', 'needs_fixes', 'filing', 'submitted', 'in_process')`)).rows as Array<{ n: number }>;
  return n?.n ?? 0;
}

/**
 * The open-order count `setCountryState` returns, read before the switch (for the Live/Draft confirmation).
 * Same rule: paid orders of the country with a traveler not yet decided. Reads nothing personal, writes nothing.
 * Staff. Refusals: staff_required, mfa_required, invalid_input (`countryCode`).
 */
export function countOpenOrders(db: Db, actor: Actor, input: { countryCode: string }): Promise<{ countryCode: string; openOrders: number }> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const code = String(input.countryCode ?? '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) refuse('invalid_input', { field: 'countryCode' });
    return { countryCode: code, openOrders: await openOrdersIn(ctx, code) };
  });
}

export const STAFF_ADMIN_EVENTS = ['invited', 'role_changed', 'disabled', 'enabled', 'mfa_reset'] as const;
export type StaffAdminEvent = (typeof STAFF_ADMIN_EVENTS)[number];

/**
 * Record a staff administration event done in the back office's own sign-in layer (invite, role change,
 * disable or enable, second-factor reset) in `activity_log` as `staff.<event>`, with `meta { staffId }` (plus
 * `fromRole`/`toRole` for `role_changed`). No email or name is stored. It changes nothing itself: change the
 * row with `updateStaff` (which logs `staff.updated`) and call this for the event the screen or CLI performed.
 * An admin, or the system actor (the CLI). Refusals: admin_required, system_required, not_found (staff), invalid_input.
 */
export function recordStaffAdminEvent(db: Db, actor: Actor, input: { event: StaffAdminEvent; staffId: string; fromRole?: 'agent' | 'admin'; toRole?: 'agent' | 'admin' }): Promise<{ activityId: string; action: string }> {
  return inTx(db, async (ctx) => {
    if (actor.kind === 'staff') await requireStaff(ctx, actor, 'admin');
    else requireSystem(actor);
    if (!(STAFF_ADMIN_EVENTS as readonly string[]).includes(input.event)) refuse('invalid_input', { field: 'event' });
    const [row] = await ctx.tx.select({ id: staff.id }).from(staff).where(eq(staff.id, needUuid(input.staffId, 'staffId')));
    if (!row) return refuse('not_found', { what: 'staff' });
    const isRole = (r: unknown) => r === 'agent' || r === 'admin';
    const meta: Record<string, unknown> = { staffId: row.id };
    if (input.event === 'role_changed') {
      if (!isRole(input.fromRole) || !isRole(input.toRole)) refuse('invalid_input', { field: isRole(input.fromRole) ? 'toRole' : 'fromRole' });
      meta.fromRole = input.fromRole;
      meta.toRole = input.toRole;
    } else if (input.fromRole !== undefined || input.toRole !== undefined) refuse('invalid_input', { field: 'toRole' });
    const action = `staff.${input.event}`;
    const [r] = await ctx.tx.insert(activityLog).values({ at: ctx.now, actorKind: actor.kind, actorId: actor.id, action, fields: input.event === 'role_changed' ? ['role'] : [], meta }).returning({ id: activityLog.id });
    return { activityId: r!.id, action };
  });
}

export interface AuthPurgeResult {
  siteSessions: number; siteVerifications: number; staffSessions: number; staffVerifications: number;
  /** Rows of `bo_auth."rateLimit"` (the back office's password lockout) untouched for 24 hours. */
  staffRateLimits: number;
  /** Rows of the shared `rate_limits` table whose window has ended. */
  rateLimits: number;
}

/** A table of the apps' sign-in schemas, when it exists in this database. */
async function authTable(ctx: Ctx, name: string): Promise<boolean> {
  const [r] = (await ctx.tx.execute(sql`SELECT to_regclass(${name}) IS NOT NULL AS ok`)).rows as Array<{ ok: boolean }>;
  return r?.ok === true;
}
const deleted = async (ctx: Ctx, q: ReturnType<typeof sql>): Promise<number> => (await ctx.tx.execute(q)).rowCount ?? 0;

async function purgeAuthIn(ctx: Ctx, now: Date): Promise<AuthPurgeResult> {
  const out: AuthPurgeResult = { siteSessions: 0, siteVerifications: 0, staffSessions: 0, staffVerifications: 0, staffRateLimits: 0, rateLimits: 0 };
  if (await authTable(ctx, 'site_auth.session')) out.siteSessions = await deleted(ctx, sql`DELETE FROM site_auth."session" WHERE "expiresAt" < ${now}`);
  if (await authTable(ctx, 'site_auth.verification')) out.siteVerifications = await deleted(ctx, sql`DELETE FROM site_auth."verification" WHERE "expiresAt" < ${now}`);
  if (await authTable(ctx, 'bo_auth.session')) out.staffSessions = await deleted(ctx, sql`DELETE FROM bo_auth."session" WHERE "expiresAt" < ${now}`);
  if (await authTable(ctx, 'bo_auth.verification')) out.staffVerifications = await deleted(ctx, sql`DELETE FROM bo_auth."verification" WHERE "expiresAt" < ${now}`);
  // "lastRequest" is milliseconds since the epoch; the lockout window is 15 minutes, so a day-old row counts nothing.
  if (await authTable(ctx, 'bo_auth."rateLimit"')) out.staffRateLimits = await deleted(ctx, sql`DELETE FROM bo_auth."rateLimit" WHERE "lastRequest" < ${now.getTime() - 86_400_000}`);
  out.rateLimits = (await ctx.tx.delete(rateLimits).where(lte(rateLimits.expiresAt, now)).returning({ k: rateLimits.keyHash })).length;
  return out;
}

/**
 * Delete expired sign-in rows of both apps: `site_auth` and `bo_auth` sessions and verification values
 * (one-time codes, reset and invite links) whose `expiresAt` has passed, back office lockout counters untouched
 * for 24 hours, and ended windows of the shared `rate_limits` table. A schema or table that does not exist is
 * skipped. Logged as `auth.purged` with the counts only. Run it with the daily purge, or pass
 * `includeAuth: true` to `purgeExpired`. System actor, or an admin. Refusals: system_required, admin_required.
 */
export function purgeExpiredAuth(db: Db, actor: Actor, input: { now?: Date } = {}): Promise<AuthPurgeResult> {
  return inTx(db, async (ctx) => {
    if (actor.kind === 'staff') await requireStaff(ctx, actor, 'admin');
    else requireSystem(actor);
    const out = await purgeAuthIn(ctx, input.now ?? ctx.now);
    await logActivity(ctx, actor, { action: 'auth.purged', meta: { ...out } });
    return out;
  });
}

/**
 * Retention job (run nightly). For every order past `purge_after`: deletes its files from the file store,
 * nulls the encrypted answers and the wrapped data key (so backups of the answers are unreadable too),
 * clears the search name, blind index and info-request messages, and stamps `purged_at`.
 * Kept as the non-personal skeleton: order number, country, product, dates, money rows, payer email,
 * consent records, statuses, decisions (reference, date, outcome), document rows without a file, and both logs.
 * Orders with an application still with the government (`submitted`) wait for the decision.
 * `includeAuth: true` also runs `purgeExpiredAuth` in the same transaction and returns its counts as `auth`.
 * System actor, or an admin. Refusals: system_required.
 */
export function purgeExpired(db: Db, actor: Actor, input: { now?: Date; limit?: number; includeAuth?: boolean } = {}): Promise<{ purgedOrderIds: string[]; filesDeleted: number; auth?: AuthPurgeResult }> {
  return inTx(db, async (ctx) => {
    if (actor.kind === 'staff') await requireStaff(ctx, actor, 'admin');
    else requireSystem(actor);
    const now = input.now ?? ctx.now;
    const due = await ctx.tx.select().from(orders).where(and(isNull(orders.purgedAt), lte(orders.purgeAfter, now),
      sql`NOT EXISTS (SELECT 1 FROM applications a WHERE a.order_id = ${orders.id} AND a.status IN ('submitted', 'in_process'))`))
      .orderBy(asc(orders.purgeAfter)).limit(input.limit ?? 200).for('update', { skipLocked: true });
    let filesDeleted = 0;
    for (const o of due) {
      const docs = await ctx.tx.select().from(documents).where(and(eq(documents.orderId, o.id), isNull(documents.deletedAt)));
      // Files first: if the transaction then fails, rows still say "present" and the next run tries again.
      for (const d of docs) if (d.storageKey) { await ctx.deps.fileStore.delete(d.storageKey); filesDeleted++; }
      await ctx.tx.update(documents).set({ storageKey: null, deletedAt: now }).where(and(eq(documents.orderId, o.id), isNull(documents.deletedAt)));
      const apps = await ctx.tx.update(applications).set({ answersEnc: null, surname: null, givenNames: null, passportHmac: null, updatedAt: now }).where(eq(applications.orderId, o.id)).returning({ id: applications.id });
      if (apps.length) {
        const ids = apps.map((a) => a.id);
        await ctx.tx.update(infoRequests).set({ message: null }).where(inArray(infoRequests.applicationId, ids));
        // Staff free text that may name the traveler goes too (the amounts, codes and who-did-what stay).
        const runs = await ctx.tx.select({ id: checkRuns.id }).from(checkRuns).where(inArray(checkRuns.applicationId, ids));
        if (runs.length) await ctx.tx.update(checkResults).set({ overrideReason: REMOVED }).where(and(inArray(checkResults.runId, runs.map((r) => r.id)), sql`${checkResults.overrideReason} IS NOT NULL`));
        const decs = await ctx.tx.select({ id: decisions.id }).from(decisions).where(inArray(decisions.applicationId, ids));
        if (decs.length) await ctx.tx.update(decisionReasons).set({ reason: null }).where(and(inArray(decisionReasons.decisionId, decs.map((d) => d.id)), sql`${decisionReasons.reason} IS NOT NULL`));
      }
      await ctx.tx.update(refunds).set({ note: null }).where(eq(refunds.orderId, o.id));
      const fs = await ctx.tx.select({ id: filings.id }).from(filings).where(eq(filings.orderId, o.id));
      if (fs.length) {
        await ctx.tx.update(govFeePayments).set({ note: null }).where(inArray(govFeePayments.filingId, fs.map((f) => f.id)));
        await ctx.tx.update(formReports).set({ description: REMOVED, resolutionNote: null, portalPage: null }).where(inArray(formReports.filingId, fs.map((f) => f.id)));
      }
      await ctx.tx.update(orders).set({ tripAnswersEnc: null, wrappedDek: null, purgedAt: now }).where(eq(orders.id, o.id));
      await logActivity(ctx, actor, { action: 'order.purged', orderId: o.id, meta: { documents: docs.length, applications: apps.length, paid: o.paidAt !== null } });
    }
    if (!input.includeAuth) return { purgedOrderIds: due.map((o) => o.id), filesDeleted };
    const auth = await purgeAuthIn(ctx, now);
    await logActivity(ctx, actor, { action: 'auth.purged', meta: { ...auth } });
    return { purgedOrderIds: due.map((o) => o.id), filesDeleted, auth };
  });
}

export interface OutboxEvent { id: string; topic: string; orderId: string | null; payload: Record<string, unknown>; createdAt: Date; attempts: number }

/**
 * Take up to `limit` unprocessed outbox events (oldest first) and count an attempt on each.
 * Topics: `order.paid` (payment_received email), `info.requested` (action_needed; payload has `labels`, never
 * the agent's message), `filing.submitted` (filed), `decision.recorded` (decision_ready; outcome and ids only),
 * `application.status_changed`. Payloads hold ids and codes only. System actor.
 */
export function claimOutbox(db: Db, actor: Actor, input: { limit?: number; topics?: string[] } = {}): Promise<OutboxEvent[]> {
  return inTx(db, async (ctx) => {
    requireSystem(actor);
    const rows = await ctx.tx.select().from(outbox).where(and(isNull(outbox.processedAt), input.topics?.length ? inArray(outbox.topic, input.topics) : undefined))
      .orderBy(asc(outbox.seq)).limit(input.limit ?? 20).for('update', { skipLocked: true });
    if (rows.length) await ctx.tx.update(outbox).set({ attempts: sql`${outbox.attempts} + 1` }).where(inArray(outbox.id, rows.map((r) => r.id)));
    return rows.map((r) => ({ id: r.id, topic: r.topic, orderId: r.orderId, payload: r.payload, createdAt: r.createdAt, attempts: r.attempts + 1 }));
  });
}

/** Mark an outbox event done, or record why it failed (it stays pending and is claimed again). System actor. */
export function completeOutbox(db: Db, actor: Actor, input: { id: string; error?: string }): Promise<void> {
  return inTx(db, async (ctx) => {
    requireSystem(actor);
    // The error text comes from a mail or queue library: it is cut short and blanked where it looks like passport data.
    await ctx.tx.update(outbox).set(input.error ? { lastError: cleanSystemText(ctx, String(input.error), 500) } : { processedAt: ctx.now, lastError: null }).where(eq(outbox.id, needUuid(input.id, 'id')));
  });
}

/** Record that an email was sent (or failed). Kind is one of the four emails. System actor. */
export function logEmail(db: Db, actor: Actor, input: { orderId?: string; kind: 'payment_received' | 'action_needed' | 'filed' | 'decision_ready'; toEmail: string; outboxId?: string; status: 'sent' | 'failed'; providerMessageId?: string }): Promise<{ emailLogId: string }> {
  return inTx(db, async (ctx) => {
    requireSystem(actor);
    if (!['payment_received', 'action_needed', 'filed', 'decision_ready'].includes(input.kind)) refuse('invalid_input', { field: 'kind' });
    if (input.status !== 'sent' && input.status !== 'failed') refuse('invalid_input', { field: 'status' });
    if (typeof input.toEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.toEmail) || input.toEmail.length > 254) refuse('invalid_input', { field: 'toEmail' });
    const [r] = await ctx.tx.insert(emailLog).values({ orderId: input.orderId ? needUuid(input.orderId, 'orderId') : null, kind: input.kind, toEmail: input.toEmail.toLowerCase(), outboxId: input.outboxId ? needUuid(input.outboxId, 'outboxId') : null, status: input.status, providerMessageId: cleanSystemText(ctx, input.providerMessageId, 200), sentAt: ctx.now }).returning();
    return { emailLogId: r!.id };
  });
}
