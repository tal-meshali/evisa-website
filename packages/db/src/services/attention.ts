/**
 * "Needs attention" (plan, "Where a person is needed"; Tal 2026-12-05): the automation stopped and a person
 * must look. A portal page changed, a government email could not be matched or read, the government asked for
 * a correction, or there is no news after the government's stated processing time. One open flag of a kind per
 * request; resolving it is a staff action with a short note. Flags hold wording and ids, never a personal value.
 */
import { and, asc, count, desc, eq, inArray, isNull, notExists } from 'drizzle-orm';
import type { Actor } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, attentionFlags, attentionReads, filings, orders, ATTENTION_KINDS, type AttentionKind } from '../schema';
import { cleanSystemText, inTx, knownSensitive, logActivity, needUuid, refuseSensitiveText, requireStaff, requireStaffOrFiler, type Ctx } from './internal';

export { ATTENTION_KINDS, type AttentionKind };

export interface AttentionView {
  id: string;
  kind: AttentionKind;
  orderId: string | null;
  orderNo: string | null;
  applicationId: string | null;
  filingId: string | null;
  countryCode: string | null;
  detail: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  resolution: string | null;
}

export interface RaiseAttention {
  kind: AttentionKind;
  orderId?: string | null;
  applicationId?: string | null;
  filingId?: string | null;
  countryCode?: string | null;
  /** Wording without personal values (it is cleaned of anything shaped like passport data). */
  detail?: string | null;
  /** What raised it: `mailbox:<Message-ID>`, `run:<filing id>`, `checks:<run id>`. */
  basis?: string | null;
}

/**
 * Raise a flag inside the caller's transaction. A second flag of the same kind for the same request while one
 * is open, or for the same message, changes nothing. Returns true when a new flag was written.
 */
export async function raiseAttentionIn(ctx: Ctx, actor: Actor, input: RaiseAttention): Promise<boolean> {
  let { orderId = null, applicationId = null, filingId = null, countryCode = null } = input;
  if (filingId && !orderId) {
    const [f] = await ctx.tx.select({ orderId: filings.orderId }).from(filings).where(eq(filings.id, filingId));
    orderId = f?.orderId ?? null;
  }
  if (applicationId && !orderId) {
    const [a] = await ctx.tx.select({ orderId: applications.orderId }).from(applications).where(eq(applications.id, applicationId));
    orderId = a?.orderId ?? null;
  }
  if (orderId && !countryCode) {
    const [o] = await ctx.tx.select({ c: orders.countryCode }).from(orders).where(eq(orders.id, orderId));
    countryCode = o?.c ?? null;
  }
  const rows = await ctx.tx.insert(attentionFlags).values({
    kind: input.kind, orderId, applicationId, filingId, countryCode,
    detail: cleanSystemText(ctx, input.detail ?? null, 500), basis: input.basis ? input.basis.slice(0, 1000) : null,
    raisedBy: `${actor.kind}:${actor.id}`.slice(0, 200), createdAt: ctx.now,
  }).onConflictDoNothing().returning({ id: attentionFlags.id });
  if (rows.length === 0) return false;
  if (orderId) await logActivity(ctx, actor, { action: 'attention.raised', orderId, applicationId, filingId, meta: { attentionId: rows[0]!.id, kind: input.kind } });
  return true;
}

/** Close every open flag of these kinds on a request, because what they asked for has happened. */
export async function settleAttentionIn(ctx: Ctx, actor: Actor, where: { filingId?: string | null; applicationId?: string | null }, kinds: AttentionKind[], resolution: string): Promise<void> {
  const subject = where.filingId ? eq(attentionFlags.filingId, where.filingId) : where.applicationId ? eq(attentionFlags.applicationId, where.applicationId) : null;
  if (!subject) return;
  const open = await ctx.tx.select().from(attentionFlags).where(and(subject, inArray(attentionFlags.kind, kinds), isNull(attentionFlags.resolvedAt)));
  for (const f of open) {
    await ctx.tx.update(attentionFlags).set({ resolvedAt: ctx.now, resolution }).where(eq(attentionFlags.id, f.id));
    if (f.orderId) await logActivity(ctx, actor, { action: 'attention.resolved', orderId: f.orderId, applicationId: f.applicationId, filingId: f.filingId, meta: { attentionId: f.id, kind: f.kind, by: 'system' } });
  }
}

