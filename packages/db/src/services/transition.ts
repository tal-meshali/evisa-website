/**
 * The only code that writes `applications.status`.
 */
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import { decideTransition, type Actor, type ApplicationStatus, type Command, type TransitionFacts } from '@evisa/core';
import { refuse } from '../errors';
import { applications, decisions, documents, filings, filingSteps, infoRequests } from '../schema';
import { enqueue, latestRun, logActivity, type ApplicationRow, type Ctx, type OrderRow } from './internal';

export interface TransitionExtra {
  /** requestInfo: id of the info request written in this transaction. */
  infoRequestId?: string;
  /** travelerResolved: checks were re-run in this transaction. */
  checksRerun?: boolean;
  /** recordDecision: id of the decision row written in this transaction. */
  decisionId?: string;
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
    facts.latestCheckRun = run ? { failuresWithoutOverride: run.failuresWithoutOverride } : null;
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
  return { from: decision.from, to: decision.to };
}
