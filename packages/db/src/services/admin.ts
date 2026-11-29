/**
 * Country Live/Draft switch, retention purge, outbox.
 */
import { and, asc, eq, inArray, isNull, lte, sql } from 'drizzle-orm';
import { canGoLive } from '@evisa/countries';
import type { Actor } from '@evisa/core';
import type { Db } from '../client';
import { guarded, refuse } from '../errors';
import { applications, checkResults, checkRuns, countryState, documents, emailLog, filings, formReports, govFeePayments, infoRequests, orders, outbox, refunds } from '../schema';
import { cleanSystemText, inTx, logActivity, needUuid, requireStaff, requireSystem } from './internal';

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
    const [n] = (await ctx.tx.execute(sql`SELECT count(DISTINCT o.id)::int AS n FROM orders o JOIN applications a ON a.order_id = o.id
      WHERE o.country_code = ${code} AND o.paid_at IS NOT NULL AND a.status IN ('draft', 'needs_info', 'ready_to_submit', 'submitted')`)).rows as Array<{ n: number }>;
    return { countryCode: code, state: input.state, openOrders: n?.n ?? 0 };
  });
}

/**
 * Retention job (run nightly). For every order past `purge_after`: deletes its files from the file store,
 * nulls the encrypted answers and the wrapped data key (so backups of the answers are unreadable too),
 * clears the search name, blind index and info-request messages, and stamps `purged_at`.
 * Kept as the non-personal skeleton: order number, country, product, dates, money rows, payer email,
 * consent records, statuses, decisions (reference, date, outcome), document rows without a file, and both logs.
 * Orders with an application still with the government (`submitted`) wait for the decision.
 * System actor, or an admin. Refusals: system_required.
 */
export function purgeExpired(db: Db, actor: Actor, input: { now?: Date; limit?: number } = {}): Promise<{ purgedOrderIds: string[]; filesDeleted: number }> {
  return inTx(db, async (ctx) => {
    if (actor.kind === 'staff') await requireStaff(ctx, actor, 'admin');
    else requireSystem(actor);
    const now = input.now ?? ctx.now;
    const due = await ctx.tx.select().from(orders).where(and(isNull(orders.purgedAt), lte(orders.purgeAfter, now),
      sql`NOT EXISTS (SELECT 1 FROM applications a WHERE a.order_id = ${orders.id} AND a.status = 'submitted')`))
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
    return { purgedOrderIds: due.map((o) => o.id), filesDeleted };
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
