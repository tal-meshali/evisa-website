/**
 * Back-office services: queue, assignment, detail, info requests, the filing checklist, submission, decision.
 */
import { and, asc, desc, eq, inArray, isNull, ne, sql } from 'drizzle-orm';
import {
  findSensitiveInText, isIsoDate, modeIsTracked, modeIsWaypoint, type StepMode, isOrderNumber, POLICY, resumePromise, zonedDate,
  type Actor, type Answers, type ApplicationStatus, type DecisionOutcome, APPLICATION_STATUSES,
} from '@evisa/core';
import { blindIndex, normalizePassportNumber } from '@evisa/core/server';
import { isUrgentTrack, type GovernmentProcessing } from '@evisa/countries';
import type { Db } from '../client';
import { refuse } from '../errors';
import {
  accessLog, activityLog, applications, consents, decisionReasons, decisions, documents, filings, filingSteps, formReports, govFeePayments, infoRequests, mailboxEvents,
  orderLines, orders, priceSnapshots, staff, type AccessPurpose, type InfoRequestItem,
} from '../schema';
import { openAttentionByOrder, raiseAttentionIn, settleAttentionIn, type AttentionKind } from './attention';
import { runChecksIn, settleAfterChecks, toResultView, type CheckRunView } from './checks';
import { openFixRequest } from './fixes';
import { detailsConfirmationIn, type DetailsConfirmationView } from './details';
import { isPdfOrImage, sniffMime, storeDocument, toDocumentView, verifiedBytes, type DocumentView } from './documents';
import {
  configFor, configOrNone, dataKey, enqueue, inTx, knownSensitive, latestRun, loadApplication, loadOrder, logAccess, logActivity, needUuid, NOTHING_KNOWN, orderApplications,
  readAnswers, readTripAnswers, referenceIndex, refreshPurgeAfter, refuseSensitiveText, requireOwner, requireStaff, requireStaffOrFiler, staffPaidGate, type ApplicationRow, type Ctx,
  type OrderRow, type PaidOnlyOption,
} from './internal';
import { consentsByApplication, specialConsentGaps, statusOf, type SpecialCategoryStatus } from './sensitive';
import { applyTransition } from './transition';
import { automationContext, completeWithPayment, filingStepRows, modesOf, syncAutomaticSteps } from './steps';

// ---------------------------------------------------------------- staff, queue, assignment

export interface StaffView { staffId: string; displayName: string; email: string; role: 'agent' | 'admin'; active: boolean }

/** Staff members for filters and reassignment. Staff. Refusals: staff_required, mfa_required. */
export function listStaff(db: Db, actor: Actor, input: { includeInactive?: boolean } = {}): Promise<StaffView[]> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const rows = await ctx.tx.select().from(staff).orderBy(staff.displayName);
    return rows.filter((s) => input.includeInactive || s.active).map((s) => ({ staffId: s.id, displayName: s.displayName, email: s.email, role: s.role, active: s.active }));
  });
}

/** What a person is asked to do on a request, if anything (plan, "Where a person is needed"). */
export type QueueTask = 'captcha' | 'payment' | 'attention';

export interface QueueInput {
  status?: ApplicationStatus;
  /**
   * `person`: only requests that need a person now: in filing (the CAPTCHA or the government payment waits, or
   * the filing is finished by hand), or with an open "needs attention" flag. A request the automation is
   * carrying by itself is not in it.
   */
  needs?: 'person';
  /** ISO alpha-2 destination. */
  country?: string;
  /** `me`, `unassigned`, or a staff id. */
  agent?: string;
  /** Arrival within 7 or 30 days. */
  arrival?: '7d' | '30d';
  due?: 'overdue' | 'today';
  /** One search term: name, order number, government reference, or a full passport number. Never logged. */
  term?: string;
  sort?: 'fileBy' | 'arrival';
  dir?: 'asc' | 'desc';
  /** 1-based. */
  page?: number;
  pageSize?: number;
}
export interface QueueRow {
  applicationId: string; orderId: string; orderNo: string; position: number; isLead: boolean;
  surname: string | null; givenNames: string | null; status: ApplicationStatus; statusChangedAt: Date;
  failedChecks: number; countryCode: string; productCode: string; arrivalDate: string | null; travelers: number;
  /** Filed on the government's urgent track (the paid price's product). Open urgent rows sort first (deadline sort). */
  urgentTrack: boolean;
  /** The government's stated processing time for the filed product (its statement, not our promise); null = none stated. */
  governmentProcessing: GovernmentProcessing | null;
  /** Filing deadline: the earlier of our promise and the country's last safe date (only the latter while paused). */
  fileByAt: Date | null; lastSafeFilingAt: Date | null; lastSafeFilingDate: string | null; promisePaused: boolean; paidAt: Date;
  assignedTo: string | null; assignedToName: string | null; filingId: string | null; governmentReference: string | null;
  filedAt: Date | null; decidedOn: string | null;
  /** How the search term matched this row. A passport match never reveals the number. */
  matchedBy: 'name' | 'order' | 'reference' | 'passport' | null;
  /**
   * The task waiting for a person: `captcha` (in filing, the CAPTCHA step is open), `payment` (in filing, the
   * CAPTCHA is done and the government payment is open), `attention` (an open flag), or null.
   */
  task: QueueTask | null;
  /** Open "needs attention" flags of the order (kinds only). */
  attention: AttentionKind[];
}
export interface QueueResult {
  rows: QueueRow[];
  /** Applications matching every filter. */
  total: number;
  totalOrders: number;
  /** Applications per status under all other filters (the status filter itself is not applied). */
  counts: Record<ApplicationStatus, number>;
  tiles: { overdue: number; dueToday: number; unassigned: number };
  /** Requests waiting for a person under the other filters: CAPTCHA, government payment, needs attention. */
  tasks: { captcha: number; payment: number; attention: number; total: number };
  /** True when the term was tried as a passport number (and the lookup was written to access_log). */
  passportSearched: boolean;
  page: number;
  pageSize: number;
}

/**
 * The work queue: one row per application of a paid order, with filters, per-status counts and search.
 * Search: order number (exact or prefix), name (every word, any order, case-insensitive), government
 * reference (prefix), or passport number (exact match on the keyed hash; partial numbers never match).
 * A passport lookup writes a `passport_search` row to access_log (who and when, never the number).
 * Refusals: staff_required, mfa_required.
 */
