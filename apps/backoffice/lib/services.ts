/**
 * The ONLY file in this app that imports `@evisa/db` (DESIGN.md section 12). Server only.
 *
 * It binds the one `Db` of the process, turns thrown `ServiceError`s into typed results, and adapts the
 * names the design expected to the real service layer:
 *
 *   design                         real (@evisa/db)
 *   queueQuery                     queryQueue (25 orders per page are cut here: the service pages by row)
 *   transition(markReady)          markReady            transition(markSubmitted)   markSubmitted
 *   resolveFormReport, listOpen…   resolveFormReport, listFormReports
 *   registerDocument(bytes, name)  registerDocument({ content, mime, kind })  (no file-name column)
 *   recordRefund(gatewayRef)       recordRefund({ providerRef })
 *
 * Gaps are listed in docs/squads/back-office/ASSUMPTIONS.md.
 */
import 'server-only';
import {
  assignOrder, attempt, clearRateLimit, countOpenOrders, createDbFromEnv, createStaff, getApplicationDetail, getCountryStates, getFiling, getFilingOrder, getOrderMoney, getOrderOverview,
  recordStaffAdminEvent, reserveAttempt, type FilingOrderRef, type RateLimitResult,
  getPricingDetail, listPricing, saveServiceRule, type PricingDetail, type SaveServiceRuleInput,
  issueDocumentLink, listActivity, listFormReports, listStaff, markReady, markSubmitted, overrideCheck, previewInfoRequest, queryQueue,
  recordDecision, recordGovFeePayment, recordRefund, registerDocument, reportFormChanged, requestInfo, resolveFormReport, runChecks, schema,
  listAttention, listUnreadAttention, markAttentionRead, raiseAttention, resolveAttention, type AttentionView, type RaiseAttention,
  applyGovernmentEmail, handledMessages, listWatchedFilings, raiseNoNewsAlarms, WATCHER_ACTOR, type GovernmentEmailInput, type WatchedFiling,
  setCountryState, setGovernmentReference, tickFilingStep, completeMailboxStep, FILER_ID, listFilingsToFile, startAutoFiling,
  type ActivityEntry, type ApplicationDetail, type CheckResultView, type CheckRunView, type Db, type DocumentView, type FilingStepView, type FilingView,
  type FormReportView, type InfoRequestPreview, type OrderMoney, type OrderOverview, type QueueResult, type QueueRow, type RefusalCode, type StaffView,
} from '@evisa/db';
import type { Actor } from '@evisa/core';
import { SYSTEM_ACTOR } from '@evisa/core';
import { resolveCountry } from './countries';
import { ENV } from './env';
import { FEE_LINES, onlyNeedsPerson, REFUND_REASONS, REPORT_KINDS, type QueueFilters, type RefundReasonKey, type ReportKindKey } from './mapping';

export type { PricingDetail };
export type {
  ActivityEntry, ApplicationDetail, CheckResultView, CheckRunView, DocumentView, FilingStepView, FilingView, FormReportView, InfoRequestPreview,
  OrderMoney, OrderOverview, QueueResult, QueueRow, RefusalCode, StaffView,
};

export type StaffActor = Actor & { kind: 'staff'; role: 'agent' | 'admin'; mfaVerifiedAt: Date };
export type Result<T> = { ok: true; value: T } | { ok: false; code: RefusalCode; details: Readonly<Record<string, unknown>> };

type FullDb = ReturnType<typeof createDbFromEnv>;
const g = globalThis as unknown as { __boDb?: FullDb };

/** One `Db` per process. The file store, the keys and the country resolver are the same as the traveler site's. */
export function db(): FullDb {
  return (g.__boDb ??= createDbFromEnv({
    countries: resolveCountry,
    // Review S3: every staff read of an unpaid order is `not_found` before anything is decrypted or logged.
    staffReadsPaidOnly: true,
    fileBaseUrl: `${ENV.backofficeUrl}/files`,
    env: { ...process.env, DATABASE_URL: ENV.databaseUrl, FILE_STORE_DIR: ENV.fileStoreDir },
  }));
}

const run = <T>(call: (d: Db) => Promise<T>): Promise<Result<T>> => attempt(() => call(db()));
/** For reads whose refusal is a page-level state: throws the `ServiceError` (pages map `not_found` to the 404 page). */
const must = <T>(call: (d: Db) => Promise<T>): Promise<T> => call(db());

export { CODE_NOT_ASKED_BASIS, isServiceError } from '@evisa/db';

