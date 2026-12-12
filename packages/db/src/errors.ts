/**
 * Typed refusals. Every refused service call throws a `ServiceError` whose `code` is one of `RefusalCode`.
 * Messages are the code itself: they never contain personal data, so they are safe to log.
 * Database failures are converted at the service boundary (`toServiceError`): the driver's own error holds
 * the SQL text and every bound value, so it never leaves this package.
 * `details` carries only non-personal facts the UI needs (ids, order numbers, counts, step keys).
 */
import type { TransitionRefusal } from '@evisa/core';

export type RefusalCode =
  // who is asking
  | 'staff_required' | 'admin_required' | 'mfa_required' | 'traveler_required' | 'system_required' | 'staff_inactive' | 'forbidden'
  // what was asked for
  | 'not_found' | 'invalid_input' | 'version_conflict' | 'conflict' | 'database_error'
  // country and order state
  | 'country_not_offered' | 'country_not_live' | 'cannot_go_live' | 'unknown_product' | 'nationality_not_served' | 'config_version_unavailable'
  | 'order_paid' | 'order_not_paid' | 'order_purged' | 'already_paid' | 'not_editable' | 'trip_dates_missing' | 'too_many_travelers' | 'last_traveler'
  // answers, documents, consents
  | 'unknown_field' | 'unknown_document_kind' | 'document_type_not_accepted' | 'document_too_large' | 'file_deleted' | 'file_integrity_failed' | 'unknown_declaration'
  | 'special_category_consent_missing' | 'no_special_category'
  // money
  | 'fx_rate_missing' | 'fx_rate_invalid' | 'no_price_snapshot' | 'payment_mismatch' | 'refund_exceeds_line'
  | 'price_changed' | 'consents_missing' | 'order_incomplete' | 'details_changed' | 'details_not_confirmed'
  // back office work
  | 'already_assigned' | 'sensitive_data_in_text' | 'info_request_open' | 'no_open_info_request'
  | 'step_not_found' | 'step_out_of_order' | 'step_not_ticked' | 'step_not_by_person' | 'use_record_gov_fee_payment' | 'use_set_government_reference' | 'step_from_consent' | 'step_not_tracked' | 'step_not_mailbox' | 'mailbox_message_used' | 'filing_submitted'
  | 'reference_missing' | 'reference_duplicate' | 'reference_is_passport_number' | 'gov_fee_not_recorded' | 'not_ready' | 'not_overridable'
  | 'document_in_use' | 'auto_run_started' | 'filing_in_hand'
  // status machine (reason codes from @evisa/core)
  | TransitionRefusal;

export class ServiceError extends Error {
  readonly code: RefusalCode;
  readonly details: Readonly<Record<string, unknown>>;
  constructor(code: RefusalCode, details: Record<string, unknown> = {}) {
    super(code);
    this.name = 'ServiceError';
    this.code = code;
    this.details = details;
  }
}

export const isServiceError = (e: unknown): e is ServiceError => e instanceof ServiceError;

export type ServiceResult<T> = { ok: true; value: T } | { ok: false; code: RefusalCode; details: Readonly<Record<string, unknown>> };

/** Run a service call and get a discriminated result instead of an exception. Unexpected errors still throw. */
export async function attempt<T>(call: () => Promise<T>): Promise<ServiceResult<T>> {
  try {
    return { ok: true, value: await call() };
  } catch (e) {
    if (isServiceError(e)) return { ok: false, code: e.code, details: e.details };
    throw e;
  }
}

export const refuse = (code: RefusalCode, details?: Record<string, unknown>): never => {
  throw new ServiceError(code, details);
};

const INVALID_INPUT = new Set(['22P02', '22021', '22003', '22007', '22008', '22001', '22P05']);
const RETRY = new Set(['40001', '40P01', '55P03']);

/**
 * Convert a database failure into a `ServiceError` that carries the SQLSTATE and the constraint and table
 * names only. The SQL text, the bound parameters, the driver's message and its `detail` (all of which can
 * hold names, passport numbers or a search term) are dropped, and the original error is not kept as `cause`.
 *   unique violation → `conflict`; malformed value (bad uuid, NUL byte, number out of range) → `invalid_input`;
 *   serialization failure or deadlock → `conflict` (safe to retry); anything else → `database_error`.
 * Errors that are not from the database are returned unchanged.
 */
export function toServiceError(e: unknown): unknown {
  if (isServiceError(e) || typeof e !== 'object' || e === null) return e;
  const chain: Array<Record<string, unknown>> = [];
  for (let x: unknown = e, i = 0; typeof x === 'object' && x !== null && i < 5; x = (x as { cause?: unknown }).cause, i++) chain.push(x as Record<string, unknown>);
  const fromDriver = chain.some((x) => 'query' in x && 'params' in x) || (e as Error).constructor?.name === 'DrizzleQueryError';
  const pgErr = chain.find((x) => typeof x.code === 'string' && /^[0-9A-Z]{5}$/.test(x.code as string) && ('severity' in x || 'routine' in x));
  if (!fromDriver && !pgErr) return e;
  const pgCode = (pgErr?.code as string | undefined) ?? null;
  const details: Record<string, unknown> = { pgCode };
  if (typeof pgErr?.constraint === 'string') details.constraint = pgErr.constraint;
  if (typeof pgErr?.table === 'string') details.table = pgErr.table;
  const code: RefusalCode = pgCode === '23505' ? 'conflict' : pgCode && INVALID_INPUT.has(pgCode) ? 'invalid_input' : pgCode && RETRY.has(pgCode) ? 'conflict' : 'database_error';
  if (pgCode && RETRY.has(pgCode)) details.retry = true;
  return new ServiceError(code, details);
}

/** Run database work and convert any database failure (see `toServiceError`). */
export async function guarded<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (e) {
    throw toServiceError(e);
  }
}