export function queryQueue(db: Db, actor: Actor, input: QueueInput = {}): Promise<QueueResult> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const whole = (v: unknown, fallback: number, field: string): number => (v == null ? fallback : Number.isInteger(v) && (v as number) >= 1 ? (v as number) : refuse('invalid_input', { field }));
    const pageSize = Math.min(whole(input.pageSize, 50, 'pageSize'), 200);
    const page = Math.min(whole(input.page, 1, 'page'), 100_000);
    if (input.term != null && (typeof input.term !== 'string' || input.term.length > 100 || /[\u0000-\u001f\u007f]/.test(input.term))) refuse('invalid_input', { field: 'term' });
    const term = (input.term ?? '').normalize('NFKC').trim();
    const tz = POLICY.workWeek.timeZone;
    const todayStr = zonedDate(ctx.now, tz);

    const filters = [sql`o.paid_at IS NOT NULL`];
    if (input.country && /^[A-Za-z]{2}$/.test(input.country)) filters.push(sql`o.country_code = ${input.country.toUpperCase()}`);
    if (input.agent === 'me') filters.push(sql`o.assigned_to = ${me.id}`);
    else if (input.agent === 'unassigned') filters.push(sql`o.assigned_to IS NULL`);
    else if (input.agent && /^[0-9a-f-]{36}$/i.test(input.agent)) filters.push(sql`o.assigned_to = ${input.agent}`);
    if (input.arrival === '7d' || input.arrival === '30d')
      filters.push(sql`o.arrival_date BETWEEN ${todayStr}::date AND ${todayStr}::date + ${input.arrival === '7d' ? 7 : 30}`);
    // Our own work is still open: paid and not yet with the government.
    const open = sql`a.status IN ('paid', 'needs_fixes', 'filing')`;
    const flagged = sql`EXISTS (SELECT 1 FROM attention_flags af WHERE af.order_id = o.id AND af.resolved_at IS NULL AND (af.application_id IS NULL OR af.application_id = a.id))`;
    const stepOpen = (kind: string) => sql`EXISTS (SELECT 1 FROM filing_steps fs WHERE fs.filing_id = a.filing_id AND fs.kind = ${kind} AND fs.done_at IS NULL)`;
    // In filing, the first of the two person steps still open is the task: the CAPTCHA, then the payment.
    const task = sql`CASE WHEN ${flagged} THEN 'attention'
      WHEN a.status = 'filing' AND ${stepOpen('captcha')} THEN 'captcha'
      WHEN a.status = 'filing' AND ${stepOpen('payment')} THEN 'payment'
      WHEN a.status = 'filing' THEN 'attention' END`;
    const needsPerson = sql`(a.status = 'filing' OR ${flagged})`;
    if (input.due === 'overdue') filters.push(sql`${open} AND o.filing_deadline_at < ${ctx.now}`);
    if (input.due === 'today') filters.push(sql`${open} AND o.filing_deadline_at >= ${ctx.now} AND (o.filing_deadline_at AT TIME ZONE ${tz})::date = ${todayStr}::date`);

    let matchedBy = sql`NULL::text`;
    let passportSearched = false;
    if (term) {
      const hasDigit = /\d/.test(term);
      const normalized = normalizePassportNumber(term);
      // A term that could be a passport number is never sent to the database as text (it would sit in the
      // server's statement log): it is looked up by keyed hash only, against passports and references.
      const passportShaped = hasDigit && !/^DV-/i.test(term) && (/^\d{7,9}$/.test(normalized) || (/^[A-Z0-9]{6,9}$/.test(normalized) && /[A-Z]/.test(normalized)));
      const digitsOnly = /^\d{5,6}$/.test(term);
      const like = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
      const orderMatch = isOrderNumber(term.toUpperCase()) || /^DV-\d+$/i.test(term) ? sql`o.public_no ILIKE ${like(term) + '%'}` : digitsOnly ? sql`o.public_no LIKE ${'DV-' + term + '%'}` : sql`false`;
      const words = !hasDigit ? term.split(/\s+/).filter((w) => w.length > 0) : [];
      const nameMatch = words.length && term.length >= 2
        ? sql.join(words.map((w) => sql`(coalesce(a.surname, '') || ' ' || coalesce(a.given_names, '')) ILIKE ${'%' + like(w) + '%'}`), sql` AND `)
        : sql`false`;
      // A term that holds something shaped like passport data (a number inside other text) is not bound as a
      // pattern either: references are then matched exactly, by keyed hash.
      const holdsSensitive = findSensitiveInText(term, {}, { referenceYear: ctx.now.getUTCFullYear() }).length > 0;
      const refMatch = passportShaped || holdsSensitive ? sql`f.gov_reference_hmac = ${referenceIndex(ctx, term)}`
        : hasDigit ? sql`(a.gov_reference ILIKE ${like(term) + '%'} OR f.gov_reference ILIKE ${like(term) + '%'})` : sql`false`;
      const passportMatch = passportShaped ? sql`a.passport_hmac = ${blindIndex(ctx.deps.passportHmacKey, normalized)}` : sql`false`;
      passportSearched = passportShaped;
      matchedBy = sql`CASE WHEN ${orderMatch} THEN 'order' WHEN ${nameMatch} THEN 'name' WHEN ${refMatch} THEN 'reference' WHEN ${passportMatch} THEN 'passport' END`;
      filters.push(sql`(${orderMatch} OR (${nameMatch}) OR ${refMatch} OR ${passportMatch})`);
    }

    const base = sql`FROM applications a JOIN orders o ON o.id = a.order_id LEFT JOIN filings f ON f.id = a.filing_id
      LEFT JOIN staff s ON s.id = o.assigned_to LEFT JOIN decisions d ON d.id = a.decision_id`;
    const where = sql.join(filters, sql` AND `);
    const statusFilter = sql.join([
      input.status && APPLICATION_STATUSES.includes(input.status) ? sql` AND a.status = ${input.status}` : sql``,
      input.needs === 'person' ? sql` AND ${needsPerson}` : sql``,
    ], sql``);
    const dir = input.dir === 'desc' ? sql`DESC` : sql`ASC`;
    const done = sql`(a.status IN ('submitted', 'in_process', 'approved', 'rejected'))`;
    // Government urgent track (pricing, 0009): the paid price was frozen for the urgent-track product.
    const urgentTrack = sql`coalesce((SELECT ps.urgent AND ps.product_code IS NOT NULL FROM price_snapshots ps WHERE ps.order_id = o.id AND ps.superseded_at IS NULL LIMIT 1), false)`;
    const order = input.sort === 'arrival'
      ? sql`o.arrival_date ${dir} NULLS LAST, o.public_no, a.position`
      : sql`${done} ASC, ${urgentTrack} DESC, o.filing_deadline_at ${dir} NULLS LAST, o.public_no, a.position`;

    const rows = await ctx.tx.execute(sql`
      SELECT a.id AS application_id, o.id AS order_id, o.public_no, a.position, a.surname, a.given_names, a.status, a.status_changed_at,
             o.country_code, o.product_code, o.config_version, o.arrival_date::text AS arrival_date, o.filing_deadline_at, o.hard_deadline_at, o.promise_paused_at, o.paid_at,
             o.assigned_to, s.display_name AS assigned_to_name, a.filing_id, coalesce(a.gov_reference, f.gov_reference) AS gov_reference,
             f.submitted_at, d.decision_date::text AS decision_date,
             (SELECT count(*) FROM applications x WHERE x.order_id = o.id)::int AS travelers,
             (SELECT count(*) FROM check_results cr WHERE cr.result = 'fail' AND cr.override_at IS NULL AND cr.run_id =
                (SELECT r.id FROM check_runs r WHERE r.application_id = a.id ORDER BY r.seq DESC LIMIT 1))::int AS failed_checks,
             ${matchedBy} AS matched_by, ${urgentTrack} AS urgent_track, ${task} AS task
      ${base} WHERE ${where}${statusFilter}
      ORDER BY ${order} LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`);
    const countRows = await ctx.tx.execute(sql`SELECT a.status, count(*)::int AS n ${base} WHERE ${where} GROUP BY a.status`);
    const [totals] = (await ctx.tx.execute(sql`
      SELECT count(*)::int AS total, count(DISTINCT o.id)::int AS total_orders,
             count(DISTINCT o.id) FILTER (WHERE ${open} AND o.filing_deadline_at < ${ctx.now})::int AS overdue,
             count(DISTINCT o.id) FILTER (WHERE ${open} AND o.filing_deadline_at >= ${ctx.now} AND (o.filing_deadline_at AT TIME ZONE ${tz})::date = ${todayStr}::date)::int AS due_today,
             count(DISTINCT o.id) FILTER (WHERE o.assigned_to IS NULL AND ${open})::int AS unassigned
      ${base} WHERE ${where}${statusFilter}`)).rows as Array<Record<string, number>>;

    const [taskCounts] = (await ctx.tx.execute(sql`
      SELECT count(*) FILTER (WHERE t.task = 'captcha')::int AS captcha, count(*) FILTER (WHERE t.task = 'payment')::int AS payment,
             count(*) FILTER (WHERE t.task = 'attention')::int AS attention, count(*)::int AS total
      FROM (SELECT ${task} AS task ${base} WHERE ${where} AND ${needsPerson}) t`)).rows as Array<Record<string, number>>;
    const flags = await openAttentionByOrder(ctx, [...new Set((rows.rows as Array<{ order_id: string }>).map((r) => r.order_id))]);

    if (passportSearched) {
      // Who searched, when, and whose record came up (never the number). No match is logged too.
      const found = (await ctx.tx.execute(sql`SELECT a.id, a.order_id FROM applications a WHERE a.passport_hmac = ${blindIndex(ctx.deps.passportHmacKey, normalizePassportNumber(term))} LIMIT 20`)).rows as Array<{ id: string; order_id: string }>;
      if (found.length === 0) await logAccess(ctx, actor, 'passport_search', {});
      for (const f of found) await logAccess(ctx, actor, 'passport_search', { orderId: f.order_id, applicationId: f.id });
    }

    const counts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0])) as Record<ApplicationStatus, number>;
    for (const r of countRows.rows as Array<{ status: ApplicationStatus; n: number }>) counts[r.status] = r.n;
    const d = (v: unknown): Date | null => (v == null ? null : v instanceof Date ? v : new Date(String(v)));
    return {
      rows: (rows.rows as Array<Record<string, any>>).map((r) => ({
        applicationId: r.application_id, orderId: r.order_id, orderNo: r.public_no, position: r.position, isLead: r.position === 0,
        surname: r.surname, givenNames: r.given_names, status: r.status, statusChangedAt: d(r.status_changed_at)!, failedChecks: r.failed_checks,
        countryCode: r.country_code, productCode: r.product_code, arrivalDate: r.arrival_date, travelers: r.travelers, urgentTrack: r.urgent_track === true,
        governmentProcessing: governmentProcessingOf(ctx, r.country_code, r.config_version, r.product_code),
        fileByAt: d(r.filing_deadline_at), lastSafeFilingAt: d(r.hard_deadline_at), lastSafeFilingDate: r.hard_deadline_at ? zonedDate(d(r.hard_deadline_at)!, tz) : null,
        promisePaused: r.promise_paused_at != null, paidAt: d(r.paid_at)!, assignedTo: r.assigned_to, assignedToName: r.assigned_to_name,
        filingId: r.filing_id, governmentReference: r.gov_reference, filedAt: d(r.submitted_at), decidedOn: r.decision_date, matchedBy: r.matched_by,
        task: (r.task as QueueTask | null) ?? null, attention: flags.get(r.order_id) ?? [],
      })),
      total: totals?.total ?? 0, totalOrders: totals?.total_orders ?? 0, counts,
      tiles: { overdue: totals?.overdue ?? 0, dueToday: totals?.due_today ?? 0, unassigned: totals?.unassigned ?? 0 },
      tasks: { captcha: taskCounts?.captcha ?? 0, payment: taskCounts?.payment ?? 0, attention: taskCounts?.attention ?? 0, total: taskCounts?.total ?? 0 },
      passportSearched, page, pageSize,
    };
  });
}

/**
 * Assign a paid order (and so every traveler in it) to a staff member, in one atomic UPDATE.
 * Agents may take an unassigned order for themselves. Admins may assign anyone, reassign, or unassign (`toStaffId: null`).
 * With `onlyIfUnassigned` the call loses cleanly when someone else got there first.
 * Refusals: staff_required, mfa_required, admin_required, not_found, order_not_paid,
 * already_assigned ({ assignedTo, assignedToName }).
 */
export function assignOrder(db: Db, actor: Actor, input: { orderId: string; toStaffId?: string | null; onlyIfUnassigned?: boolean }): Promise<{ assignedTo: string | null; assignedToName: string | null }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    needUuid(input.orderId, 'orderId');
    const to = input.toStaffId == null ? (input.toStaffId === null ? null : me.id) : needUuid(input.toStaffId, 'toStaffId');
    const onlyIfUnassigned = input.onlyIfUnassigned ?? me.role !== 'admin';
    if (me.role !== 'admin' && (to !== me.id || !onlyIfUnassigned)) refuse('admin_required');
    let toName: string | null = null;
    if (to) {
      const [target] = await ctx.tx.select().from(staff).where(eq(staff.id, to));
      if (!target || !target.active) return refuse('not_found', { what: 'staff' });
      toName = target.displayName;
    }
    // One statement decides the race; no read-then-write.
    const updated = await ctx.tx.update(orders).set({ assignedTo: to, assignedAt: to ? ctx.now : null })
      .where(and(eq(orders.id, input.orderId), sql`${orders.paidAt} IS NOT NULL`, onlyIfUnassigned ? isNull(orders.assignedTo) : undefined))
      .returning({ id: orders.id });
    if (updated.length === 0) {
      const [o] = await ctx.tx.select({ paidAt: orders.paidAt, assignedTo: orders.assignedTo, name: staff.displayName }).from(orders).leftJoin(staff, eq(staff.id, orders.assignedTo)).where(eq(orders.id, input.orderId));
      if (!o) return refuse('not_found', { what: 'order' });
      if (!o.paidAt) return refuse('order_not_paid');
      if (o.assignedTo === to) return { assignedTo: to, assignedToName: toName };
      return refuse('already_assigned', { assignedTo: o.assignedTo, assignedToName: o.name });
    }
    await logActivity(ctx, actor, { action: 'order.assigned', orderId: input.orderId, fields: ['assignedTo'], meta: { assignedTo: to } });
    return { assignedTo: to, assignedToName: toName };
  });
}

/** "Assign to me": `assignOrder` for the calling staff member, only if nobody holds the order. */
export function assignToMe(db: Db, actor: Actor, input: { orderId: string }): Promise<{ assignedTo: string | null; assignedToName: string | null }> {
  return assignOrder(db, actor, { orderId: input.orderId, toStaffId: actor.id, onlyIfUnassigned: true });
}

// ---------------------------------------------------------------- read side

export interface FilingStepView {
  stepKey: string; position: number; label: string; kind: string; byHand: boolean;
  done: boolean; doneAt: Date | null; doneByKind: 'staff' | 'system' | null; doneByStaffId: string | null; doneByName: string | null;
  /**
   * Who completes it (`@evisa/core` step-automation.ts): `person` (CAPTCHA, payment, or a step an older order's
   * consent does not cover), `mailbox`, `consent`, `withPayment`, `reference` or `guide` (nothing to tick).
   */
  mode: StepMode;
  /** What a step completed by the system rests on: `consent:key@v,…`, `mailbox:<Message-ID>`, `reference`, `payment`. */
  doneBasis: string | null;
  /** The first open person or mailbox step: the one the checklist waits on, and the only one that can be ticked. */
  current: boolean;
}
export interface FilingSummary {
  filingId: string; position: number; unit: 'family' | 'group' | 'person'; governmentReference: string | null; submittedAt: Date | null; applicationIds: string[];
}
export interface OrderOverview {
  orderId: string; orderNo: string; countryCode: string; productCode: string; configVersion: number; filingUnit: 'family' | 'group' | 'person' | null;
  /** The product is the government's urgent-track product (file it on the urgent / express track). */
  urgentTrack: boolean;
  /** The government's stated processing time for the product (its statement, not our promise); null = none stated. */
  governmentProcessing: GovernmentProcessing | null;
  arrivalDate: string | null; exitDate: string | null; paidAt: Date | null; purged: boolean;
  assignedTo: string | null; assignedToName: string | null;
  fileByAt: Date | null; lastSafeFilingAt: Date | null; promiseDeadlineAt: Date | null; promisePaused: boolean;
  travelers: Array<{ applicationId: string; position: number; isLead: boolean; surname: string | null; givenNames: string | null; status: ApplicationStatus; filingId: string | null; hasDecision: boolean }>;
  filings: FilingSummary[];
}