// ---------------------------------------------------------------- staff (link to the sign-in library)

export interface StaffRow { id: string; email: string; displayName: string; role: 'agent' | 'admin'; active: boolean }

/**
 * The staff row for a signed-in email. The service layer has no call for this (every staff call needs an
 * actor, and the actor is what we are building), so this reads the `staff` table through the exported schema.
 */
export async function findStaffByEmail(email: string): Promise<StaffRow | null> {
  const rows = await db().orm.select().from(schema.staff);
  const row = rows.find((s) => s.email.toLowerCase() === email.trim().toLowerCase());
  return row ? { id: row.id, email: row.email, displayName: row.displayName, role: row.role, active: row.active } : null;
}

/** Used by the invite command only (system actor). */
export function createStaffRow(input: { email: string; displayName: string; role: 'agent' | 'admin'; id?: string }): Promise<Result<{ staffId: string }>> {
  return run((d) => createStaff(d, SYSTEM_ACTOR('backoffice-invite'), input));
}

export const closeDb = async (): Promise<void> => { await g.__boDb?.close(); g.__boDb = undefined; };

// ---------------------------------------------------------------- guards read before any logged call
//
// Metadata reads (ids, order number, whether the order is paid, step flags, access-log rows of this staff
// member). No answers, no documents, so they write no access row. They exist because the service layer
// does not yet refuse these cases itself for staff actors (requests in the squad's final report); the
// service checks stay authoritative where they exist.

export interface OrderScope { orderId: string; orderNo: string; paid: boolean }
export type ScopeRef = { orderNo: string } | { orderId: string } | { applicationId: string } | { filingId: string } | { documentId: string };

const SCOPE_SQL = {
  orderNo: 'SELECT o.id, o.public_no, o.paid_at IS NOT NULL AS paid FROM orders o WHERE o.public_no = $1',
  orderId: 'SELECT o.id, o.public_no, o.paid_at IS NOT NULL AS paid FROM orders o WHERE o.id = $1::uuid',
  applicationId: 'SELECT o.id, o.public_no, o.paid_at IS NOT NULL AS paid FROM orders o JOIN applications a ON a.order_id = o.id WHERE a.id = $1::uuid',
  filingId: 'SELECT o.id, o.public_no, o.paid_at IS NOT NULL AS paid FROM orders o JOIN filings f ON f.order_id = o.id WHERE f.id = $1::uuid',
  documentId: 'SELECT o.id, o.public_no, o.paid_at IS NOT NULL AS paid FROM orders o JOIN documents d ON d.order_id = o.id WHERE d.id = $1::uuid',
} as const;

/** The order something belongs to, and whether it is paid. Null when it does not exist. */
export async function orderScope(ref: ScopeRef): Promise<OrderScope | null> {
  const [kind, value] = Object.entries(ref)[0] as [keyof typeof SCOPE_SQL, string];
  const r = await db().pool.query<{ id: string; public_no: string; paid: boolean }>(SCOPE_SQL[kind], [value]);
  const row = r.rows[0];
  return row ? { orderId: row.id, orderNo: row.public_no, paid: row.paid } : null;
}

/**
 * Staff see paid orders only (DESIGN section 3, review S3). True when every reference given exists, belongs
 * to one and the same order, and that order is paid. Used by pages (answer 404 otherwise) and by every order
 * action (refuse otherwise) BEFORE any call that writes an access-log row.
 */
export async function isPaidPlace(refs: ScopeRef[]): Promise<boolean> {
  if (refs.length === 0) return false;
  const scopes = await Promise.all(refs.map(orderScope));
  const first = scopes[0];
  return !!first && first.paid && scopes.every((x) => x !== null && x.orderId === first.orderId);
}

/**
 * True when this staff member was issued a viewing link (`document_open` in the access log) for this
 * decision document of this application after it was stored (review S5): the confirm step of "Record
 * decision" requires that the person opened the file they are confirming.
 */
export async function decisionFileOpenedBy(staffId: string, input: { documentId: string; applicationId: string }): Promise<boolean> {
  const r = await db().pool.query(
    `SELECT 1 FROM documents d JOIN access_log l ON l.document_id = d.id
      WHERE d.id = $1::uuid AND d.application_id = $2::uuid AND d.kind = 'decision'
        AND l.actor_kind = 'staff' AND l.actor_id = $3 AND l.purpose = 'document_open' AND l.at >= d.created_at
      LIMIT 1`,
    [input.documentId, input.applicationId, staffId],
  );
  return (r.rowCount ?? 0) > 0;
}