const toView = (f: typeof attentionFlags.$inferSelect, orderNo: string | null): AttentionView => ({
  id: f.id, kind: f.kind, orderId: f.orderId, orderNo, applicationId: f.applicationId, filingId: f.filingId, countryCode: f.countryCode,
  detail: f.detail, createdAt: f.createdAt, resolvedAt: f.resolvedAt, resolvedBy: f.resolvedBy, resolution: f.resolution,
});

/**
 * Raise a flag. The system (browser run, mailbox watcher, scheduled job) or staff.
 * Refusals: staff_required, mfa_required, invalid_input, not_found.
 */
export function raiseAttention(db: Db, actor: Actor, input: RaiseAttention): Promise<{ raised: boolean }> {
  return inTx(db, async (ctx) => {
    if (actor.kind !== 'system') await requireStaff(ctx, actor);
    if (!ATTENTION_KINDS.includes(input.kind)) refuse('invalid_input', { field: 'kind' });
    for (const k of ['orderId', 'applicationId', 'filingId'] as const) if (input[k]) needUuid(input[k], k);
    return { raised: await raiseAttentionIn(ctx, actor, input) };
  });
}

/**
 * Open flags (default) or all of them, oldest first: for one order, or (no order) for the whole back office.
 * `orderless: true` gives only the flags that belong to no request (unmatched government emails, an unreadable
 * mailbox). Staff or the automatic filer. Refusals: staff_required, mfa_required.
 */
export function listAttention(db: Db, actor: Actor, input: { orderId?: string; orderless?: boolean; includeResolved?: boolean; limit?: number } = {}): Promise<AttentionView[]> {
  return inTx(db, async (ctx) => {
    await requireStaffOrFiler(ctx, actor);
    const conds = [
      input.includeResolved ? undefined : isNull(attentionFlags.resolvedAt),
      input.orderId ? eq(attentionFlags.orderId, needUuid(input.orderId, 'orderId')) : undefined,
      input.orderless ? isNull(attentionFlags.orderId) : undefined,
    ].filter((c): c is NonNullable<typeof c> => !!c);
    const rows = await ctx.tx.select({ f: attentionFlags, orderNo: orders.publicNo }).from(attentionFlags).leftJoin(orders, eq(orders.id, attentionFlags.orderId))
      .where(conds.length ? and(...conds) : undefined).orderBy(input.includeResolved ? desc(attentionFlags.seq) : asc(attentionFlags.seq)).limit(Math.min(Math.max(1, input.limit ?? 200), 500));
    return rows.map((r) => toView(r.f, r.orderNo));
  });
}

/**
 * A staff member says a flag is dealt with, with a short note (3 to 300 characters; passport data is refused).
 * Refusals: staff_required, mfa_required, not_found, invalid_input, conflict (already resolved),
 * sensitive_data_in_text.
 */
export function resolveAttention(db: Db, actor: Actor, input: { attentionId: string; note: string }): Promise<{ resolved: true }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const note = (input.note ?? '').trim();
    if (note.length < 3 || note.length > 300) refuse('invalid_input', { field: 'note' });
    const [flag] = await ctx.tx.select().from(attentionFlags).where(eq(attentionFlags.id, needUuid(input.attentionId, 'attentionId'))).for('update');
    if (!flag) return refuse('not_found', { what: 'attention' });
    if (flag.resolvedAt) refuse('conflict');
    if (flag.orderId) {
      const [order] = await ctx.tx.select().from(orders).where(eq(orders.id, flag.orderId));
      if (order) refuseSensitiveText(ctx, note, await knownSensitive(ctx, order), 'note');
    } else refuseSensitiveText(ctx, note, { passportNumbers: [], datesOfBirth: [] }, 'note');
    await ctx.tx.update(attentionFlags).set({ resolvedAt: ctx.now, resolvedBy: me.id, resolution: note }).where(eq(attentionFlags.id, flag.id));
    if (flag.orderId) await logActivity(ctx, actor, { action: 'attention.resolved', orderId: flag.orderId, applicationId: flag.applicationId, filingId: flag.filingId, meta: { attentionId: flag.id, kind: flag.kind } });
    return { resolved: true };
  });
}