/**
 * The government's stated processing time for a product: from the config version the order is pinned to, else
 * from the latest config (a statement of the government, not a term of the order, so an older pinned version
 * without it still shows the current statement). Null when no official source states one.
 */
function governmentProcessingOf(ctx: Ctx, countryCode: string, configVersion: number | null | undefined, productCode: string): GovernmentProcessing | null {
  const find = (c: ReturnType<Ctx['deps']['countries']>) =>
    c?.availability === 'offered' ? c.products.find((p) => p.code === productCode)?.governmentProcessing : undefined;
  const pinned = configVersion != null ? find(ctx.deps.countries(countryCode, configVersion)) : undefined;
  return pinned ?? find(ctx.deps.countries(countryCode)) ?? null;
}

async function overview(ctx: Ctx, order: OrderRow): Promise<OrderOverview> {
  const apps = await orderApplications(ctx, order.id);
  const fs = await ctx.tx.select().from(filings).where(eq(filings.orderId, order.id)).orderBy(filings.position);
  const [agent] = order.assignedTo ? await ctx.tx.select().from(staff).where(eq(staff.id, order.assignedTo)) : [];
  const config = configOrNone(ctx, order);
  return {
    orderId: order.id, orderNo: order.publicNo, countryCode: order.countryCode, productCode: order.productCode, configVersion: order.configVersion,
    filingUnit: config?.availability === 'offered' ? config.portal.filingUnit : null,
    urgentTrack: config?.availability === 'offered' && isUrgentTrack(config.products.find((p) => p.code === order.productCode)),
    governmentProcessing: governmentProcessingOf(ctx, order.countryCode, order.paidAt ? order.configVersion : null, order.productCode),
    arrivalDate: order.arrivalDate, exitDate: order.exitDate, paidAt: order.paidAt, purged: order.purgedAt !== null,
    assignedTo: order.assignedTo, assignedToName: agent?.displayName ?? null,
    fileByAt: order.filingDeadlineAt, lastSafeFilingAt: order.hardDeadlineAt, promiseDeadlineAt: order.promiseDeadlineAt, promisePaused: order.promisePausedAt !== null,
    travelers: apps.map((a) => ({ applicationId: a.id, position: a.position, isLead: a.position === 0, surname: a.surname, givenNames: a.givenNames, status: a.status, filingId: a.filingId, hasDecision: a.decisionId !== null })),
    filings: fs.map((f) => ({ filingId: f.id, position: f.position, unit: f.unit, governmentReference: f.govReference, submittedAt: f.submittedAt, applicationIds: apps.filter((a) => a.filingId === f.id).map((a) => a.id) })),
  };
}

/**
 * Travelers, statuses, filing unit and filings of one order. Names only, no answers, so no access-log entry.
 * `paidOnly: true` (or the Db default `staffReadsPaidOnly`) answers `not_found` for an unpaid order.
 * Refusals: staff_required, mfa_required, not_found.
 */
export function getOrderOverview(db: Db, actor: Actor, input: ({ orderNo: string } | { orderId: string }) & PaidOnlyOption): Promise<OrderOverview> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const order = await loadOrder(ctx, 'orderNo' in input ? { publicNo: input.orderNo } : { orderId: input.orderId }, false);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    return overview(ctx, order);
  });
}

export interface ApplicationDetail {
  order: OrderOverview;
  applicationId: string; position: number; isLead: boolean; status: ApplicationStatus; statusChangedAt: Date; answersVersion: number;
  /** Decrypted traveler answers and trip answers. Passport-grade: render on the server, never log. */
  answers: Answers;
  tripAnswers: Answers;
  /** Latest check run with per-result overrides, or null when checks never ran. */
  checks: CheckRunView | null;
  documents: DocumentView[];
  openInfoRequest: { id: string; message: string | null; templateKey: string | null; createdAt: Date; createdBy: string; items: InfoRequestItem[] } | null;
  filing: FilingSummary | null;
  /** `reason`: the refusal reason the agent recorded, or null (none given, or deleted by the purge). */
  decision: { decisionId: string; outcome: DecisionOutcome; governmentReference: string; decisionDate: string; documentId: string; recordedBy: string; recordedAt: Date; reason: string | null } | null;
  money: { governmentFeeMinor: number; serviceFeeMinor: number; totalMinor: number; currency: 'ILS' } | null;
  /** Document ids this staff member already opened (from access_log). */
  viewerOpened: string[];
  /** The traveler's "every detail is correct" confirmation for the order (migration 0008). */
  detailsConfirmation: DetailsConfirmationView;
  /**
   * Religion / health answers (Tal's decision A): which the config asks, which are answered, and the
   * traveler's consent (when, which notice). No values. For the "consent recorded" badge (migration 0007).
   */
  specialCategory: SpecialCategoryStatus;
}

/**
 * Everything the detail page shows for one traveler, with decrypted answers.
 * Writes one access_log row (`purpose`, default `detail_view`). With `paidOnly: true` (or the Db default
 * `staffReadsPaidOnly`) an unpaid order answers `not_found` and nothing is logged.
 * Refusals: staff_required, mfa_required, not_found, order_purged (answers were deleted by the retention job).
 */
export function getApplicationDetail(db: Db, actor: Actor, input: { applicationId: string; orderNo?: string; purpose?: Extract<AccessPurpose, 'detail_view' | 'assist_view'> } & PaidOnlyOption): Promise<ApplicationDetail> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (input.orderNo && input.orderNo !== order.publicNo) refuse('not_found', { what: 'application' });
    staffPaidGate(ctx, actor, order, input.paidOnly);
    const key = await dataKey(ctx, order);
    const run = await latestRun(ctx, app.id);
    const docs = await ctx.tx.select().from(documents).where(eq(documents.applicationId, app.id)).orderBy(documents.createdAt);
    const [req] = await ctx.tx.select().from(infoRequests).where(and(eq(infoRequests.applicationId, app.id), isNull(infoRequests.resolvedAt)));
    const [dec] = app.decisionId ? await ctx.tx.select().from(decisions).where(eq(decisions.id, app.decisionId)) : [];
    const [decReason] = dec ? await ctx.tx.select({ reason: decisionReasons.reason }).from(decisionReasons).where(eq(decisionReasons.decisionId, dec.id)) : [];
    const [snap] = await ctx.tx.select().from(priceSnapshots).where(and(eq(priceSnapshots.orderId, order.id), isNull(priceSnapshots.supersededAt)));
    const opened = await ctx.tx.selectDistinct({ id: accessLog.documentId }).from(accessLog)
      .where(and(eq(accessLog.actorId, actor.id), eq(accessLog.applicationId, app.id), eq(accessLog.purpose, 'document_open')));
    const ov = await overview(ctx, order);
    await logAccess(ctx, actor, input.purpose ?? 'detail_view', { orderId: order.id, applicationId: app.id });
    const answers = await readAnswers(ctx, order, app, key);
    return {
      order: ov, applicationId: app.id, position: app.position, isLead: app.position === 0, status: app.status, statusChangedAt: app.statusChangedAt,
      answersVersion: app.answersVersion, answers, tripAnswers: await readTripAnswers(ctx, order, key),
      checks: run ? {
        runId: run.run.id, applicationId: app.id, trigger: run.run.trigger, answersVersion: run.run.answersVersion, createdAt: run.run.createdAt,
        results: run.results.map(toResultView), failuresWithoutOverride: run.failuresWithoutOverride,
      } : null,
      documents: docs.filter((d) => !d.supersededAt).map(toDocumentView),
      openInfoRequest: req ? { id: req.id, message: req.message, templateKey: req.templateKey, createdAt: req.createdAt, createdBy: req.createdBy ?? 'auto-ready', items: req.items } : null,
      filing: ov.filings.find((f) => f.filingId === app.filingId) ?? null,
      decision: dec ? { decisionId: dec.id, outcome: dec.outcome, governmentReference: dec.govReference, decisionDate: dec.decisionDate, documentId: dec.documentId, recordedBy: dec.recordedBy ?? 'mailbox-watcher', recordedAt: dec.createdAt, reason: decReason?.reason ?? null } : null,
      money: snap ? { governmentFeeMinor: snap.governmentTotalMinor, serviceFeeMinor: snap.serviceTotalMinor, totalMinor: snap.totalMinor, currency: 'ILS' } : null,
      viewerOpened: opened.map((o) => o.id).filter((x): x is string => !!x),
      detailsConfirmation: await detailsConfirmationIn(ctx, order),
      specialCategory: statusOf(configOrNone(ctx, order), answers, (await consentsByApplication(ctx, [app.id])).get(app.id)),
    };
  });
}

async function stepViews(ctx: Ctx, filingId: string, order: OrderRow): Promise<FilingStepView[]> {
  const rows = await ctx.tx.select({ s: filingSteps, name: staff.displayName }).from(filingSteps).leftJoin(staff, eq(staff.id, filingSteps.doneByStaffId))
    .where(eq(filingSteps.filingId, filingId)).orderBy(asc(filingSteps.position));
  const modes = modesOf(rows.map((r) => r.s), await automationContext(ctx, order));
  const firstOpen = rows.find((r, i) => !r.s.doneAt && modeIsWaypoint(modes[i]!))?.s.stepKey;
  return rows.map(({ s, name }, i) => ({
    stepKey: s.stepKey, position: s.position, label: s.label, kind: s.kind, byHand: s.byHand, done: s.doneAt !== null, doneAt: s.doneAt,
    doneByKind: s.doneByKind, doneByStaffId: s.doneByStaffId, doneByName: name, mode: modes[i]!, doneBasis: s.doneBasis, current: s.stepKey === firstOpen,
  }));
}

export interface FilingView {
  order: OrderOverview;
  filingId: string; position: number; unit: 'family' | 'group' | 'person'; governmentReference: string | null;
  governmentReferenceSetAt: Date | null; submittedAt: Date | null;
  steps: FilingStepView[];
  /** Travelers of this filing in order (first = applicant), with decrypted answers for `buildAssistSheet`. */
  travelers: Array<{ applicationId: string; position: number; status: ApplicationStatus; surname: string | null; givenNames: string | null; answers: Answers; documents: DocumentView[]; readyBy: { staffId: string; at: Date } | null }>;
  tripAnswers: Answers;
  /** Government fee due for this filing in the government's own currency, and what the traveler paid for it in ILS. */
  feeDue: { original: Array<{ currency: string; amountMinor: number }>; chargedIlsMinor: number; travelers: number };
  feePayments: Array<{ id: string; amountMinor: number; currency: string; paidAt: Date; cardLabel: string; reference: string | null; receiptDocumentId: string | null; note: string | null; recordedBy: string; recordedByName: string | null }>;
  /** Consent records of the order (key, version, when), to compare with the config's government declarations. */
  consents: Array<{ key: string; version: number; acceptedAt: Date; locale: string }>;
  /** What "mark as submitted" still needs, as refusal codes with the step or traveler concerned. Empty = can submit. */
  missing: Array<{ code: 'special_category_consent_missing' | 'not_ready' | 'checks_stale' | 'step_not_ticked' | 'step_not_by_person' | 'gov_fee_not_recorded' | 'reference_missing'; stepKey?: string; applicationId?: string }>;
}