// ---------------------------------------------------------------- reads

export const QUEUE_ORDERS_PER_PAGE = 25;
/** The service pages by application row. Rows are fetched up to this cap and cut into pages of orders here. */
const QUEUE_ROW_CAP = 200;

export interface QueuePage {
  result: QueueResult;
  /** Rows of the orders on this page (a page never splits an order). */
  rows: QueueRow[];
  totalOrders: number;
  from: number;
  to: number;
  hasNext: boolean;
  /** True when the cap cut the list: later pages may be incomplete (see ASSUMPTIONS.md). */
  capped: boolean;
}

export async function queuePage(actor: StaffActor, f: QueueFilters, term: string | undefined): Promise<QueuePage> {
  const result = await must((d) => queryQueue(d, actor, {
    status: f.status, needs: onlyNeedsPerson(f, term) ? 'person' : undefined, country: f.country, agent: f.agent, arrival: f.arrival, due: f.due, term: term || undefined, sort: f.sort, dir: f.dir, page: 1, pageSize: QUEUE_ROW_CAP,
  }));
  const orderIds: string[] = [];
  for (const r of result.rows) if (!orderIds.includes(r.orderId)) orderIds.push(r.orderId);
  const start = (f.page - 1) * QUEUE_ORDERS_PER_PAGE;
  const pageIds = new Set(orderIds.slice(start, start + QUEUE_ORDERS_PER_PAGE));
  return {
    result,
    rows: result.rows.filter((r) => pageIds.has(r.orderId)),
    totalOrders: result.totalOrders,
    from: pageIds.size ? start + 1 : 0,
    to: start + pageIds.size,
    hasNext: start + QUEUE_ORDERS_PER_PAGE < Math.max(orderIds.length, result.totalOrders),
    capped: result.total > result.rows.length,
  };
}

/** Every paid application, unfiltered (up to the cap): tiles ignore the current filters (DESIGN 4.1), and the deadline cell needs every status of an order. */
export const queueEverything = (actor: StaffActor): Promise<QueueResult> => must((d) => queryQueue(d, actor, { page: 1, pageSize: QUEUE_ROW_CAP }));

export const staffList = (actor: StaffActor): Promise<StaffView[]> => must((d) => listStaff(d, actor));
export const orderOverview = (actor: StaffActor, orderNo: string): Promise<Result<OrderOverview>> => run((d) => getOrderOverview(d, actor, { orderNo }));
export const applicationDetail = (actor: StaffActor, input: { orderNo: string; applicationId: string }): Promise<Result<ApplicationDetail>> =>
  run((d) => getApplicationDetail(d, actor, { ...input, purpose: 'detail_view' }));
/** Loads the filing with decrypted answers; the service writes one `assist_view` row per traveler. */
export const filingView = (actor: StaffActor, filingId: string): Promise<Result<FilingView>> => run((d) => getFiling(d, actor, { filingId, purpose: 'assist_view' }));
export const activity = (actor: StaffActor, input: { orderId: string; applicationId?: string; filter: 'all' | 'activity' | 'access'; before?: Date; limit: number }): Promise<ActivityEntry[]> =>
  must((d) => listActivity(d, actor, input));
export const orderMoney = (actor: StaffActor, orderNo: string): Promise<Result<OrderMoney>> => run((d) => getOrderMoney(d, actor, { orderNo }));
export const openFormReports = (actor: StaffActor, countryCode?: string): Promise<FormReportView[]> => must((d) => listFormReports(d, actor, { countryCode }));
export const countryStates = (): Promise<Record<string, 'draft' | 'live'>> => getCountryStates(db());

// ---------------------------------------------------------------- needs attention

export type { AttentionView };
/** Open "needs attention" flags of one order, oldest first. */
export const orderAttention = (actor: StaffActor, orderId: string): Promise<AttentionView[]> => must((d) => listAttention(d, actor, { orderId }));
/** The notification bell: open flags this staff member has not read, newest first, and how many there are in all. */
export const unreadAttention = (actor: StaffActor, limit: number) => must((d) => listUnreadAttention(d, actor, { limit }));
/** Read is per staff member and never resolves the flag. */
export const readAttention = (actor: StaffActor, attentionIds: string[]) => run((d) => markAttentionRead(d, actor, { attentionIds }));
export const settleAttention = (actor: StaffActor, input: { attentionId: string; note: string }) => run((d) => resolveAttention(d, actor, input));

