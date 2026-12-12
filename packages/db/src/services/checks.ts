import { and, eq, isNull } from 'drizzle-orm';
import { runApplicationChecks, type Actor, type CheckOutcome } from '@evisa/core';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, checkResults, checkRuns, documents, infoRequests } from '../schema';
import { raiseAttentionIn, settleAttentionIn } from './attention';
import { openFixRequest } from './fixes';
import {
  configFor, configOrNone, dataKey, inTx, knownSensitive, latestRun, loadApplication, logActivity, needUuid, readAnswers, readTripAnswers, refuseSensitiveText,
  requireOwner, requireStaff, today, type ApplicationRow, type Ctx, type OrderRow,
} from './internal';
import { applyTransition } from './transition';

export interface CheckResultView {
  id: string;
  fieldKey: string | null;
  documentId: string | null;
  rule: string;
  result: CheckOutcome;
  detail: string;
  override: { by: string; reason: string; at: Date } | null;
}
export interface CheckRunView {
  runId: string;
  applicationId: string;
  trigger: 'payment' | 'traveler_edit' | 'info_resolved' | 'staff';
  answersVersion: number;
  createdAt: Date;
  results: CheckResultView[];
  /** Failures that have no admin override. Zero is required for "mark ready". */
  failuresWithoutOverride: number;
}

export const toResultView = (r: typeof checkResults.$inferSelect): CheckResultView => ({
  id: r.id, fieldKey: r.fieldKey, documentId: r.documentId, rule: r.rule, result: r.result, detail: r.detail,
  override: r.overrideAt && r.overrideBy ? { by: r.overrideBy, reason: r.overrideReason ?? '', at: r.overrideAt } : null,
});

/** Run and store the checks for one application inside the caller's transaction. */
export async function runChecksIn(ctx: Ctx, actor: Actor, order: OrderRow, app: ApplicationRow, trigger: CheckRunView['trigger']): Promise<CheckRunView> {
  const config = configFor(ctx, order);
  const key = await dataKey(ctx, order);
  const docs = await ctx.tx.select({ id: documents.id, kind: documents.kind }).from(documents)
    .where(and(eq(documents.applicationId, app.id), eq(documents.source, 'traveler'), isNull(documents.supersededAt), isNull(documents.deletedAt)));
  const results = runApplicationChecks({
    config,
    travelerAnswers: await readAnswers(ctx, order, app, key),
    tripAnswers: await readTripAnswers(ctx, order, key),
    today: today(ctx),
    arrivalDate: order.arrivalDate,
    exitDate: order.exitDate,
    documents: docs,
  });
  const [run] = await ctx.tx.insert(checkRuns).values({
    applicationId: app.id, trigger, answersVersion: app.answersVersion, tripAnswersVersion: order.tripAnswersVersion, createdByKind: actor.kind, createdById: actor.id, createdAt: ctx.now,
  }).returning();
  const rows = results.length
    ? await ctx.tx.insert(checkResults).values(results.map((r) => ({
        runId: run!.id, fieldKey: r.fieldKey ?? null, documentId: r.documentId ?? null, rule: r.rule, result: r.result, detail: r.detail,
      }))).returning()
    : [];
  const failures = rows.filter((r) => r.result === 'fail').length;
  await logActivity(ctx, actor, { action: 'checks.run', orderId: order.id, applicationId: app.id, meta: { runId: run!.id, trigger, failures, results: rows.length } });
  return {
    runId: run!.id, applicationId: app.id, trigger, answersVersion: app.answersVersion, createdAt: run!.createdAt,
    results: rows.map(toResultView), failuresWithoutOverride: failures,
  };
}

/** The system actor that moves a request on when its checks ran (Tal 2026-12-05). */
export const AUTO_READY_ACTOR: Actor = { kind: 'system', id: 'auto-ready' };

/**
 * After the checks that follow the customer's own action (payment, an edit, an answered fix request), a paid
 * request moves on without a person (plan, "How an order runs", step 2):
 *   - no failure: it goes to filing, so the browser run starts;
 *   - a failure the customer can fix (a field or a document of the form): a fix request is opened for exactly
 *     those items and the customer is emailed the fix link (needs_fixes);
 *   - a failure the customer cannot fix through the form (a trip date outside the apply window, for example):
 *     it stays paid and a "needs attention" task is raised for staff.
 * Returns the status it moved to, or null when it stayed where it was. Off when `autoReady` is off.
 */