export interface UnreadAttention {
  /** Newest first, at most `limit`. */
  items: AttentionView[];
  /** Every open flag this staff member has not read, also those beyond `limit`. */
  total: number;
}

/** The most flags one call lists or marks as read. */
const READ_MAX = 200;

/**
 * The notification bell: open flags of every kind, with or without a request, that this staff member has not
 * read yet, newest first. A resolved flag leaves everyone's list. Staff only. `limit` is 50, at most 200.
 * Refusals: staff_required, staff_inactive, mfa_required.
 */
export function listUnreadAttention(db: Db, actor: Actor, input: { limit?: number } = {}): Promise<UnreadAttention> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const unread = and(
      isNull(attentionFlags.resolvedAt),
      notExists(ctx.tx.select({ id: attentionReads.attentionId }).from(attentionReads).where(and(eq(attentionReads.attentionId, attentionFlags.id), eq(attentionReads.staffId, me.id)))),
    );
    const rows = await ctx.tx.select({ f: attentionFlags, orderNo: orders.publicNo }).from(attentionFlags).leftJoin(orders, eq(orders.id, attentionFlags.orderId))
      .where(unread).orderBy(desc(attentionFlags.seq)).limit(Math.min(Math.max(1, input.limit ?? 50), READ_MAX));
    const [all] = await ctx.tx.select({ n: count() }).from(attentionFlags).where(unread);
    return { items: rows.map((r) => toView(r.f, r.orderNo)), total: all?.n ?? 0 };
  });
}

/**
 * This staff member has read these flags (1 to 200 ids): they leave their own bell only. Reading never resolves
 * a flag, so a request's task stays in the queue. Marking a flag again, or one resolved meanwhile, changes nothing.
 * An unknown id refuses the whole call. `marked` counts the flags that were unread until now.
 * Refusals: staff_required, staff_inactive, mfa_required, invalid_input, not_found.
 */
export function markAttentionRead(db: Db, actor: Actor, input: { attentionIds: string[] }): Promise<{ marked: number }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    if (!Array.isArray(input.attentionIds) || input.attentionIds.length < 1 || input.attentionIds.length > READ_MAX) return refuse('invalid_input', { field: 'attentionIds' });
    const ids = [...new Set(input.attentionIds.map((x) => needUuid(x, 'attentionIds').toLowerCase()))];
    const known = await ctx.tx.select({ id: attentionFlags.id }).from(attentionFlags).where(inArray(attentionFlags.id, ids));
    if (known.length !== ids.length) refuse('not_found', { what: 'attention' });
    const rows = await ctx.tx.insert(attentionReads).values(ids.map((attentionId) => ({ attentionId, staffId: me.id, readAt: ctx.now })))
      .onConflictDoNothing().returning({ id: attentionReads.attentionId });
    return { marked: rows.length };
  });
}

/** Open flags per order, for the queue (ids and kinds only). */
export async function openAttentionByOrder(ctx: Ctx, orderIds: string[]): Promise<Map<string, AttentionKind[]>> {
  const out = new Map<string, AttentionKind[]>();
  if (orderIds.length === 0) return out;
  const rows = await ctx.tx.select({ orderId: attentionFlags.orderId, kind: attentionFlags.kind }).from(attentionFlags)
    .where(and(inArray(attentionFlags.orderId, orderIds), isNull(attentionFlags.resolvedAt))).orderBy(asc(attentionFlags.seq));
  for (const r of rows) out.set(r.orderId!, [...(out.get(r.orderId!) ?? []), r.kind]);
  return out;
}