// ---------------------------------------------------------------- actions

export const assignToStaff = (actor: StaffActor, input: { orderId: string; toStaffId: string | null; onlyIfUnassigned: boolean }) =>
  run((d) => assignOrder(d, actor, input));
export const rerunChecks = (actor: StaffActor, applicationId: string) => run((d) => runChecks(d, actor, { applicationId, trigger: 'staff' } as Parameters<typeof runChecks>[2]));
export const overrideFailedCheck = (actor: StaffActor, input: { checkResultId: string; reason: string }) => run((d) => overrideCheck(d, actor, input));
export const markApplicationReady = (actor: StaffActor, applicationId: string) => run((d) => markReady(d, actor, { applicationId }));
export const documentLink = (actor: StaffActor, input: { documentId: string; purpose: 'document_open' | 'portal_upload' }) => run((d) => issueDocumentLink(d, actor, input));

export interface InfoRequestDraft { applicationId: string; items: Array<{ type: 'field' | 'document'; key: string }>; message: string; templateKey?: string }
export const infoRequestPreview = (actor: StaffActor, input: InfoRequestDraft) => run((d) => previewInfoRequest(d, actor, input));
export const sendInfoRequest = (actor: StaffActor, input: InfoRequestDraft) => run((d) => requestInfo(d, actor, input));

export const tickStep = (actor: StaffActor, input: { filingId: string; stepKey: string; undo?: boolean }) => run((d) => tickFilingStep(d, actor, input));
export const completeFromMailbox = (actor: StaffActor, input: { filingId: string; stepKey: string; messageId: string }) => run((d) => completeMailboxStep(d, actor, input));
export const saveReference = (actor: StaffActor, input: { filingId: string; reference: string }) => run((d) => setGovernmentReference(d, actor, input));
export const saveGovFeePayment = (actor: StaffActor, input: { filingId: string; amountMinor: number; currency: string; cardLabel: string; paidAt?: Date; portalRef?: string; receiptDocumentId?: string; note?: string }) =>
  run((d) => recordGovFeePayment(d, actor, input));
export const submitFiling = (actor: StaffActor, filingId: string) => run((d) => markSubmitted(d, actor, { filingId }));

/** Stores a staff upload byte for byte and returns the SHA-256 the service computed on what it stored. */
export const storeStaffFile = (actor: StaffActor, input: { applicationId?: string; filingId?: string; orderId?: string; kind: 'decision' | 'govFeeReceipt'; mime: string; content: Uint8Array }) =>
  run((d) => registerDocument(d, actor, { ...input, source: 'government' }));

export const saveDecision = (actor: StaffActor, input: { applicationId: string; outcome: 'approved' | 'rejected'; reference: string; decisionDate: string; documentId: string }) =>
  run((d) => recordDecision(d, actor, { applicationId: input.applicationId, outcome: input.outcome, govReference: input.reference, decisionDate: input.decisionDate, documentId: input.documentId }));

export const sendFormReport = (actor: StaffActor, input: { filingId?: string; countryCode?: string; portalPage?: string; kind: ReportKindKey; description: string; canFinishByHand: boolean }) =>
  run((d) => reportFormChanged(d, actor, { filingId: input.filingId, countryCode: input.countryCode, portalPage: input.portalPage, changeKind: REPORT_KINDS[input.kind], description: input.description, canFinishByHand: input.canFinishByHand }));
export const closeFormReport = (actor: StaffActor, formReportId: string) => run((d) => resolveFormReport(d, actor, { formReportId }));

export const switchCountry = (actor: StaffActor, input: { countryCode: string; state: 'draft' | 'live' }) => run((d) => setCountryState(d, actor, input));

export const saveRefund = (actor: StaffActor, input: { orderId: string; travelerRef: string; line: keyof typeof FEE_LINES; amountMinor: number; reason: RefundReasonKey; note?: string; gatewayRef: string; refundedOn: string }) =>
  run((d) => recordRefund(d, actor, {
    orderId: input.orderId, travelerRef: input.travelerRef, line: FEE_LINES[input.line], amountMinor: input.amountMinor, reasonCode: REFUND_REASONS[input.reason],
    note: input.note, providerRef: input.gatewayRef, refundedOn: input.refundedOn,
  } as Parameters<typeof recordRefund>[2]));

/** Serves a signed file link (the route `app/files/[token]`). */
export const readSignedFile = (token: string) => db().fileStore.readSigned(token);