async function submissionGaps(ctx: Ctx, filingId: string, apps: ApplicationRow[], filing: typeof filings.$inferSelect, order: OrderRow): Promise<FilingView['missing']> {
  const missing: FilingView['missing'] = [];
  // A religion / health answer without the traveler's recorded consent may not be filed (Tal's decision A).
  for (const id of await specialConsentGaps(ctx, configOrNone(ctx, order), order, apps)) missing.push({ code: 'special_category_consent_missing', applicationId: id });
  for (const a of apps) {
    if (a.status !== 'filing') { missing.push({ code: 'not_ready', applicationId: a.id }); continue; }
    // Every traveler of the filing must have been checked against the answers stored now.
    const [o] = await ctx.tx.select({ v: orders.tripAnswersVersion }).from(orders).where(eq(orders.id, a.orderId));
    const run = await latestRun(ctx, a.id);
    if (!run || run.run.answersVersion !== a.answersVersion || run.run.tripAnswersVersion !== o?.v) missing.push({ code: 'checks_stale', applicationId: a.id });
  }
  const steps = await filingStepRows(ctx, filingId);
  const modes = modesOf(steps, await automationContext(ctx, order));
  for (const [i, s] of steps.entries()) {
    // A missing reference is reported as such ("copy the reference" is done by saving it).
    if (!s.doneAt && modes[i] === 'reference' && !filing.govReference?.trim()) continue;
    if (!s.doneAt && modeIsTracked(modes[i]!)) missing.push({ code: 'step_not_ticked', stepKey: s.stepKey });
    else if (s.byHand && s.doneByKind !== 'staff') missing.push({ code: 'step_not_by_person', stepKey: s.stepKey });
  }
  if (steps.some((s) => s.kind === 'payment')) {
    const [p] = await ctx.tx.select({ id: govFeePayments.id }).from(govFeePayments).where(eq(govFeePayments.filingId, filingId)).limit(1);
    if (!p) missing.push({ code: 'gov_fee_not_recorded', stepKey: steps.find((s) => s.kind === 'payment')!.stepKey });
  }
  if (!filing.govReference?.trim()) missing.push({ code: 'reference_missing' });
  return missing;
}

async function loadFiling(ctx: Ctx, filingId: string) {
  const [peek] = await ctx.tx.select().from(filings).where(eq(filings.id, needUuid(filingId, 'filingId')));
  if (!peek) return refuse('not_found', { what: 'filing' });
  const order = await loadOrder(ctx, { orderId: peek.orderId });
  const [filing] = await ctx.tx.select().from(filings).where(eq(filings.id, filingId)).for('update');
  const apps = await ctx.tx.select().from(applications).where(eq(applications.filingId, filingId)).orderBy(applications.position).for('update');
  return { filing: filing!, order, apps };
}

/**
 * One filing for the submission and assist panels: steps, reference, fee due and paid, travelers with
 * decrypted answers, consents, and what is still missing before "mark as submitted".
 * Writes one access_log row per traveler (`purpose`, default `assist_view`).
 * Staff, or the automatic filer (`FILER_ID`).
 * Refusals: staff_required, mfa_required, not_found, order_purged.
 */
export function getFiling(db: Db, actor: Actor, input: { filingId: string; purpose?: Extract<AccessPurpose, 'detail_view' | 'assist_view'> } & PaidOnlyOption): Promise<FilingView> {
  return inTx(db, async (ctx) => {
    await requireStaffOrFiler(ctx, actor);
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    const key = await dataKey(ctx, order);
    const ids = apps.map((a) => a.id);
    // Steps the traveler's consent covers complete once everyone in the filing is ready to submit.
    if (!filing.submittedAt && order.paidAt && apps.length && apps.every((a) => a.status === 'filing')) await syncAutomaticSteps(ctx, actor, order, filing);
    const docs = ids.length ? await ctx.tx.select().from(documents).where(and(inArray(documents.applicationId, ids), isNull(documents.supersededAt))).orderBy(documents.createdAt) : [];
    const lines = ids.length
      ? await ctx.tx.select({ l: orderLines }).from(orderLines).innerJoin(priceSnapshots, eq(priceSnapshots.id, orderLines.priceSnapshotId))
          .where(and(inArray(orderLines.applicationId, ids), eq(orderLines.kind, 'government_fee'), isNull(priceSnapshots.supersededAt)))
      : [];
    const orig = new Map<string, number>();
    for (const { l } of lines) orig.set(l.originalCurrency, (orig.get(l.originalCurrency) ?? 0) + l.originalAmountMinor);
    const pays = await ctx.tx.select({ p: govFeePayments, name: staff.displayName }).from(govFeePayments).leftJoin(staff, eq(staff.id, govFeePayments.recordedBy)).where(eq(govFeePayments.filingId, filing.id)).orderBy(govFeePayments.createdAt);
    const cons = await ctx.tx.select().from(consents).where(eq(consents.orderId, order.id));
    const ready = ids.length
      ? await ctx.tx.select().from(activityLog).where(and(inArray(activityLog.applicationId, ids), eq(activityLog.action, 'status.markReady'))).orderBy(desc(activityLog.seq))
      : [];
    const travelers: FilingView['travelers'] = [];
    for (const a of apps) {
      const r = ready.find((x) => x.applicationId === a.id);
      travelers.push({
        applicationId: a.id, position: a.position, status: a.status, surname: a.surname, givenNames: a.givenNames, answers: await readAnswers(ctx, order, a, key),
        documents: docs.filter((d) => d.applicationId === a.id).map(toDocumentView), readyBy: r && a.status !== 'draft' && a.status !== 'paid' && a.status !== 'needs_fixes' ? { staffId: r.actorId, at: r.at } : null,
      });
      await logAccess(ctx, actor, input.purpose ?? 'assist_view', { orderId: order.id, applicationId: a.id });
    }
    return {
      order: await overview(ctx, order), filingId: filing.id, position: filing.position, unit: filing.unit, governmentReference: filing.govReference,
      governmentReferenceSetAt: filing.govReferenceSetAt, submittedAt: filing.submittedAt, steps: await stepViews(ctx, filing.id, order), travelers,
      tripAnswers: await readTripAnswers(ctx, order, key),
      feeDue: { original: [...orig].map(([currency, amountMinor]) => ({ currency, amountMinor })), chargedIlsMinor: lines.reduce((a, { l }) => a + l.amountMinor, 0), travelers: apps.length },
      feePayments: pays.map(({ p, name }) => ({ id: p.id, amountMinor: p.amountMinor, currency: p.currency, paidAt: p.paidAt, cardLabel: p.cardLabel, reference: p.reference, receiptDocumentId: p.receiptDocumentId, note: p.note, recordedBy: p.recordedBy, recordedByName: name })),
      consents: cons.map((c) => ({ key: c.declarationKey, version: c.version, acceptedAt: c.acceptedAt, locale: c.locale })),
      missing: filing.submittedAt ? [] : await submissionGaps(ctx, filing.id, apps, filing, order),
    };
  });
}

// ---------------------------------------------------------------- automatic filing (Tal 2026-12-05)

/**
 * Filings the automatic filer should start: paid, not submitted, of `countryCode`, every traveler ready to
 * submit, no step ticked by a person, and never started automatically before. Ids only. Automatic filer or staff.
 */
export function listFilingsToFile(db: Db, actor: Actor, input: { countryCode: string }): Promise<string[]> {
  return inTx(db, async (ctx) => {
    await requireStaffOrFiler(ctx, actor);
    const rows = await ctx.tx.select({ id: filings.id }).from(filings).innerJoin(orders, eq(orders.id, filings.orderId))
      .where(and(eq(orders.countryCode, input.countryCode), sql`${orders.paidAt} IS NOT NULL`, isNull(filings.submittedAt), isNull(filings.govReference),
        sql`NOT EXISTS (SELECT 1 FROM ${activityLog} WHERE ${activityLog.filingId} = ${filings.id} AND ${activityLog.action} = 'filing.auto_run_started')`,
        sql`NOT EXISTS (SELECT 1 FROM ${applications} WHERE ${applications.filingId} = ${filings.id} AND ${applications.status} <> 'filing')`,
        sql`EXISTS (SELECT 1 FROM ${applications} WHERE ${applications.filingId} = ${filings.id})`,
        sql`NOT EXISTS (SELECT 1 FROM ${filingSteps} WHERE ${filingSteps.filingId} = ${filings.id} AND ${filingSteps.doneByKind} = 'staff')`))
      .orderBy(asc(filings.createdAt));
    return rows.map((r) => r.id);
  });
}

/**
 * Records that the automatic filer starts a browser run on this filing, once ever (a restart of the back office
 * never files the same travelers on the portal twice). Refused when the filing is not ready, already submitted,
 * has a reference, a person already ticked a step of it, or a run was started before.
 * Refusals: staff_required, not_found, order_not_paid, filing_submitted, not_ready, auto_run_started, filing_in_hand.
 */
export function startAutoFiling(db: Db, actor: Actor, input: { filingId: string }): Promise<{ started: true }> {
  return inTx(db, async (ctx) => {
    await requireStaffOrFiler(ctx, actor);
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    if (!order.paidAt) refuse('order_not_paid');
    if (filing.submittedAt) refuse('filing_submitted');
    const notReady = apps.find((a) => a.status !== 'filing');
    if (!apps.length || notReady) refuse('not_ready', { applicationId: notReady?.id ?? null });
    const [before] = await ctx.tx.select({ id: activityLog.id }).from(activityLog).where(and(eq(activityLog.filingId, filing.id), eq(activityLog.action, 'filing.auto_run_started'))).limit(1);
    if (before) refuse('auto_run_started');
    const steps = await filingStepRows(ctx, filing.id, true);
    if (filing.govReference || steps.some((s) => s.doneAt && s.doneByKind === 'staff')) refuse('filing_in_hand');
    await logActivity(ctx, actor, { action: 'filing.auto_run_started', orderId: order.id, filingId: filing.id, meta: {} });
    return { started: true };
  });
}

export const LIVE_VIEW_EVENTS = ['opened', 'closed'] as const;
export type LiveViewEvent = (typeof LIVE_VIEW_EVENTS)[number];

/**
 * Tal 2026-12-12: a staff member opened or closed the live view of the filing browser's CAPTCHA page (the back
 * office's "Solve from phone" page), recorded as `filing.live_view_<event>` with no meta. Nothing of the page is
 * stored: no picture, no position of a tap. Staff. Refusals: staff_required, mfa_required, invalid_input, not_found.
 */
export function recordLiveView(db: Db, actor: Actor, input: { filingId: string; event: LiveViewEvent }): Promise<{ activityId: string; action: string }> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    if (!(LIVE_VIEW_EVENTS as readonly string[]).includes(input.event)) refuse('invalid_input', { field: 'event' });
    const [filing] = await ctx.tx.select({ id: filings.id, orderId: filings.orderId }).from(filings).where(eq(filings.id, needUuid(input.filingId, 'filingId')));
    if (!filing) return refuse('not_found', { what: 'filing' });
    const action = `filing.live_view_${input.event}`;
    const [r] = await ctx.tx.insert(activityLog).values({ at: ctx.now, actorKind: actor.kind, actorId: actor.id, action, orderId: filing.orderId, filingId: filing.id, meta: {} }).returning({ id: activityLog.id });
    return { activityId: r!.id, action };
  });
}

export interface FilingOrderRef {
  filingId: string; position: number; unit: 'family' | 'group' | 'person'; submittedAt: Date | null;
  orderId: string; orderNo: string; countryCode: string;
}

/**
 * Which order a filing belongs to, for a page that has only the filing id (the assist pop-out). Ids and the
 * order number only: no names, no answers, so no access-log entry and no locks. Paid orders only (an unpaid
 * order has no filings; anything else is `not_found`). Refusals: staff_required, mfa_required, not_found.
 */
