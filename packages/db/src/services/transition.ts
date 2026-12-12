/**
 * The only code that writes `applications.status`.
 */
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { decideTransition, type Actor, type ApplicationStatus, type Command, type TransitionFacts } from '@evisa/core';
import { refuse } from '../errors';
import { applications, decisions, documents, filings, filingSteps, govFeePayments, infoRequests } from '../schema';
import { enqueue, latestRun, logActivity, type ApplicationRow, type Ctx, type OrderRow } from './internal';

export interface TransitionExtra {
  /** requestInfo: id of the info request written in this transaction. */
  infoRequestId?: string;
  /** travelerResolved: checks were re-run in this transaction. */
  checksRerun?: boolean;
  /** recordDecision: id of the decision row written in this transaction. */
  decisionId?: string;
  /** recheck: the answers or trip answers changed in this transaction. */
  answersChanged?: boolean;
  /** acknowledge: `mailbox:<Message-ID>` or `staff:<staff id>`. */
  basis?: string;
}

/**
 * Gather the facts, ask the pure guard in @evisa/core, and write the status. Must run inside the caller's
 * transaction with the order and application rows locked.
 */
export async function applyTransition(
  ctx: Ctx, actor: Actor, order: OrderRow, app: ApplicationRow, command: Command, extra: TransitionExtra = {},
): Promise<{ from: ApplicationStatus; to: ApplicationStatus }> {
  const facts: TransitionFacts = { status: app.status, actor, orderPaid: order.paidAt !== null };

  if (command === 'requestInfo') {
    facts.infoRequestCreated = !!extra.infoRequestId;
  } else if (command === 'travelerResolved') {
    const [open] = await ctx.tx.select().from(infoRequests).where(and(eq(infoRequests.applicationId, app.id), isNull(infoRequests.resolvedAt)));
    facts.unreplacedInfoItems = open ? open.items.filter((i) => !i.replacedAt).length : undefined;
    facts.checksRerun = !!extra.checksRerun;
  } else if (command === 'markReady') {
    const run = await latestRun(ctx, app.id);
    // The run must have been made for exactly the answers and trip answers stored now.
    facts.latestCheckRun = run
      ? { failuresWithoutOverride: run.failuresWithoutOverride, current: run.run.answersVersion === app.answersVersion && run.run.tripAnswersVersion === order.tripAnswersVersion }
      : null;
  } else if (command === 'recheck') {
    facts.answersChanged = !!extra.answersChanged;
  } else if (command === 'acknowledge') {
    facts.acknowledgementBasis = extra.basis ?? null;
  } else if (command === 'markSubmitted') {
    const [filing] = app.filingId ? await ctx.tx.select().from(filings).where(eq(filings.id, app.filingId)) : [];
    if (filing) {
      const steps = await ctx.tx.select().from(filingSteps).where(eq(filingSteps.filingId, filing.id)).orderBy(asc(filingSteps.position));
      facts.filing = {
        governmentReference: filing.govReference,
        byHandSteps: steps.filter((s) => s.byHand).map((s) => ({ done: s.doneAt !== null, doneByKind: s.doneByKind })),
      };
    } else facts.filing = null;
  } else if (command === 'recordDecision') {
    const [d] = extra.decisionId
      ? await ctx.tx.select({ d: decisions, sha256: documents.sha256 }).from(decisions).innerJoin(documents, eq(documents.id, decisions.documentId))
          .where(and(eq(decisions.id, extra.decisionId), eq(decisions.applicationId, app.id)))
      : [];
    facts.decision = d ? { outcome: d.d.outcome, governmentReference: d.d.govReference, decisionDate: d.d.decisionDate, fileSha256: d.sha256 } : null;
  }

  const decision = decideTransition(facts, command);
  if (!decision.ok) return refuse(decision.reason, { applicationId: app.id, command, status: app.status });

  // Transaction-local token the database trigger requires for any change of status.
  await ctx.tx.execute(sql`SELECT set_config('evisa.transition', ${`${app.id}:${decision.to}`}, true)`);
  const patch: Partial<typeof applications.$inferInsert> = { status: decision.to, updatedAt: ctx.now };
  if (command === 'markSubmitted') patch.govReference = facts.filing!.governmentReference!.trim();
  if (command === 'recordDecision') patch.decisionId = extra.decisionId!;
  const updated = await ctx.tx.update(applications).set(patch).where(and(eq(applications.id, app.id), eq(applications.status, app.status))).returning({ id: applications.id });
  await ctx.tx.execute(sql`SELECT set_config('evisa.transition', '', true)`);
  if (updated.length !== 1) return refuse('conflict', { applicationId: app.id });

  await logActivity(ctx, actor, {
    action: `status.${command}`, orderId: order.id, applicationId: app.id, filingId: app.filingId,
    fromStatus: decision.from, toStatus: decision.to, fields: ['status'],
  });
  await enqueue(ctx, 'application.status_changed', order.id, { orderId: order.id, applicationId: app.id, from: decision.from, to: decision.to, command });
  app.status = decision.to;
  // Leaving "ready" for anything but "submitted" means the details will change: what was done on the portal
  // for the old details no longer counts.
  if (decision.from === 'filing' && decision.to !== 'submitted' && app.filingId) await resetFilingSteps(ctx, actor, order, app.filingId);
  return { from: decision.from, to: decision.to };
}

/**
 * Clear the ticks of a filing's checklist (logged as `filing.steps_reset`). The payment step keeps its tick
 * when a government fee payment was recorded: that money was really paid and is not paid twice.
 */
export async function resetFilingSteps(ctx: Ctx, actor: Actor, order: OrderRow, filingId: string): Promise<void> {
  const [filing] = await ctx.tx.select().from(filings).where(eq(filings.id, filingId));
  if (!filing || filing.submittedAt) return;
  const [paid] = await ctx.tx.select({ id: govFeePayments.id }).from(govFeePayments).where(eq(govFeePayments.filingId, filingId)).limit(1);
  const steps = await ctx.tx.select().from(filingSteps).where(eq(filingSteps.filingId, filingId)).for('update');
  const paymentAt = steps.findIndex((s) => s.kind === 'payment');
  // The payment, and the bank's code right after it (part of paying), keep their ticks once money was paid.
  const keep = (s: (typeof steps)[number]) => !!paid && (s.kind === 'payment' || (s.kind === 'otp' && paymentAt >= 0 && s.position > steps[paymentAt]!.position));
  const reset = steps.filter((s) => s.doneAt && !keep(s));
  if (reset.length === 0) return;
  await ctx.tx.update(filingSteps).set({ doneAt: null, doneByKind: null, doneByStaffId: null, doneBasis: null }).where(inArray(filingSteps.id, reset.map((s) => s.id)));
  await logActivity(ctx, actor, { action: 'filing.steps_reset', orderId: order.id, filingId, meta: { steps: reset.map((s) => s.stepKey) } });
}