/** Staff administration events of the CLI commands (invite again, reset second factor): `staff.<event>` in the activity log. */
export async function logStaffAdminEvent(event: 'invited' | 'mfa_reset', staffId: string): Promise<void> {
  await recordStaffAdminEvent(db(), SYSTEM_ACTOR('backoffice-cli'), { event, staffId });
}

// ---------------------------------------------------------------- attempt counters (lib/lockout.ts)

/** One attempt on the shared atomic counter, reserved before a secret is checked. */
export const limitAttempt = (key: string, max: number, windowSeconds: number): Promise<RateLimitResult> => reserveAttempt(db(), key, { max, windowSeconds });
export const limitClear = (key: string): Promise<void> => clearRateLimit(db(), key);

// ---------------------------------------------------------------- the automatic filer (lib/browser-filing)

/** The back office's own filer (Tal 2026-12-05): starts runs on ready filings with no staff session. It never ticks a person's step. */
export const FILER: Actor = SYSTEM_ACTOR(FILER_ID);
export const filerFilingsToFile = (countryCode: string): Promise<Result<string[]>> => run((d) => listFilingsToFile(d, FILER, { countryCode }));
export const filerStart = (filingId: string) => run((d) => startAutoFiling(d, FILER, { filingId }));
export const filerFilingView = (filingId: string): Promise<Result<FilingView>> => run((d) => getFiling(d, FILER, { filingId, purpose: 'assist_view' }));
export const filerDocumentLink = (documentId: string) => run((d) => issueDocumentLink(d, FILER, { documentId, purpose: 'portal_upload' }));
export const filerFromMailbox = (input: { filingId: string; stepKey: string; messageId: string }) => run((d) => completeMailboxStep(d, FILER, input));
/** The portal signed in from the emailed link without asking for a code: the code step is done with no message. */
export const filerCodeNotAsked = (input: { filingId: string; stepKey: string }) => run((d) => completeMailboxStep(d, FILER, { ...input, codeNotAsked: true }));

/** The run could not finish: a "needs attention" task on the filing (one open per filing). */
export const filerAttention = (input: RaiseAttention) => run((d) => raiseAttention(d, FILER, input));
/** The filing is complete on the portal and every person step is recorded: Submitted, with no button pressed. Refused while anything is missing. */
export const filerSubmit = (filingId: string) => run((d) => markSubmitted(d, FILER, { filingId }));

// ---------------------------------------------------------------- the mailbox status watcher (lib/status-watcher)

export type { WatchedFiling };
export const watcherFilings = (): Promise<WatchedFiling[]> => must((d) => listWatchedFilings(d, WATCHER_ACTOR));
export const watcherHandled = (messageIds: string[]): Promise<string[]> => must((d) => handledMessages(d, WATCHER_ACTOR, { messageIds }));
export const watcherApply = (input: GovernmentEmailInput) => run((d) => applyGovernmentEmail(d, WATCHER_ACTOR, input));
export const watcherNoNews = () => run((d) => raiseNoNewsAlarms(d, WATCHER_ACTOR));
export const watcherAttention = (input: RaiseAttention) => run((d) => raiseAttention(d, WATCHER_ACTOR, input));

/** The order of a filing; writes no access row; unpaid orders are `not_found` (the pop-out's first read). */
export const filingOrder = (actor: StaffActor, filingId: string): Promise<Result<FilingOrderRef>> => run((d) => getFilingOrder(d, actor, { filingId }));
/** Open paid orders of a country, for the Live/Draft confirmation. */
export const openOrderCount = (actor: StaffActor, countryCode: string): Promise<Result<{ countryCode: string; openOrders: number }>> => run((d) => countOpenOrders(d, actor, { countryCode }));

// ---------------------------------------------------------------- pricing (pricing squad)

/** The active service-fee rule of each listed country, with when it was saved. Staff (agents read). */
export const pricingList = (actor: StaffActor, countryCodes: string[]) => run((d) => listPricing(d, actor, { countryCodes }));
/** One country's rule, config default and version history. Staff. */
export const pricingDetail = (actor: StaffActor, countryCode: string): Promise<Result<PricingDetail>> => run((d) => getPricingDetail(d, actor, { countryCode }));
/** A new version of a country's rule. Admin with step-up; the service checks both again. */
export const savePricingRule = (actor: StaffActor, input: SaveServiceRuleInput) => run((d) => saveServiceRule(d, actor, input));