export function getFilingOrder(db: Db, actor: Actor, input: { filingId: string }): Promise<FilingOrderRef> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const [row] = await ctx.tx.select({ f: filings, orderNo: orders.publicNo, countryCode: orders.countryCode, paidAt: orders.paidAt })
      .from(filings).innerJoin(orders, eq(orders.id, filings.orderId)).where(eq(filings.id, needUuid(input.filingId, 'filingId')));
    if (!row) return refuse('not_found', { what: 'filing' });
    staffPaidGate(ctx, actor, row, true);
    return { filingId: row.f.id, position: row.f.position, unit: row.f.unit, submittedAt: row.f.submittedAt, orderId: row.f.orderId, orderNo: row.orderNo, countryCode: row.countryCode };
  });
}

export interface ActivityEntry {
  source: 'activity' | 'access';
  id: string; at: Date; actorKind: 'traveler' | 'staff' | 'system'; actorId: string; actorName: string | null;
  /** Activity: the action (`status.markReady`, `answers.saved`, ...). Access: `access.<purpose>`. */
  action: string;
  applicationId: string | null; filingId: string | null; documentId: string | null;
  fromStatus: string | null; toStatus: string | null;
  /** Names of fields that changed. Never values. */
  fields: string[];
  meta: Record<string, unknown>;
}

/**
 * Activity and access entries of one order merged, newest first. No passport values exist in either log.
 * `filter`: `all` (default), `activity`, `access`. `before` + `limit` page backwards in time.
 * Refusals: staff_required, mfa_required, not_found.
 */
export function listActivity(db: Db, actor: Actor, input: { orderId: string; applicationId?: string; filter?: 'all' | 'activity' | 'access'; before?: Date; limit?: number } & PaidOnlyOption): Promise<ActivityEntry[]> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    if (input.limit != null && (!Number.isInteger(input.limit) || input.limit < 1)) refuse('invalid_input', { field: 'limit' });
    if (input.applicationId != null) needUuid(input.applicationId, 'applicationId');
    if (input.before != null && (!(input.before instanceof Date) || Number.isNaN(input.before.getTime()))) refuse('invalid_input', { field: 'before' });
    const limit = Math.min(input.limit ?? 100, 500);
    const filter = input.filter ?? 'all';
    const names = new Map((await ctx.tx.select({ id: staff.id, n: staff.displayName }).from(staff)).map((s) => [s.id, s.n]));
    const out: ActivityEntry[] = [];
    if (filter !== 'access') {
      const rows = await ctx.tx.select().from(activityLog).where(and(
        eq(activityLog.orderId, order.id), input.applicationId ? eq(activityLog.applicationId, input.applicationId) : undefined,
        input.before ? sql`${activityLog.at} < ${input.before}` : undefined)).orderBy(desc(activityLog.at), desc(activityLog.seq)).limit(limit);
      for (const r of rows) out.push({ source: 'activity', id: r.id, at: r.at, actorKind: r.actorKind, actorId: r.actorId, actorName: names.get(r.actorId) ?? null, action: r.action, applicationId: r.applicationId, filingId: r.filingId, documentId: null, fromStatus: r.fromStatus, toStatus: r.toStatus, fields: r.fields, meta: r.meta });
    }
    if (filter !== 'activity') {
      const rows = await ctx.tx.select().from(accessLog).where(and(
        eq(accessLog.orderId, order.id), input.applicationId ? eq(accessLog.applicationId, input.applicationId) : undefined,
        input.before ? sql`${accessLog.at} < ${input.before}` : undefined)).orderBy(desc(accessLog.at)).limit(limit);
      for (const r of rows) out.push({ source: 'access', id: r.id, at: r.at, actorKind: r.actorKind, actorId: r.actorId, actorName: names.get(r.actorId) ?? null, action: `access.${r.purpose}`, applicationId: r.applicationId, filingId: null, documentId: r.documentId, fromStatus: null, toStatus: null, fields: [], meta: {} });
    }
    return out.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, limit);
  });
}

// ---------------------------------------------------------------- info requests

export interface InfoRequestInput {
  applicationId: string;
  /** What the traveler must replace: config field keys and/or document kinds. */
  items: Array<{ type: 'field' | 'document'; key: string }>;
  /** Free text from the agent. Shown to the traveler after sign-in only; never emailed. */
  message: string;
  templateKey?: string;
}
export interface InfoRequestPreview {
  /** English labels of the requested items from the country config. Safe for the email. */
  labels: string[];
  items: Array<{ type: 'field' | 'document'; key: string; label: string }>;
  message: string;
  templateKey: string | null;
}

async function buildInfoRequest(ctx: Ctx, order: OrderRow, input: InfoRequestInput): Promise<InfoRequestPreview> {
  const config = configFor(ctx, order);
  const message = (input.message ?? '').trim();
  if (message.length > 2000) refuse('invalid_input', { field: 'message' });
  if (!Array.isArray(input.items) || input.items.length === 0) refuse('invalid_input', { field: 'items' });
  const items = input.items.map((i) => {
    const label = i.type === 'field' ? config.fields.find((f) => f.key === i.key)?.label.en : i.type === 'document' ? config.documents.find((d) => d.kind === i.key)?.label.en : undefined;
    if (!label) return refuse(i.type === 'document' ? 'unknown_document_kind' : 'unknown_field', { key: i.key });
    return { type: i.type, key: i.key, label };
  });
  if (new Set(items.map((i) => `${i.type}:${i.key}`)).size !== items.length) refuse('invalid_input', { field: 'items' });
  if (input.templateKey && !config.content.infoRequestTemplates.some((t) => t.key === input.templateKey)) refuse('invalid_input', { field: 'templateKey' });
  refuseSensitiveText(ctx, message, await knownSensitive(ctx, order), 'message');
  return { labels: items.map((i) => i.label), items, message, templateKey: input.templateKey ?? null };
}

/**
 * Validate an info request exactly as `requestInfo` would (including the passport-data refusal) and return
 * what the traveler will see. Writes nothing.
 * Refusals: as `requestInfo` except the status ones.
 */
export function previewInfoRequest(db: Db, actor: Actor, input: InfoRequestInput): Promise<InfoRequestPreview> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const { order } = await loadApplication(ctx, input.applicationId);
    return buildInfoRequest(ctx, order, input);
  });
}

/**
 * Ask the traveler to fix something: creates the fix request, moves the application to needs_fixes (from paid,
 * filing, or, when the government asked for a correction, submitted or in_process), pauses the promise clock
 * while our own filing is still open, and queues the `info.requested` event.
 * The event payload carries the item labels for the action-needed email, never the message.
 * Refusals: staff_required, mfa_required, not_found, illegal_transition, order_not_paid, info_request_open,
 * unknown_field, unknown_document_kind, invalid_input,
 * sensitive_data_in_text ({ field: 'message', matches: [{ kind, index, length }] }) when the message holds a
 * passport number or date of birth (of any traveler in the order, or anything shaped like one).
 */
export function requestInfo(db: Db, actor: Actor, input: InfoRequestInput): Promise<{ infoRequestId: string; status: ApplicationStatus; labels: string[] }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (!order.paidAt) refuse('order_not_paid');
    if (app.status !== 'paid' && app.status !== 'filing' && app.status !== 'submitted' && app.status !== 'in_process') refuse('illegal_transition', { status: app.status });
    const built = await buildInfoRequest(ctx, order, input);
    const wasFiled = app.status === 'submitted' || app.status === 'in_process';
    const r = await openFixRequest(ctx, actor, order, app, built, { staffId: me.id });
    // The fix request is the answer to these flags.
    await settleAttentionIn(ctx, actor, { applicationId: app.id }, ['checks_failed'], 'A fix request was sent to the customer.');
    if (wasFiled && app.filingId) await settleAttentionIn(ctx, actor, { filingId: app.filingId }, ['government_correction'], 'A fix request was sent to the customer.');
    return { infoRequestId: r.infoRequestId, status: r.status, labels: built.labels };
  });
}

/**
 * The traveler says the requested items are fixed: needs_fixes → paid, and from there the checks decide at once
 * (a pass goes to filing with no staff action). Refused until every requested item was replaced (by
 * `saveAnswers` / `saveTripAnswers` / `registerDocument`). Re-runs the checks, closes the request and resumes
 * the promise clock once no traveler of the order is waiting.
 * When the request had already been filed (the government asked for the correction), a "needs attention" task
 * asks a worker to send the correction on the portal: no portal's correction pages are mapped yet.
 * Refusals: traveler_required, not_found, illegal_transition, no_open_info_request,
 * info_items_not_replaced ({ items }).
 */
export function resolveInfo(db: Db, actor: Actor, input: { applicationId: string } | { infoRequestId: string }): Promise<{ status: ApplicationStatus; failuresWithoutOverride: number }> {
  return inTx(db, async (ctx) => {
    let applicationId = 'applicationId' in input ? input.applicationId : null;
    if (!applicationId) {
      const [r] = await ctx.tx.select({ applicationId: infoRequests.applicationId }).from(infoRequests).where(eq(infoRequests.id, needUuid((input as { infoRequestId: string }).infoRequestId, 'infoRequestId')));
      if (!r) return refuse('not_found', { what: 'info_request' });
      applicationId = r.applicationId;
    }
    const { app, order } = await loadApplication(ctx, applicationId);
    requireOwner(actor, order);
    if (app.status !== 'needs_fixes') refuse('illegal_transition', { status: app.status });
    const [open] = await ctx.tx.select().from(infoRequests).where(and(eq(infoRequests.applicationId, app.id), isNull(infoRequests.resolvedAt))).for('update');
    if (!open) return refuse('no_open_info_request');
    const left = open.items.filter((i) => !i.replacedAt);
    if (left.length) refuse('info_items_not_replaced', { items: left.map((i) => ({ type: i.type, key: i.key })) });
    const run = await runChecksIn(ctx, actor, order, app, 'info_resolved');
    const t = await applyTransition(ctx, actor, order, app, 'travelerResolved', { checksRerun: true });
    await ctx.tx.update(infoRequests).set({ resolvedAt: ctx.now }).where(eq(infoRequests.id, open.id));
    const [waiting] = await ctx.tx.select({ id: applications.id }).from(applications).where(and(eq(applications.orderId, order.id), eq(applications.status, 'needs_fixes'), ne(applications.id, app.id))).limit(1);
    if (!waiting && order.promisePausedAt && order.promiseDeadlineAt && order.hardDeadlineAt) {
      const r = resumePromise({ remainingMs: Number(order.promiseRemainingMs ?? 0), previousPromiseDeadlineAt: order.promiseDeadlineAt, hardDeadlineAt: order.hardDeadlineAt, now: ctx.now });
      await ctx.tx.update(orders).set({ promisePausedAt: null, promiseRemainingMs: null, promiseDeadlineAt: r.promiseDeadlineAt, filingDeadlineAt: r.filingDeadlineAt }).where(eq(orders.id, order.id));
      order.promisePausedAt = null;
    }
    await logActivity(ctx, actor, { action: 'info.resolved', orderId: order.id, applicationId: app.id, meta: { infoRequestId: open.id } });
    const moved = await settleAfterChecks(ctx, order, app.id, run);
    if (moved === 'filing' && (open.fromStatus === 'submitted' || open.fromStatus === 'in_process') && app.filingId)
      await raiseAttentionIn(ctx, actor, { kind: 'resubmit_correction', orderId: order.id, applicationId: app.id, filingId: app.filingId, basis: `info:${open.id}`, detail: 'The customer fixed what the government asked for. Send the correction on the portal, then mark the filing as submitted.' });
    return { status: moved ?? t.to, failuresWithoutOverride: run.failuresWithoutOverride };
  });
}

