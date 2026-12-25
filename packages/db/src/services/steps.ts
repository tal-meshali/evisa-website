/**
 * Which filing steps the system completes, and when (Tal, 2026-12-03; `@evisa/core` step-automation.ts).
 *
 *  - Consent steps (portal terms, government declarations, review, final submit) are completed by the system
 *    as soon as everyone in the filing is ready to submit, with the order's consent records as the basis.
 *  - Mailbox steps (emailed link, one-time code) are completed when the back office has read the message from
 *    the agency mailbox (`completeMailboxStep` in backoffice.ts), with the message id as the basis;
 *    or, for the code, when the portal signed in from the link without asking for one (no message is recorded).
 *  - "Copy the reference" is completed when the reference is saved; a code after the payment, with the payment.
 *  - Only the CAPTCHA and the payment wait for a person's tick (and any step an older order's consent does
 *    not cover, which keeps `by_hand`).
 */
import { and, asc, eq } from 'drizzle-orm';
import { consentBasis, stepModes, type Actor, type AutomationContext, type StepMode } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { consents, filingSteps } from '../schema';
import { configOrNone, logActivity, type Ctx, type OrderRow } from './internal';

export type FilingStepRow = typeof filingSteps.$inferSelect;

/** The order's declaration consents and its config's government declarations. */
export async function automationContext(ctx: Ctx, order: OrderRow, config?: OfferedCountry): Promise<AutomationContext> {
  const cfg = config ?? configOrNone(ctx, order);
  const rows = await ctx.tx.select({ key: consents.declarationKey, version: consents.version, kind: consents.kind }).from(consents).where(eq(consents.orderId, order.id));
  return {
    consents: rows.filter((r) => r.kind === 'declaration').map((r) => ({ key: r.key, version: r.version })),
    governmentDeclarations: (cfg?.declarations ?? []).filter((d) => d.source === 'government').map((d) => ({ key: d.key, version: d.version })),
  };
}

/**
 * The mode of each stored step. A step stored as by hand stays a person's step whatever the consent says
 * (it was planned when the order's consent did not cover it), except the steps a person completes another way.
 */
export function modesOf(rows: readonly FilingStepRow[], auto: AutomationContext): StepMode[] {
  const planned = stepModes(rows.map((r) => ({ key: r.stepKey, kind: r.kind, byHand: r.byHand })), auto);
  return planned.map((m, i) => (rows[i]!.byHand && (m === 'consent' || m === 'mailbox') ? 'person' : m));
}

export async function filingStepRows(ctx: Ctx, filingId: string, lock = false): Promise<FilingStepRow[]> {
  const q = ctx.tx.select().from(filingSteps).where(eq(filingSteps.filingId, filingId)).orderBy(asc(filingSteps.position));
  return lock ? q.for('update') : q;
}

/**
 * Complete the open consent steps of a filing (system, with the consent records as basis) and the "copy the
 * reference" step when the filing has a reference. Call only when every traveler of the filing is
 * filing and the filing is not submitted. Idempotent; logs one entry when something changed.
 */
export async function syncAutomaticSteps(ctx: Ctx, actor: Actor, order: OrderRow, filing: { id: string; govReference: string | null; govReferenceSetBy: string | null }): Promise<void> {
  const rows = await filingStepRows(ctx, filing.id, true);
  const auto = await automationContext(ctx, order);
  const modes = modesOf(rows, auto);
  const done: string[] = [];
  for (const [i, s] of rows.entries()) {
    if (s.doneAt) continue;
    if (modes[i] === 'consent' && !s.byHand) {
      await ctx.tx.update(filingSteps).set({ doneAt: ctx.now, doneByKind: 'system', doneByStaffId: null, doneBasis: consentBasis(s.kind, auto) }).where(eq(filingSteps.id, s.id));
      done.push(s.stepKey);
    } else if (modes[i] === 'reference' && filing.govReference?.trim() && filing.govReferenceSetBy) {
      await ctx.tx.update(filingSteps).set({ doneAt: ctx.now, doneByKind: 'staff', doneByStaffId: filing.govReferenceSetBy, doneBasis: 'reference' }).where(eq(filingSteps.id, s.id));
      done.push(s.stepKey);
    }
  }
  if (done.length) await logActivity(ctx, actor, { action: 'filing.steps_automatic', orderId: order.id, filingId: filing.id, meta: { steps: done } });
}

/** Steps that follow the payment step and are part of paying (the bank's code): done with the payment. */
export async function completeWithPayment(ctx: Ctx, order: OrderRow, filingId: string, staffId: string): Promise<string[]> {
  const rows = await filingStepRows(ctx, filingId, true);
  const modes = modesOf(rows, await automationContext(ctx, order));
  const done: string[] = [];
  for (const [i, s] of rows.entries()) {
    if (s.doneAt || modes[i] !== 'withPayment') continue;
    await ctx.tx.update(filingSteps).set({ doneAt: ctx.now, doneByKind: 'staff', doneByStaffId: staffId, doneBasis: 'payment' }).where(and(eq(filingSteps.id, s.id)));
    done.push(s.stepKey);
  }
  return done;
}
