/**
 * Drizzle tables. The SQL in migrations/ is the source of truth (constraints and triggers live there);
 * `schema.test.ts` checks that every column here exists in the migrated database and the other way round.
 */
import { bigint, boolean, customType, date, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type { ApplicationStatus, FxRate } from '@evisa/core';

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });
const id = () => uuid('id').primaryKey().defaultRandom();
const money = (name: string) => bigint(name, { mode: 'number' });

export interface InfoRequestItem {
  type: 'field' | 'document';
  /** Field key, or document kind. */
  key: string;
  replacedAt: string | null;
}

export const users = pgTable('users', { id: id(), email: text('email').notNull(), createdAt: ts('created_at').notNull().defaultNow() });

export const staff = pgTable('staff', {
  id: id(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  role: text('role').$type<'agent' | 'admin'>().notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const orders = pgTable('orders', {
  id: id(),
  publicNo: text('public_no').notNull().default(sql`('DV-' || nextval('order_public_no_seq'))`),
  userId: uuid('user_id'),
  email: text('email').notNull(),
  countryCode: text('country_code').notNull(),
  productCode: text('product_code').notNull(),
  nationality: text('nationality').notNull(),
  configVersion: integer('config_version').notNull(),
  arrivalDate: date('arrival_date'),
  exitDate: date('exit_date'),
  tripAnswersEnc: bytea('trip_answers_enc'),
  tripAnswersVersion: integer('trip_answers_version').notNull().default(0),
  wrappedDek: bytea('wrapped_dek'),
  paidAt: ts('paid_at'),
  assignedTo: uuid('assigned_to'),
  assignedAt: ts('assigned_at'),
  promiseDeadlineAt: ts('promise_deadline_at'),
  promisePausedAt: ts('promise_paused_at'),
  promiseRemainingMs: bigint('promise_remaining_ms', { mode: 'number' }),
  hardDeadlineAt: ts('hard_deadline_at'),
  filingDeadlineAt: ts('filing_deadline_at'),
  purgeAfter: ts('purge_after'),
  purgedAt: ts('purged_at'),
  createdAt: ts('created_at').notNull().defaultNow(),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

export const filings = pgTable('filings', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  position: integer('position').notNull(),
  unit: text('unit').$type<'family' | 'group' | 'person'>().notNull(),
  govReference: text('gov_reference'),
  govReferenceHmac: text('gov_reference_hmac'),
  govReferenceSetBy: uuid('gov_reference_set_by'),
  govReferenceSetAt: ts('gov_reference_set_at'),
  submittedAt: ts('submitted_at'),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const applications = pgTable('applications', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  position: integer('position').notNull(),
  status: text('status').$type<ApplicationStatus>().notNull().default('draft'),
  statusChangedAt: ts('status_changed_at').notNull().defaultNow(),
  answersEnc: bytea('answers_enc'),
  answersVersion: integer('answers_version').notNull().default(0),
  surname: text('surname'),
  givenNames: text('given_names'),
  passportHmac: text('passport_hmac'),
  filingId: uuid('filing_id'),
  govReference: text('gov_reference'),
  decisionId: uuid('decision_id'),
  createdAt: ts('created_at').notNull().defaultNow(),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

export const filingSteps = pgTable('filing_steps', {
  id: id(),
  filingId: uuid('filing_id').notNull(),
  position: integer('position').notNull(),
  stepKey: text('step_key').notNull(),
  label: text('label').notNull(),
  kind: text('kind').notNull(),
  byHand: boolean('by_hand').notNull(),
  doneAt: ts('done_at'),
  doneByKind: text('done_by_kind').$type<'staff' | 'system'>(),
  doneByStaffId: uuid('done_by_staff_id'),
});

export const documents = pgTable('documents', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  applicationId: uuid('application_id'),
  filingId: uuid('filing_id'),
  kind: text('kind').notNull(),
  source: text('source').$type<'traveler' | 'derived' | 'government'>().notNull(),
  storageKey: text('storage_key'),
  sha256: text('sha256').notNull(),
  mime: text('mime').notNull(),
  bytes: bigint('bytes', { mode: 'number' }).notNull(),
  derivedFrom: uuid('derived_from'),
  uploadedByKind: text('uploaded_by_kind').$type<'traveler' | 'staff' | 'system'>().notNull(),
  uploadedById: text('uploaded_by_id').notNull(),
  supersededAt: ts('superseded_at'),
  deletedAt: ts('deleted_at'),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const decisions = pgTable('decisions', {
  id: id(),
  applicationId: uuid('application_id').notNull(),
  outcome: text('outcome').$type<'approved' | 'rejected'>().notNull(),
  govReference: text('gov_reference').notNull(),
  decisionDate: date('decision_date').notNull(),
  documentId: uuid('document_id').notNull(),
  recordedBy: uuid('recorded_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const checkRuns = pgTable('check_runs', {
  id: id(),
  seq: bigint('seq', { mode: 'number' }).generatedAlwaysAsIdentity(),
  applicationId: uuid('application_id').notNull(),
  trigger: text('trigger').$type<'payment' | 'traveler_edit' | 'info_resolved' | 'staff'>().notNull(),
  answersVersion: integer('answers_version').notNull(),
  tripAnswersVersion: integer('trip_answers_version').notNull(),
  createdByKind: text('created_by_kind').notNull(),
  createdById: text('created_by_id').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const checkResults = pgTable('check_results', {
  id: id(),
  runId: uuid('run_id').notNull(),
  fieldKey: text('field_key'),
  documentId: uuid('document_id'),
  rule: text('rule').notNull(),
  result: text('result').$type<'pass' | 'fail' | 'unverified'>().notNull(),
  detail: text('detail').notNull().default(''),
  overrideBy: uuid('override_by'),
  overrideReason: text('override_reason'),
  overrideAt: ts('override_at'),
});

export const infoRequests = pgTable('info_requests', {
  id: id(),
  applicationId: uuid('application_id').notNull(),
  fromStatus: text('from_status').$type<'draft' | 'ready_to_submit'>().notNull(),
  items: jsonb('items').$type<InfoRequestItem[]>().notNull(),
  templateKey: text('template_key'),
  message: text('message'),
  createdBy: uuid('created_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
  resolvedAt: ts('resolved_at'),
});

export const priceSnapshots = pgTable('price_snapshots', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  configVersion: integer('config_version').notNull(),
  currency: text('currency').notNull(),
  governmentTotalMinor: money('government_total_minor').notNull(),
  serviceTotalMinor: money('service_total_minor').notNull(),
  totalMinor: money('total_minor').notNull(),
  fx: jsonb('fx').$type<FxRate[]>().notNull().default([]),
  frozenAt: ts('frozen_at').notNull().defaultNow(),
  supersededAt: ts('superseded_at'),
});

export const orderLines = pgTable('order_lines', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  priceSnapshotId: uuid('price_snapshot_id').notNull(),
  applicationId: uuid('application_id').notNull(),
  kind: text('kind').$type<'government_fee' | 'service_fee'>().notNull(),
  amountMinor: money('amount_minor').notNull(),
  currency: text('currency').notNull(),
  originalAmountMinor: money('original_amount_minor').notNull(),
  originalCurrency: text('original_currency').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const payments = pgTable('payments', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  provider: text('provider').notNull(),
  providerRef: text('provider_ref').notNull(),
  eventId: text('event_id').notNull(),
  occurredAt: ts('occurred_at'),
  amountMinor: money('amount_minor').notNull(),
  currency: text('currency').notNull(),
  status: text('status').$type<'succeeded' | 'unmatched'>().notNull(),
  unmatchedReason: text('unmatched_reason'),
  receivedAt: ts('received_at').notNull().defaultNow(),
});

export const refunds = pgTable('refunds', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  orderLineId: uuid('order_line_id').notNull(),
  amountMinor: money('amount_minor').notNull(),
  currency: text('currency').notNull(),
  reasonCode: text('reason_code').notNull(),
  note: text('note'),
  providerRef: text('provider_ref'),
  refundedOn: date('refunded_on'),
  recordedBy: uuid('recorded_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const govFeePayments = pgTable('gov_fee_payments', {
  id: id(),
  filingId: uuid('filing_id').notNull(),
  amountMinor: money('amount_minor').notNull(),
  currency: text('currency').notNull(),
  paidAt: ts('paid_at').notNull(),
  cardLabel: text('card_label').notNull(),
  reference: text('reference'),
  receiptDocumentId: uuid('receipt_document_id'),
  note: text('note'),
  recordedBy: uuid('recorded_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const activityLog = pgTable('activity_log', {
  id: id(),
  seq: bigint('seq', { mode: 'number' }).generatedAlwaysAsIdentity(),
  at: ts('at').notNull().defaultNow(),
  actorKind: text('actor_kind').$type<'traveler' | 'staff' | 'system'>().notNull(),
  actorId: text('actor_id').notNull(),
  action: text('action').notNull(),
  orderId: uuid('order_id'),
  applicationId: uuid('application_id'),
  filingId: uuid('filing_id'),
  fromStatus: text('from_status'),
  toStatus: text('to_status'),
  fields: text('fields').array().notNull().default([]),
  meta: jsonb('meta').$type<Record<string, unknown>>().notNull().default({}),
});

export type AccessPurpose = 'detail_view' | 'assist_view' | 'document_open' | 'portal_upload' | 'passport_search' | 'decision_download';

export const accessLog = pgTable('access_log', {
  id: id(),
  at: ts('at').notNull().defaultNow(),
  actorKind: text('actor_kind').$type<'traveler' | 'staff' | 'system'>().notNull(),
  actorId: text('actor_id').notNull(),
  purpose: text('purpose').$type<AccessPurpose>().notNull(),
  orderId: uuid('order_id'),
  applicationId: uuid('application_id'),
  documentId: uuid('document_id'),
});

export const consents = pgTable('consents', {
  id: id(),
  orderId: uuid('order_id').notNull(),
  userId: uuid('user_id'),
  countryCode: text('country_code').notNull(),
  declarationKey: text('declaration_key').notNull(),
  version: integer('version').notNull(),
  textSha256: text('text_sha256').notNull(),
  locale: text('locale').notNull().default('en'),
  acceptedAt: ts('accepted_at').notNull().defaultNow(),
});

export const countryState = pgTable('country_state', {
  countryCode: text('country_code').primaryKey(),
  state: text('state').$type<'draft' | 'live'>().notNull(),
  updatedBy: uuid('updated_by'),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

export const outbox = pgTable('outbox', {
  id: id(),
  seq: bigint('seq', { mode: 'number' }).generatedAlwaysAsIdentity(),
  topic: text('topic').notNull(),
  orderId: uuid('order_id'),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: ts('created_at').notNull().defaultNow(),
  processedAt: ts('processed_at'),
  attempts: integer('attempts').notNull().default(0),
  lastError: text('last_error'),
});

export const emailLog = pgTable('email_log', {
  id: id(),
  orderId: uuid('order_id'),
  kind: text('kind').notNull(),
  toEmail: text('to_email').notNull(),
  outboxId: uuid('outbox_id'),
  status: text('status').$type<'sent' | 'failed'>().notNull(),
  providerMessageId: text('provider_message_id'),
  sentAt: ts('sent_at').notNull().defaultNow(),
});

export const formReports = pgTable('form_reports', {
  id: id(),
  countryCode: text('country_code').notNull(),
  filingId: uuid('filing_id'),
  portalPage: text('portal_page'),
  changeKind: text('change_kind').notNull(),
  description: text('description').notNull(),
  canFinishByHand: boolean('can_finish_by_hand').notNull(),
  reportedBy: uuid('reported_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
  resolvedBy: uuid('resolved_by'),
  resolvedAt: ts('resolved_at'),
  resolutionNote: text('resolution_note'),
});

/** Shared rate limits and attempt counters (`hitRateLimit`, `reserveAttempt`). `key_hash` is an HMAC of the caller's key. */
export const rateLimits = pgTable('rate_limits', {
  keyHash: text('key_hash').primaryKey(),
  windowStart: ts('window_start').notNull(),
  expiresAt: ts('expires_at').notNull(),
  count: integer('count').notNull(),
});

/** Optional refusal reason of a decision (kept apart from the insert-only `decisions`; the purge sets it to NULL). */
export const decisionReasons = pgTable('decision_reasons', {
  decisionId: uuid('decision_id').primaryKey(),
  reason: text('reason'),
  recordedBy: uuid('recorded_by').notNull(),
  createdAt: ts('created_at').notNull().defaultNow(),
});

export const TABLES = {
  users, staff, orders, applications, filings, filingSteps, documents, checkRuns, checkResults, infoRequests,
  decisions, orderLines, priceSnapshots, payments, refunds, govFeePayments, activityLog, accessLog, consents,
  countryState, outbox, emailLog, formReports, rateLimits, decisionReasons,
} as const;
