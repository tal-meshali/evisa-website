/**
 * Service refusal codes → what the agent reads. The service's code is never shown (README of @evisa/db).
 * The design writes codes in capitals (STEP_NOT_TICKED); the service uses the same words in lower case.
 * Pure: unit-tested.
 */
import { t, type MessageKey } from '../messages/en';
import { formatMoney } from './format';

export interface Refusal {
  code: string;
  details: Readonly<Record<string, unknown>>;
}

export interface RefusalView {
  message: string;
  /** What the page should mark or do. */
  target?: { kind: 'step'; stepKey: string } | { kind: 'reference' } | { kind: 'payment' } | { kind: 'traveler'; applicationId: string } | { kind: 'stepUp' } | { kind: 'reload' };
}

const str = (v: unknown, fallback = ''): string => (typeof v === 'string' && v ? v : fallback);

/** DESIGN 7.7: every refusal of "Mark as submitted" has its own message and marks its own item. */
export function submitRefusal(r: Refusal, ctx: { nameOf: (applicationId: string) => string; paymentStepKey?: string }): RefusalView {
  const d = r.details;
  switch (r.code) {
    case 'step_not_ticked':
    case 'by_hand_step_not_ticked':
      return { message: t('sub.refused.step', { label: str(d.label, str(d.stepKey)) }), target: d.stepKey ? { kind: 'step', stepKey: str(d.stepKey) } : undefined };
    case 'step_not_by_person':
    case 'by_hand_step_not_ticked_by_staff':
      return { message: t('sub.refused.byPerson', { label: str(d.label, str(d.stepKey)) }), target: d.stepKey ? { kind: 'step', stepKey: str(d.stepKey) } : undefined };
    case 'reference_missing':
    case 'government_reference_missing':
      return { message: t('sub.refused.reference'), target: { kind: 'reference' } };
    case 'reference_duplicate':
      return { message: t('sub.refused.duplicate', { orderNo: str(d.orderNo) }), target: { kind: 'reference' } };
    case 'gov_fee_not_recorded':
      return { message: t('sub.refused.fee'), target: { kind: 'payment' } };
    case 'not_ready':
    case 'illegal_transition':
      return {
        message: t('sub.refused.notReady', { name: d.applicationId ? ctx.nameOf(str(d.applicationId)) : t('activity.traveler') }),
        target: d.applicationId ? { kind: 'traveler', applicationId: str(d.applicationId) } : undefined,
      };
    case 'special_category_consent_missing':
      return {
        message: t('sub.refused.sensitiveConsent', { name: d.applicationId ? ctx.nameOf(str(d.applicationId)) : t('activity.traveler') }),
        target: d.applicationId ? { kind: 'traveler', applicationId: str(d.applicationId) } : undefined,
      };
    case 'checks_stale':
      return {
        message: t('sub.refused.stale', { name: d.applicationId ? ctx.nameOf(str(d.applicationId)) : t('activity.traveler') }),
        target: d.applicationId ? { kind: 'traveler', applicationId: str(d.applicationId) } : undefined,
      };
    case 'mfa_required':
      return { message: t('sub.refused.mfa'), target: { kind: 'stepUp' } };
    case 'conflict':
    case 'version_conflict':
    case 'filing_submitted':
      return { message: t('sub.refused.conflict'), target: { kind: 'reload' } };
    default:
      return { message: t('sub.refused.other') };
  }
}

/** Ticking a step (7.3). */
export function stepRefusal(r: Refusal, nameOf: (applicationId: string) => string): string {
  switch (r.code) {
    case 'step_out_of_order': return t('step.refused.order');
    case 'not_ready': return t('sub.refused.notReady', { name: r.details.applicationId ? nameOf(str(r.details.applicationId)) : t('activity.traveler') });
    case 'use_record_gov_fee_payment': return t('sub.step.blocked.payment');
    case 'use_set_government_reference': return t('step.auto.reference');
    case 'step_from_consent': case 'step_not_tracked': return t('step.refused.notTicked');
    case 'filing_submitted': case 'conflict': return t('error.conflict');
    case 'mfa_required': return t('sub.refused.mfa');
    default: return t('step.refused.other');
  }
}

/** Saving the government reference (7.6). */
export function referenceRefusal(r: Refusal): string {
  switch (r.code) {
    case 'reference_missing': return t('ref.required');
    case 'reference_duplicate': return t('ref.duplicate', { orderNo: str(r.details.orderNo) });
    case 'reference_is_passport_number': return t('ref.isPassport');
    case 'filing_submitted': case 'conflict': return t('error.conflict');
    default: return t('error.generic');
  }
}

/** Mark ready (5.2). */
export function readyRefusal(r: Refusal): string {
  switch (r.code) {
    case 'order_not_paid': return t('ready.refused.unpaid');
    case 'check_failures': return t('ready.refused.failed');
    case 'no_check_run': case 'checks_not_rerun': case 'checks_stale': return t('ready.refused.other');
    case 'illegal_transition': case 'conflict': case 'version_conflict': return t('error.conflict');
    default: return t('error.generic');
  }
}

/** Record decision (8.5). */
export function decisionRefusal(r: Refusal): { message: string; field?: 'reference' | 'date' | 'file' } {
  switch (r.code) {
    case 'illegal_transition': return { message: t(r.details.status === 'approved' || r.details.status === 'rejected' ? 'rd.already' : 'rd.notSubmitted') };
    case 'decision_incomplete':
      return r.details.field === 'file' ? { message: t('rd.file.required'), field: 'file' } : { message: t('rd.reference.required'), field: 'reference' };
    case 'reference_is_passport_number': return { message: t('rd.reference.isPassport'), field: 'reference' };
    case 'invalid_input':
      // The service allows a date from the payment date (Israel time) to today.
      return r.details.field === 'decisionDate' ? { message: t('rd.date.range'), field: 'date' } : { message: t('rd.failed') };
    case 'file_integrity_failed': case 'document_type_not_accepted': return { message: t('rd.file.failed'), field: 'file' };
    case 'file_deleted': return { message: t('rd.file.failed'), field: 'file' };
    default: return { message: t('rd.failed') };
  }
}

/**
 * Everything else: one sentence per code. `passportDataKey` picks the wording for the traveler-facing
 * message (request info) or for internal text (reasons, notes, reports).
 */
export function genericRefusal(r: Refusal, passportDataKey: MessageKey = 'error.passportData.internal'): string {
  switch (r.code) {
    case 'sensitive_data_in_text': return t(passportDataKey);
    case 'conflict': case 'version_conflict': case 'illegal_transition': case 'filing_submitted': return t('error.conflict');
    case 'admin_required': case 'forbidden': return t('error.forbidden.title');
    case 'mfa_required': return t('sub.refused.mfa');
    case 'info_request_open': return t('ri.refused.open');
    case 'already_assigned': return t('queue.assign.taken', { name: str(r.details.assignedToName, t('activity.someone')) });
    // The service sends the amount left in minor units of the charge currency (ILS); review N9.
    case 'refund_exceeds_line': return t('refund.tooMuch', { left: formatMoney(Number(r.details.refundableMinor ?? 0), 'ILS') });
    case 'order_not_paid': return t('refund.unpaid');
    case 'cannot_go_live': return t('countries.cannotLive', { reason: str(r.details.reason) });
    case 'not_overridable': return t('override.refused');
    case 'checks_stale': return t('ready.refused.other');
    case 'config_version_unavailable': return t('error.configVersion');
    case 'file_integrity_failed': return t('error.fileIntegrity');
    case 'database_error': return t('error.generic');
    default: return t('error.generic');
  }
}