export async function settleAfterChecks(ctx: Ctx, order: OrderRow, applicationId: string, run: CheckRunView): Promise<'filing' | 'needs_fixes' | null> {
  if (!ctx.deps.autoReady || !order.paidAt) return null;
  const [app] = await ctx.tx.select().from(applications).where(eq(applications.id, applicationId)).for('update');
  if (!app || app.status !== 'paid') return null;
  if (run.failuresWithoutOverride === 0) {
    await applyTransition(ctx, AUTO_READY_ACTOR, order, app, 'markReady');
    await logActivity(ctx, AUTO_READY_ACTOR, { action: 'application.auto_ready', orderId: order.id, applicationId: app.id, meta: { runId: run.runId, trigger: run.trigger } });
    await settleAttentionIn(ctx, AUTO_READY_ACTOR, { applicationId: app.id }, ['checks_failed'], 'The checks pass now.');
    return 'filing';
  }
  const config = configOrNone(ctx, order);
  const failures = run.results.filter((r) => r.result === 'fail' && !r.override);
  const items = new Map<string, { type: 'field' | 'document'; key: string; label: string }>();
  let fixable = !!config;
  for (const f of failures) {
    let item: { type: 'field' | 'document'; key: string; label: string } | null = null;
    if (f.fieldKey?.startsWith('document.')) {
      const spec = config?.documents.find((d) => d.kind === f.fieldKey!.slice('document.'.length));
      if (spec) item = { type: 'document', key: spec.kind, label: spec.label.en };
    } else if (f.fieldKey) {
      const field = config?.fields.find((x) => x.key === f.fieldKey);
      if (field) item = { type: 'field', key: field.key, label: field.label.en };
    } else if (f.documentId) {
      const [doc] = await ctx.tx.select({ kind: documents.kind }).from(documents).where(eq(documents.id, f.documentId));
      const spec = config?.documents.find((d) => d.kind === doc?.kind);
      if (spec) item = { type: 'document', key: spec.kind, label: spec.label.en };
    }
    if (!item) { fixable = false; break; }
    items.set(`${item.type}:${item.key}`, item);
  }
  const [open] = await ctx.tx.select({ id: infoRequests.id }).from(infoRequests).where(and(eq(infoRequests.applicationId, app.id), isNull(infoRequests.resolvedAt)));
  if (!fixable || items.size === 0 || open) {
    await raiseAttentionIn(ctx, AUTO_READY_ACTOR, {
      kind: 'checks_failed', orderId: order.id, applicationId: app.id, basis: `checks:${run.runId}`,
      detail: `Checks failed and the customer cannot fix them through the form: ${[...new Set(failures.map((f) => f.rule))].join(', ')}`,
    });
    return null;
  }
  const list = [...items.values()];
  await openFixRequest(ctx, AUTO_READY_ACTOR, order, app, { items: list, labels: list.map((i) => i.label), message: '', templateKey: null }, { basis: `checks:${run.runId}` });
  await logActivity(ctx, AUTO_READY_ACTOR, { action: 'application.auto_fix_request', orderId: order.id, applicationId: app.id, meta: { runId: run.runId, trigger: run.trigger, items: list.length } });
  return 'needs_fixes';
}

/** As `settleAfterChecks`; true when the request went to filing. */
export async function markReadyIfChecksPass(ctx: Ctx, order: OrderRow, applicationId: string, run: CheckRunView): Promise<boolean> {
  return (await settleAfterChecks(ctx, order, applicationId, run)) === 'filing';
}

/**
 * Run the shared checks on the server and store the run. Staff, the system, or the traveler who owns the order.
 * Refusals: not_found, order_purged, country_not_offered, staff_required, mfa_required.
 */
export function runChecks(db: Db, actor: Actor, input: { applicationId: string; trigger?: CheckRunView['trigger'] }): Promise<CheckRunView> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (actor.kind === 'staff') await requireStaff(ctx, actor);
    else if (actor.kind === 'traveler') requireOwner(actor, order);
    // The trigger says who asked; only the system may name another one (review N4).
    const own = actor.kind === 'staff' ? 'staff' : actor.kind === 'traveler' ? 'traveler_edit' : 'payment';
    return runChecksIn(ctx, actor, order, app, actor.kind === 'system' ? (input.trigger ?? own) : own);
  });
}

/**
 * Admin override of one failed check in the application's latest run, with a reason.
 * Refusals: admin_required, not_found, not_overridable (not a failure, or not the latest run),
 * invalid_input (empty reason), sensitive_data_in_text (reason holds a passport number or date of birth).
 */
export function overrideCheck(db: Db, actor: Actor, input: { checkResultId: string; reason: string }): Promise<{ checkResultId: string; failuresWithoutOverride: number }> {
  return inTx(db, async (ctx) => {
    const admin = await requireStaff(ctx, actor, 'admin');
    const reason = (input.reason ?? '').trim();
    if (reason.length < 3 || reason.length > 500) refuse('invalid_input', { field: 'reason' });
    const [row] = await ctx.tx.select({ r: checkResults, run: checkRuns }).from(checkResults).innerJoin(checkRuns, eq(checkRuns.id, checkResults.runId)).where(eq(checkResults.id, needUuid(input.checkResultId, 'checkResultId')));
    if (!row) return refuse('not_found', { what: 'check_result' });
    const { app, order } = await loadApplication(ctx, row.run.applicationId);
    const latest = await latestRun(ctx, app.id);
    if (!latest || latest.run.id !== row.run.id || row.r.result !== 'fail') refuse('not_overridable');
    refuseSensitiveText(ctx, reason, await knownSensitive(ctx, order), 'reason');
    await ctx.tx.update(checkResults).set({ overrideBy: admin.id, overrideReason: reason, overrideAt: ctx.now }).where(eq(checkResults.id, row.r.id));
    await logActivity(ctx, actor, {
      action: 'checks.override', orderId: order.id, applicationId: app.id,
      fields: row.r.fieldKey ? [row.r.fieldKey] : [], meta: { checkResultId: row.r.id, rule: row.r.rule },
    });
    const after = await latestRun(ctx, app.id);
    return { checkResultId: row.r.id, failuresWithoutOverride: after!.failuresWithoutOverride };
  });
}
