/**
 * The traveler's confirmation that every detail is correct (Tal's decision 1, migration 0008).
 *
 * Before paying, the traveler ticks "every detail matches my passport and is correct". It is stored as a
 * `consents` row with `declaration_key = 'details_accuracy'` and `version` = the order's details revision at the
 * time of the tick, plus the SHA-256 of the exact sentence shown. No answer value is stored. The revision moves
 * (database trigger) on every change to the trip answers, to any traveler's answers, or to the traveler list,
 * so a confirmation given before a change no longer counts: the traveler confirms again.
 */
import { and, desc, eq } from 'drizzle-orm';
import { sha256Hex } from '@evisa/core/server';
import type { Actor } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { consents } from '../schema';
import { configFor, inTx, loadOrder, logActivity, requireOwner, requireStaff, type Ctx, type OrderRow } from './internal';

/** The `consents.declaration_key` of the details confirmation. Never a key of a country declaration. */
export const DETAILS_ACCURACY_KEY = 'details_accuracy';

export interface DetailsConfirmationView {
  /** The order's details revision now. Pass it back to `confirmDetails`. */
  revision: number;
  /** True when the latest confirmation was given at the current revision. */
  confirmed: boolean;
  /** When the latest confirmation was given (any revision), or null when never. */
  confirmedAt: Date | null;
  /** The revision the latest confirmation was given at, or null when never. */
  confirmedRevision: number | null;
}

export async function detailsConfirmationIn(ctx: Ctx, order: OrderRow): Promise<DetailsConfirmationView> {
  const [last] = await ctx.tx.select({ version: consents.version, at: consents.acceptedAt }).from(consents)
    .where(and(eq(consents.orderId, order.id), eq(consents.declarationKey, DETAILS_ACCURACY_KEY)))
    .orderBy(desc(consents.version), desc(consents.acceptedAt)).limit(1);
  return {
    revision: order.detailsRevision,
    confirmed: !!last && last.version === order.detailsRevision,
    confirmedAt: last?.at ?? null,
    confirmedRevision: last?.version ?? null,
  };
}

/**
 * Whether the traveler confirmed the details at the order's current revision. Owner, or staff.
 * Refusals: traveler_required, not_found, staff_required, mfa_required.
 */
export function getDetailsConfirmation(db: Db, actor: Actor, input: { orderId: string }): Promise<DetailsConfirmationView> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    if (actor.kind === 'staff') await requireStaff(ctx, actor);
    else requireOwner(actor, order);
    return detailsConfirmationIn(ctx, order);
  });
}

/**
 * Record the traveler's "every detail is correct" tick. `revision` is the details revision the page showed
 * (from `getDetailsConfirmation`); `text` is the exact sentence shown (only its SHA-256 is stored).
 * Idempotent per order and revision. Owner only.
 * Refusals: traveler_required, not_found, order_purged, order_paid, invalid_input ({ field }),
 * details_changed ({ revision }) when the answers changed since the page was shown: show the page again.
 */
export function confirmDetails(db: Db, actor: Actor, input: { orderId: string; revision: number; text: string; locale?: 'en' | 'he' }): Promise<DetailsConfirmationView> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId });
    requireOwner(actor, order);
    if (order.purgedAt) refuse('order_purged');
    if (order.paidAt) refuse('order_paid');
    if (!Number.isInteger(input.revision)) refuse('invalid_input', { field: 'revision' });
    const text = typeof input.text === 'string' ? input.text.trim() : '';
    if (!text || text.length > 2000) refuse('invalid_input', { field: 'text' });
    if (input.revision !== order.detailsRevision) refuse('details_changed', { revision: order.detailsRevision });
    const config = configFor(ctx, order);
    await ctx.tx.insert(consents).values({
      orderId: order.id, userId: actor.id, countryCode: config.code, declarationKey: DETAILS_ACCURACY_KEY, version: order.detailsRevision,
      textSha256: sha256Hex(text), locale: input.locale === 'he' ? 'he' : 'en', acceptedAt: ctx.now,
    }).onConflictDoNothing();
    await logActivity(ctx, actor, { action: 'details.confirmed', orderId: order.id, meta: { revision: order.detailsRevision } });
    return detailsConfirmationIn(ctx, order);
  });
}
