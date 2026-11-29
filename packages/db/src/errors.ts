/**
 * Typed refusals. Every refused service call throws a `ServiceError` whose `code` is one of `RefusalCode`.
 * Messages are the code itself: they never contain personal data, so they are safe to log.
 * `details` carries only non-personal facts the UI needs (ids, order numbers, counts, step keys).
 */
import type { TransitionRefusal } from '@evisa/core';

export type RefusalCode =
  // who is asking
  | 'staff_required' | 'admin_required' | 'mfa_required' | 'traveler_required' | 'system_required' | 'staff_inactive' | 'forbidden'
  // what was asked for
  | 'not_found' | 'invalid_input' | 'version_conflict' | 'conflict'
  // country and order state
  | 'country_not_offered' | 'country_not_live' | 'cannot_go_live' | 'unknown_product' | 'nationality_not_served'
  | 'order_paid' | 'order_not_paid' | 'order_purged' | 'already_paid' | 'not_editable' | 'trip_dates_missing' | 'too_many_travelers' | 'last_traveler'
  // answers, documents, consents
  | 'unknown_field' | 'unknown_document_kind' | 'document_type_not_accepted' | 'document_too_large' | 'file_deleted' | 'file_integrity_failed' | 'unknown_declaration'
  // money
  | 'fx_rate_missing' | 'fx_rate_invalid' | 'no_price_snapshot' | 'payment_mismatch' | 'refund_exceeds_line'
  | 'price_changed' | 'consents_missing' | 'order_incomplete'
  // back office work
  | 'already_assigned' | 'sensitive_data_in_text' | 'info_request_open' | 'no_open_info_request'
  | 'step_not_found' | 'step_out_of_order' | 'step_not_ticked' | 'step_not_by_person' | 'use_record_gov_fee_payment' | 'filing_submitted'
  | 'reference_missing' | 'reference_duplicate' | 'reference_is_passport_number' | 'gov_fee_not_recorded' | 'not_ready' | 'not_overridable'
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