/**
 * Staff fallback for the automatic step: paid → filing (after an admin overrode a failed check, or when the
 * automatic move is switched off).
 * Refusals: staff_required, mfa_required, not_found, illegal_transition, order_not_paid, no_check_run,
 * check_failures (a failure in the latest run has no admin override).
 */
export function markReady(db: Db, actor: Actor, input: { applicationId: string }): Promise<{ status: ApplicationStatus }> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const { app, order } = await loadApplication(ctx, input.applicationId);
    const to = (await applyTransition(ctx, actor, order, app, 'markReady')).to;
    await settleAttentionIn(ctx, actor, { applicationId: app.id }, ['checks_failed'], 'Staff moved the request to filing.');
    return { status: to };
  });
}

// ---------------------------------------------------------------- filing checklist

/** A government reference that is really a traveler's passport number (a paste mistake) would leak into search, logs and emails. */
async function refuseReferenceIsPassport(ctx: Ctx, order: OrderRow, reference: string): Promise<void> {
  if (/[\u0000-\u001f\u007f]/.test(reference)) refuse('invalid_input', { field: 'reference' });
  const known = await knownSensitive(ctx, order);
  // Equal to a passport number, or holding one (or a date of birth) inside it.
  if (findSensitiveInText(reference, known, { shapes: false, referenceYear: ctx.now.getUTCFullYear() }).length) refuse('reference_is_passport_number');
}

/** One at a time per country and reference, so two filings cannot both pass the duplicate check (review N6). */
const lockReference = (ctx: Ctx, countryCode: string, reference: string) =>
  ctx.tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`govref:${countryCode}:${referenceIndex(ctx, reference)}`}, 0))`);

async function tickStep(ctx: Ctx, actor: Actor, order: OrderRow, filingId: string, stepKey: string, staffId: string | null, basis: string | null = null): Promise<void> {
  const steps = await filingStepRows(ctx, filingId, true);
  const modes = modesOf(steps, await automationContext(ctx, order));
  const step = steps.find((s) => s.stepKey === stepKey) ?? refuse('step_not_found', { stepKey });
  if (step.doneAt) return;
  // Only person and mailbox steps are waited on in order; consent and guide steps never hold the list up.
  const firstOpen = steps.find((s, i) => !s.doneAt && modeIsWaypoint(modes[i]!));
  if (firstOpen?.stepKey !== stepKey) refuse('step_out_of_order', { stepKey, currentStepKey: firstOpen?.stepKey ?? null });
  // A by-hand step is ticked by a person in a staff session. Nothing else can tick it (the table has a CHECK too).
  if (step.byHand && (actor.kind !== 'staff' || !staffId)) refuse('staff_required', { stepKey });
  const byStaff = actor.kind === 'staff' && !basis;
  await ctx.tx.update(filingSteps).set({ doneAt: ctx.now, doneByKind: byStaff ? 'staff' : 'system', doneByStaffId: byStaff ? staffId : null, doneBasis: basis }).where(eq(filingSteps.id, step.id));
}

/**
 * Tick one step of a filing's checklist, or undo the most recent tick (`undo: true`).
 * Steps are ticked in order: only the first open step can be ticked. By-hand steps (CAPTCHA, terms,
 * declaration, emailed link, one-time code, review, final submit) need a staff actor with a second factor;
 * a system actor (a future filler token) can only tick steps that are not by hand. The payment step is ticked
 * by `recordGovFeePayment`, not here. Every tick and undo is its own activity-log entry.
 * Refusals: staff_required, mfa_required, not_found, step_not_found, step_out_of_order ({ currentStepKey }),
 * use_record_gov_fee_payment, filing_submitted, order_not_paid, not_ready ({ applicationId }) when a traveler of
 * the filing is not filing.
 */
export function tickFilingStep(db: Db, actor: Actor, input: { filingId: string; stepKey: string; undo?: boolean }): Promise<{ steps: FilingStepView[] }> {
  return inTx(db, async (ctx) => {
    const me = actor.kind === 'staff' ? await requireStaff(ctx, actor) : null;
    if (actor.kind === 'traveler') refuse('staff_required');
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    if (!order.paidAt) refuse('order_not_paid');
    if (filing.submittedAt) refuse('filing_submitted');
    const notReady = apps.find((a) => a.status !== 'filing');
    if (notReady) refuse('not_ready', { applicationId: notReady.id });
    const steps = await filingStepRows(ctx, filing.id, true);
    const modes = modesOf(steps, await automationContext(ctx, order));
    const index = steps.findIndex((s) => s.stepKey === input.stepKey);
    if (index < 0) refuse('step_not_found', { stepKey: input.stepKey });
    const step = steps[index]!;
    const mode = modes[index]!;
    // Consent, reference, with-payment and guide steps are not ticked here (Tal 2026-12-03).
    if (mode === 'consent') refuse('step_from_consent', { stepKey: step.stepKey });
    if (mode === 'reference') refuse('use_set_government_reference', { stepKey: step.stepKey });
    if (mode === 'withPayment') refuse('use_record_gov_fee_payment', { stepKey: step.stepKey });
    if (mode === 'guide') refuse('step_not_tracked', { stepKey: step.stepKey });
    if (input.undo) {
      if (!me) refuse('staff_required');
      // Only a person's own tick, and only the latest one of the waited-on steps.
      const lastDone = [...steps].reverse().find((s) => s.doneAt && modeIsWaypoint(modes[steps.indexOf(s)]!));
      if (!step.doneAt || lastDone?.stepKey !== step.stepKey || step.doneByKind !== 'staff') refuse('step_out_of_order', { stepKey: step.stepKey, currentStepKey: lastDone?.stepKey ?? null });
      await ctx.tx.update(filingSteps).set({ doneAt: null, doneByKind: null, doneByStaffId: null, doneBasis: null }).where(eq(filingSteps.id, step.id));
      await logActivity(ctx, actor, { action: 'filing.step_undone', orderId: order.id, filingId: filing.id, meta: { stepKey: step.stepKey, kind: step.kind, byHand: step.byHand } });
    } else {
      if (step.kind === 'payment' && !step.doneAt) refuse('use_record_gov_fee_payment', { stepKey: step.stepKey });
      const was = step.doneAt;
      await tickStep(ctx, actor, order, filing.id, step.stepKey, me?.id ?? null);
      if (!was) await logActivity(ctx, actor, { action: 'filing.step_ticked', orderId: order.id, filingId: filing.id, meta: { stepKey: step.stepKey, kind: step.kind, byHand: step.byHand } });
    }
    return { steps: await stepViews(ctx, filing.id, order) };
  });
}

/**
 * Complete an emailed-link or one-time-code step from a message the back office read in the agency mailbox
 * (Tal 2026-12-03: the traveler's `agencyMailbox` consent covers it). Recorded as done by the system with
 * `mailbox:<messageId>` as the basis; one message completes one step, ever (unique index). The code or link
 * itself is never stored. The caller is a staff session (the page that read the mailbox) or the automatic filer.
 * Refusals: staff_required, mfa_required, not_found, order_not_paid, filing_submitted, not_ready,
 * step_not_found, step_not_mailbox, step_out_of_order ({ currentStepKey }), invalid_input (messageId),
 * mailbox_message_used.
 */
export function completeMailboxStep(db: Db, actor: Actor, input: { filingId: string; stepKey: string; messageId: string }): Promise<{ steps: FilingStepView[] }> {
  return inTx(db, async (ctx) => {
    await requireStaffOrFiler(ctx, actor);
    const messageId = (input.messageId ?? '').trim();
    if (!messageId || messageId.length > 900 || /[\u0000-\u001f\u007f]/.test(messageId)) refuse('invalid_input', { field: 'messageId' });
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    if (!order.paidAt) refuse('order_not_paid');
    if (filing.submittedAt) refuse('filing_submitted');
    const notReady = apps.find((a) => a.status !== 'filing');
    if (notReady) refuse('not_ready', { applicationId: notReady.id });
    const steps = await filingStepRows(ctx, filing.id, true);
    const modes = modesOf(steps, await automationContext(ctx, order));
    const index = steps.findIndex((s) => s.stepKey === input.stepKey);
    if (index < 0) refuse('step_not_found', { stepKey: input.stepKey });
    if (modes[index] !== 'mailbox') refuse('step_not_mailbox', { stepKey: input.stepKey });
    const basis = `mailbox:${messageId}`;
    const [used] = await ctx.tx.select({ id: filingSteps.id }).from(filingSteps).where(eq(filingSteps.doneBasis, basis)).limit(1);
    if (used) refuse('mailbox_message_used');
    const step = steps[index]!;
    if (!step.doneAt) {
      await tickStep(ctx, actor, order, filing.id, step.stepKey, null, basis);
      await logActivity(ctx, actor, { action: 'filing.step_from_mailbox', orderId: order.id, filingId: filing.id, meta: { stepKey: step.stepKey, kind: step.kind } });
    }
    return { steps: await stepViews(ctx, filing.id, order) };
  });
}

/**
 * Save the reference the government portal gave for this filing (leading and trailing spaces removed, inner
 * characters kept exactly). Can be changed until the filing is submitted.
 * Refusals: staff_required, mfa_required, not_found, filing_submitted, reference_missing (empty),
 * reference_duplicate ({ orderNo }) when another filing of the same country already has it,
 * reference_is_passport_number when it equals the passport number of a traveler in the order.
 */
export function setGovernmentReference(db: Db, actor: Actor, input: { filingId: string; reference: string }): Promise<{ reference: string }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const { filing, order } = await loadFiling(ctx, input.filingId);
    if (filing.submittedAt) refuse('filing_submitted');
    const reference = (input.reference ?? '').trim();
    if (!reference) refuse('reference_missing');
    if (reference.length > 100) refuse('invalid_input', { field: 'reference' });
    await refuseReferenceIsPassport(ctx, order, reference);
    await lockReference(ctx, order.countryCode, reference);
    const [dup] = await ctx.tx.select({ orderNo: orders.publicNo }).from(filings).innerJoin(orders, eq(orders.id, filings.orderId))
      .where(and(eq(filings.govReferenceHmac, referenceIndex(ctx, reference)), eq(orders.countryCode, order.countryCode), ne(filings.id, filing.id))).limit(1);
    if (dup) refuse('reference_duplicate', { orderNo: dup.orderNo });
    await ctx.tx.update(filings).set({ govReference: reference, govReferenceHmac: referenceIndex(ctx, reference), govReferenceSetBy: me.id, govReferenceSetAt: ctx.now }).where(eq(filings.id, filing.id));
    // The reference itself is not personal data, but it is kept out of the log all the same.
    await logActivity(ctx, actor, { action: 'filing.reference_set', orderId: order.id, filingId: filing.id, fields: ['govReference'], meta: { changed: filing.govReference !== null } });
    // "Copy the reference into the filing" is done by saving it.
    if (order.paidAt) await syncAutomaticSteps(ctx, actor, order, { id: filing.id, govReference: reference, govReferenceSetBy: me.id });
    return { reference };
  });
}

/**
 * Record the government fee paid on the company card for this filing, and tick the filing's payment step
 * (when the config has one) in the same transaction. `cardLabel` is a label such as "Company card ending 4821";
 * card numbers are refused. A zero amount records "the portal asked for no payment".
 * Refusals: staff_required, mfa_required, not_found, filing_submitted, not_ready, invalid_input,
 * step_out_of_order (the payment step is not the current step), sensitive_data_in_text (note).
 */
export function recordGovFeePayment(db: Db, actor: Actor, input: {
  filingId: string; amountMinor: number; currency: string; cardLabel: string; paidAt?: Date; portalRef?: string; receiptDocumentId?: string; note?: string;
}): Promise<{ govFeePaymentId: string; steps: FilingStepView[] }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    if (!order.paidAt) refuse('order_not_paid');
    if (filing.submittedAt) refuse('filing_submitted');
    if (!Number.isInteger(input.amountMinor) || input.amountMinor < 0) refuse('invalid_input', { field: 'amountMinor' });
    if (!/^[A-Z]{3}$/.test(input.currency ?? '')) refuse('invalid_input', { field: 'currency' });
    const cardLabel = (input.cardLabel ?? '').trim();
    if (!cardLabel || /\d{7,}/.test(cardLabel.replace(/[\s-]/g, ''))) refuse('invalid_input', { field: 'cardLabel' });
    const paidAt = input.paidAt ?? ctx.now;
    if (!(paidAt instanceof Date) || Number.isNaN(paidAt.getTime()) || paidAt.getTime() > ctx.now.getTime() + 5 * 60_000) refuse('invalid_input', { field: 'paidAt' });
    if (cardLabel.length > 80 || (input.portalRef ?? '').length > 200 || (input.note ?? '').length > 1000) refuse('invalid_input', { field: 'note' });
    const known = await knownSensitive(ctx, order);
    refuseSensitiveText(ctx, input.note, known, 'note');
    refuseSensitiveText(ctx, cardLabel, known, 'cardLabel', { shapes: false });
    refuseSensitiveText(ctx, input.portalRef, known, 'portalRef', { shapes: false });
    if (input.receiptDocumentId) {
      const [doc] = await ctx.tx.select().from(documents).where(and(eq(documents.id, needUuid(input.receiptDocumentId, 'receiptDocumentId')), eq(documents.orderId, order.id)));
      if (!doc) refuse('not_found', { what: 'document' });
    }
    const steps = await filingStepRows(ctx, filing.id);
    const payStep = steps.find((s) => s.kind === 'payment' && !s.doneAt);
    if (payStep) {
      const notReady = apps.find((a) => a.status !== 'filing');
      if (notReady) refuse('not_ready', { applicationId: notReady.id });
    }
    const [p] = await ctx.tx.insert(govFeePayments).values({
      filingId: filing.id, amountMinor: input.amountMinor, currency: input.currency, paidAt, cardLabel, reference: input.portalRef?.trim() || null,
      receiptDocumentId: input.receiptDocumentId ?? null, note: input.note?.trim() || null, recordedBy: me.id, createdAt: ctx.now,
    }).returning();
    if (payStep) await tickStep(ctx, actor, order, filing.id, payStep.stepKey, me.id);
    // The bank's code after the payment is part of paying.
    const withPayment = payStep ? await completeWithPayment(ctx, order, filing.id, me.id) : [];
    await logActivity(ctx, actor, { action: 'filing.gov_fee_recorded', orderId: order.id, filingId: filing.id, meta: { govFeePaymentId: p!.id, amountMinor: input.amountMinor, currency: input.currency, stepTicked: payStep?.stepKey ?? null, withPayment } });
    return { govFeePaymentId: p!.id, steps: await stepViews(ctx, filing.id, order) };
  });
}

/**
 * Mark a filing as submitted: every application in it goes filing → submitted in one transaction,
 * the government reference is copied onto each application, and the `filing.submitted` event is queued.
 * The server checks everything again, whatever the page believed.
 * Refusals: staff_required, mfa_required, not_found, filing_submitted, not_ready ({ applicationId }),
 * step_not_ticked ({ stepKey, label }), step_not_by_person ({ stepKey, label }), gov_fee_not_recorded,
 * reference_missing, reference_duplicate ({ orderNo }), conflict, special_category_consent_missing ({ applicationId }: a religion or
 * health answer is stored for a traveler who has no recorded consent; checked first).
 */
export function markSubmitted(db: Db, actor: Actor, input: { filingId: string }): Promise<{ applicationIds: string[]; governmentReference: string; submittedAt: Date }> {
  return inTx(db, async (ctx) => {
    // Staff, or the browser run once it read the portal's confirmation (the checks below are the same for both).
    await requireStaffOrFiler(ctx, actor);
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    // A filing that was submitted before is submitted again only for travelers who came back to filing after
    // a correction the government asked for.
    const again = !!filing.submittedAt;
    const pending = again ? apps.filter((a) => a.status === 'filing') : apps;
    if (again && pending.length === 0) refuse('filing_submitted');
    if (pending.length === 0) refuse('conflict');
    if (!again && apps.every((a) => a.status === 'filing')) await syncAutomaticSteps(ctx, actor, order, filing);
    const [gap] = await submissionGaps(ctx, filing.id, pending, filing, order);
    if (gap) {
      const [s] = gap.stepKey ? await ctx.tx.select().from(filingSteps).where(and(eq(filingSteps.filingId, filing.id), eq(filingSteps.stepKey, gap.stepKey))) : [];
      refuse(gap.code, { ...(gap.stepKey ? { stepKey: gap.stepKey, label: s?.label } : {}), ...(gap.applicationId ? { applicationId: gap.applicationId } : {}) });
    }
    // What was checked is what gets filed: every traveler's latest check run must be for the answers and
    // trip answers stored now (review B2). Edits after "filing" already send a traveler back; this is the backstop.
    for (const a of pending) {
      const run = await latestRun(ctx, a.id);
      if (!run || run.run.answersVersion !== a.answersVersion || run.run.tripAnswersVersion !== order.tripAnswersVersion) refuse('checks_stale', { applicationId: a.id });
    }
    await lockReference(ctx, order.countryCode, filing.govReference!);
    const [dup] = await ctx.tx.select({ orderNo: orders.publicNo }).from(filings).innerJoin(orders, eq(orders.id, filings.orderId))
      .where(and(eq(filings.govReference, filing.govReference!), eq(orders.countryCode, order.countryCode), ne(filings.id, filing.id))).limit(1);
    if (dup) refuse('reference_duplicate', { orderNo: dup.orderNo });
    for (const a of pending) await applyTransition(ctx, actor, order, a, 'markSubmitted');
    const submittedAt = filing.submittedAt ?? ctx.now;
    if (!again) await ctx.tx.update(filings).set({ submittedAt: ctx.now }).where(eq(filings.id, filing.id));
    await logActivity(ctx, actor, { action: again ? 'filing.resubmitted' : 'filing.submitted', orderId: order.id, filingId: filing.id, meta: { applications: pending.length } });
    if (!again) await enqueue(ctx, 'filing.submitted', order.id, { orderId: order.id, publicNo: order.publicNo, filingId: filing.id, applicationIds: pending.map((a) => a.id) });
    // Filed: whatever stopped the run on the way no longer needs a person.
    await settleAttentionIn(ctx, actor, { filingId: filing.id }, ['run_stopped', 'resubmit_correction'], 'The filing was submitted.');
    return { applicationIds: pending.map((a) => a.id), governmentReference: filing.govReference!, submittedAt };
  });
}

/**
 * The government confirmed it is processing the filing: every traveler of it goes submitted → in_process.
 * Written by the mailbox watcher from an email of the portal's own sender that names the reference (`basis`
 * `mailbox:<Message-ID>`), or by staff who saw it on the portal (the basis is then their staff id).
 * Travelers of the filing in another status are left alone. No traveler email: My trips shows it.
 * Refusals: staff_required, mfa_required, not_found, illegal_transition (nobody in the filing is `submitted`),
 * invalid_input (basis).
 */
export function acknowledgeFiling(db: Db, actor: Actor, input: { filingId: string; basis?: string }): Promise<{ applicationIds: string[] }> {
  return inTx(db, async (ctx) => {
    const me = actor.kind === 'system' ? null : await requireStaff(ctx, actor);
    const basis = me ? `staff:${me.id}` : (input.basis ?? '').trim();
    if (!basis || basis.length > 1000 || /[\u0000-\u001f\u007f]/.test(basis)) refuse('invalid_input', { field: 'basis' });
    const { filing, order, apps } = await loadFiling(ctx, input.filingId);
    const waiting = apps.filter((a) => a.status === 'submitted');
    if (waiting.length === 0) refuse('illegal_transition', { status: apps[0]?.status ?? null });
    for (const a of waiting) {
      await applyTransition(ctx, actor, order, a, 'acknowledge', { basis });
    }
    await logActivity(ctx, actor, { action: 'filing.in_process', orderId: order.id, filingId: filing.id, meta: { applications: waiting.length, basis: basis.slice(0, 300) } });
    await settleAttentionIn(ctx, actor, { filingId: filing.id }, ['no_news'], 'The government confirmed it is processing the request.');
    return { applicationIds: waiting.map((a) => a.id) };
  });
}

// ---------------------------------------------------------------- decision

export interface RecordDecisionInput {
  applicationId: string;
  outcome: DecisionOutcome;
  /** Reference printed on the government's decision. (`reference` is accepted as an alias.) */
  govReference?: string;
  reference?: string;
  /** `YYYY-MM-DD`, not in the future. */
  decisionDate: string;
  /** The government's file, stored byte for byte with its SHA-256 ... */
  file?: { bytes: Uint8Array; mime: string };
  /** ... or the id of a government document already stored with `registerDocument`. */
  documentId?: string;
  /**
   * Optional, `rejected` only: the reason the government gave, as the agent typed it (1 to 1000 characters).
   * Refused when it holds passport data. Stored in `decision_reasons`, shown in `getApplicationDetail().decision.reason`,
   * never put in the outbox or an email, and deleted by the retention purge.
   */
  reason?: string;
  /** System actor (the mailbox watcher) only: `mailbox:<Message-ID>` of the government's email. */
  basis?: string;
  /** With `basis`: the email itself, stored as handled in the same transaction (never its subject or body). */
  email?: { messageId: string; receivedAt: Date; sender: string; countryCode: string | null; filingId: string };
}

/**
 * Record the government's decision: stores the file (exactly as uploaded, with its SHA-256), inserts the
 * insert-only `decisions` row and moves the application submitted or in_process → approved or rejected, all in one
 * transaction. If anything fails nothing is kept (a file stored by this call is removed again).
 * Queues `decision.recorded` (payload has the outcome and ids, never the file) and sets the deletion date.
 * An optional refusal `reason` (outcome `rejected` only) is stored apart from the insert-only decision row.
 * Refusals: staff_required, mfa_required, not_found, illegal_transition (not submitted), invalid_input
 * (`decisionDate`, `outcome`, `reason`), decision_incomplete, file_deleted, reference_is_passport_number,
 * sensitive_data_in_text (`reason`).
 */
export function recordDecision(db: Db, actor: Actor, input: RecordDecisionInput): Promise<{ decisionId: string; documentId: string; sha256: string; status: ApplicationStatus }> {
  let storedKey: string | null = null;
  return inTx(db, async (ctx) => {
    // Staff, or the mailbox watcher with the government's email as the basis.
    const me = actor.kind === 'system' ? null : await requireStaff(ctx, actor);
    const basis = me ? null : (input.basis ?? '').trim();
    if (!me && (!basis || !basis.startsWith('mailbox:') || basis.length > 1000 || /[\u0000-\u001f\u007f]/.test(basis))) refuse('staff_required');
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (app.status !== 'submitted' && app.status !== 'in_process') refuse('illegal_transition', { status: app.status });
    if (input.outcome !== 'approved' && input.outcome !== 'rejected') refuse('invalid_input', { field: 'outcome' });
    const reference = (input.govReference ?? input.reference ?? '').trim();
    if (!reference) refuse('decision_incomplete', { field: 'govReference' });
    await refuseReferenceIsPassport(ctx, order, reference);
    if (reference.length > 100) refuse('invalid_input', { field: 'govReference' });
    // The decision date: a real date, not after today and not before the order was paid (both in Israel time).
    const tz = POLICY.workWeek.timeZone;
    if (!isIsoDate(input.decisionDate) || input.decisionDate > zonedDate(ctx.now, tz) || !order.paidAt || input.decisionDate < zonedDate(order.paidAt, tz))
      refuse('invalid_input', { field: 'decisionDate' });
    // The refusal reason: optional, for a refusal only, short, and never passport data.
    if (input.reason != null && typeof input.reason !== 'string') refuse('invalid_input', { field: 'reason' });
    const reason = input.reason?.trim() || null;
    if (reason) {
      if (input.outcome !== 'rejected' || reason.length > 1000) refuse('invalid_input', { field: 'reason' });
      refuseSensitiveText(ctx, reason, await knownSensitive(ctx, order), 'reason');
    }

    let documentId: string, sha256: string;
    if (input.file) {
      if (!(input.file.bytes instanceof Uint8Array) || input.file.bytes.length === 0 || !input.file.mime) refuse('decision_incomplete', { field: 'file' });
      // The government's decision is a PDF or an image, judged by its bytes; the stored type is that type.
      const type = sniffMime(input.file.bytes);
      if (!type || !isPdfOrImage(input.file.bytes)) return refuse('document_type_not_accepted', { field: 'file' });
      const stored = await storeDocument(ctx, actor, order, { applicationId: app.id, filingId: app.filingId ?? undefined, kind: 'decision', source: 'government', mime: type, content: input.file.bytes });
      storedKey = stored.storageKey;
      documentId = stored.documentId;
      sha256 = stored.sha256;
    } else {
      // A stored file can be the decision only if it was stored as one: kind `decision`, from the government.
      const [doc] = input.documentId ? await ctx.tx.select().from(documents).where(and(eq(documents.id, needUuid(input.documentId, 'documentId')), eq(documents.orderId, order.id), eq(documents.source, 'government'), eq(documents.kind, 'decision'))) : [];
      if (!doc) return refuse('decision_incomplete', { field: 'file' });
      if (!isPdfOrImage(await verifiedBytes(ctx, doc))) return refuse('document_type_not_accepted', { field: 'file' });
      documentId = doc.id;
      sha256 = doc.sha256;
    }
    const [dec] = await ctx.tx.insert(decisions).values({ applicationId: app.id, outcome: input.outcome, govReference: reference, decisionDate: input.decisionDate, documentId, recordedBy: me?.id ?? null, recordedBasis: basis, createdAt: ctx.now }).returning();
    if (reason && me) await ctx.tx.insert(decisionReasons).values({ decisionId: dec!.id, reason, recordedBy: me.id, createdAt: ctx.now });
    const t = await applyTransition(ctx, actor, order, app, 'recordDecision', { decisionId: dec!.id });

    // The deletion date follows the decision: 90 days after a refusal, and never sooner than 30 days after any decision.
    await refreshPurgeAfter(ctx, order);
    await logActivity(ctx, actor, { action: 'decision.recorded', orderId: order.id, applicationId: app.id, filingId: app.filingId, fields: reason ? ['reason'] : [], meta: { decisionId: dec!.id, documentId, outcome: input.outcome, ...(basis ? { basis: basis.slice(0, 300) } : {}) } });
    await settleAttentionIn(ctx, actor, { applicationId: app.id }, ['decision_email'], 'The decision was recorded.');
    if (app.filingId) await settleAttentionIn(ctx, actor, { filingId: app.filingId }, ['no_news', 'decision_email'], 'The decision was recorded.');
    await enqueue(ctx, 'decision.recorded', order.id, { orderId: order.id, publicNo: order.publicNo, applicationId: app.id, decisionId: dec!.id, outcome: input.outcome });
    if (basis && input.email)
      await ctx.tx.insert(mailboxEvents).values({ messageId: input.email.messageId, receivedAt: input.email.receivedAt, sender: input.email.sender, countryCode: input.email.countryCode, kind: input.outcome, filingId: input.email.filingId, outcome: input.outcome, handledAt: ctx.now });
    return { decisionId: dec!.id, documentId, sha256, status: t.to };
  }).catch(async (e) => {
    if (storedKey) await db.deps.fileStore.delete(storedKey).catch(() => undefined);
    throw e;
  });
}

/** Input of `transition()`: one member per command. */
export type TransitionInput =
  | ({ command: 'requestInfo' } & InfoRequestInput)
  | { command: 'travelerResolved'; applicationId: string }
  | { command: 'markReady'; applicationId: string }
  | { command: 'markSubmitted'; filingId: string }
  | { command: 'acknowledge'; filingId: string; basis?: string }
  | ({ command: 'recordDecision' } & RecordDecisionInput);

/**
 * The single entry point for status changes; the named functions (`requestInfo`, `resolveInfo`, `markReady`,
 * `markSubmitted`, `recordDecision`) are the same code. Every path ends in one internal writer that asks the
 * pure guard in @evisa/core, sets the transaction-local token the database trigger demands, and updates
 * `applications.status`. Nothing else in the codebase writes that column.
 * Returns the applications changed and their new status. Refusals: those of the named function.
 */
export async function transition(db: Db, actor: Actor, input: TransitionInput): Promise<{ applicationIds: string[]; status: ApplicationStatus }> {
  switch (input.command) {
    case 'requestInfo': return { applicationIds: [input.applicationId], status: (await requestInfo(db, actor, input)).status };
    case 'travelerResolved': return { applicationIds: [input.applicationId], status: (await resolveInfo(db, actor, input)).status };
    case 'markReady': return { applicationIds: [input.applicationId], status: (await markReady(db, actor, input)).status };
    case 'markSubmitted': return { applicationIds: (await markSubmitted(db, actor, input)).applicationIds, status: 'submitted' };
    case 'acknowledge': return { applicationIds: (await acknowledgeFiling(db, actor, input)).applicationIds, status: 'in_process' };
    case 'recordDecision': return { applicationIds: [input.applicationId], status: (await recordDecision(db, actor, input)).status };
    default: return refuse('illegal_transition');
  }
}

// ---------------------------------------------------------------- form change reports

export const FORM_CHANGE_KINDS = ['new_field', 'field_gone', 'field_renamed', 'options_or_format', 'new_step', 'other'] as const;
export type FormChangeKind = (typeof FORM_CHANGE_KINDS)[number];
export interface FormReportView {
  formReportId: string; countryCode: string; filingId: string | null; portalPage: string | null; changeKind: FormChangeKind; description: string;
  canFinishByHand: boolean; reportedBy: string; reportedByName: string | null; createdAt: Date; resolvedAt: Date | null; resolvedBy: string | null; resolutionNote: string | null;
}

/**
 * An agent reports that the official form changed. Stored in `form_reports`; it does not pause the country
 * and does not change any application. `description` (10 to 1000 characters) describes the form, not the
 * traveler, and is refused when it holds a passport number or date of birth.
 * Refusals: staff_required, mfa_required, not_found, country_not_offered, invalid_input, sensitive_data_in_text.
 */
export function reportFormChanged(db: Db, actor: Actor, input: { countryCode?: string; filingId?: string; portalPage?: string; changeKind: FormChangeKind; description: string; canFinishByHand: boolean }): Promise<{ formReportId: string }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    let order: OrderRow | null = null;
    if (input.filingId) order = (await loadFiling(ctx, input.filingId)).order;
    const countryCode = (order?.countryCode ?? input.countryCode ?? '').toUpperCase();
    configFor(ctx, countryCode);
    if (!FORM_CHANGE_KINDS.includes(input.changeKind)) refuse('invalid_input', { field: 'changeKind' });
    const description = (input.description ?? '').trim();
    if (description.length < 10 || description.length > 1000) refuse('invalid_input', { field: 'description' });
    if (typeof input.canFinishByHand !== 'boolean') refuse('invalid_input', { field: 'canFinishByHand' });
    const known = order ? await knownSensitive(ctx, order) : NOTHING_KNOWN;
    refuseSensitiveText(ctx, description, known, 'description');
    if ((input.portalPage ?? '').length > 200) refuse('invalid_input', { field: 'portalPage' });
    refuseSensitiveText(ctx, input.portalPage, known, 'portalPage');
    const [r] = await ctx.tx.insert(formReports).values({ countryCode, filingId: input.filingId ?? null, portalPage: input.portalPage?.trim() || null, changeKind: input.changeKind, description, canFinishByHand: input.canFinishByHand, reportedBy: me.id, createdAt: ctx.now }).returning();
    await logActivity(ctx, actor, { action: 'form.change_reported', orderId: order?.id, filingId: input.filingId, meta: { formReportId: r!.id, countryCode, changeKind: input.changeKind, canFinishByHand: input.canFinishByHand } });
    return { formReportId: r!.id };
  });
}

/** Form-change reports, open ones by default, newest first. Staff. */
export function listFormReports(db: Db, actor: Actor, input: { countryCode?: string; includeResolved?: boolean } = {}): Promise<FormReportView[]> {
  return inTx(db, async (ctx) => {
    await requireStaff(ctx, actor);
    const rows = await ctx.tx.select({ r: formReports, name: staff.displayName }).from(formReports).leftJoin(staff, eq(staff.id, formReports.reportedBy))
      .where(and(input.countryCode ? eq(formReports.countryCode, input.countryCode.toUpperCase()) : undefined, input.includeResolved ? undefined : isNull(formReports.resolvedAt)))
      .orderBy(desc(formReports.createdAt));
    return rows.map(({ r, name }) => ({ formReportId: r.id, countryCode: r.countryCode, filingId: r.filingId, portalPage: r.portalPage, changeKind: r.changeKind as FormChangeKind, description: r.description, canFinishByHand: r.canFinishByHand, reportedBy: r.reportedBy, reportedByName: name, createdAt: r.createdAt, resolvedAt: r.resolvedAt, resolvedBy: r.resolvedBy, resolutionNote: r.resolutionNote }));
  });
}

/** Close a form-change report. Admin only. Refusals: admin_required, not_found, conflict (already resolved). */
export function resolveFormReport(db: Db, actor: Actor, input: { formReportId: string; note?: string }): Promise<void> {
  return inTx(db, async (ctx) => {
    const admin = await requireStaff(ctx, actor, 'admin');
    needUuid(input.formReportId, 'formReportId');
    if ((input.note ?? '').length > 1000) refuse('invalid_input', { field: 'note' });
    refuseSensitiveText(ctx, input.note, NOTHING_KNOWN, 'note');
    const r = await ctx.tx.update(formReports).set({ resolvedBy: admin.id, resolvedAt: ctx.now, resolutionNote: input.note?.trim() || null })
      .where(and(eq(formReports.id, input.formReportId), isNull(formReports.resolvedAt))).returning();
    if (!r[0]) {
      const [exists] = await ctx.tx.select({ id: formReports.id }).from(formReports).where(eq(formReports.id, input.formReportId));
      return refuse(exists ? 'conflict' : 'not_found', { what: 'form_report' });
    }
    await logActivity(ctx, actor, { action: 'form.report_resolved', filingId: r[0].filingId, meta: { formReportId: r[0].id, countryCode: r[0].countryCode } });
  });
}
