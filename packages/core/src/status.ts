/**
 * Application status machine. Pure decision: given the facts and a command, allow (with the target status)
 * or refuse (with a reason code). `transition()` in @evisa/db gathers the facts and is the only writer.
 */
import type { Actor, ApplicationStatus, Command, DecisionOutcome } from './types';

export type TransitionRefusal =
  | 'illegal_transition'
  | 'order_not_paid'
  | 'staff_required'
  | 'system_required'
  | 'acknowledgement_basis_missing'
  | 'mfa_required'
  | 'traveler_required'
  | 'info_request_missing'
  | 'info_items_not_replaced'
  | 'checks_not_rerun'
  | 'no_check_run'
  | 'checks_stale'
  | 'check_failures'
  | 'filing_missing'
  | 'by_hand_step_not_ticked'
  | 'by_hand_step_not_ticked_by_staff'
  | 'government_reference_missing'
  | 'decision_missing'
  | 'decision_incomplete';

export interface TransitionFacts {
  status: ApplicationStatus;
  actor: Actor;
  orderPaid: boolean;
  /** requestInfo: an info request row is being written in the same transaction. */
  infoRequestCreated?: boolean;
  /** travelerResolved: requested items not yet replaced, and whether checks ran after the last edit. */
  unreplacedInfoItems?: number;
  checksRerun?: boolean;
  /** markReady: the latest check run, or null when none exists. */
  latestCheckRun?: { failuresWithoutOverride: number; /** false when the run was made for older answers or trip answers. */ current?: boolean } | null;
  /** recheck: the answers or trip answers changed after the request went to filing. */
  answersChanged?: boolean;
  /** markSubmitted: the application's filing. */
  filing?: {
    governmentReference: string | null;
    byHandSteps: ReadonlyArray<{ done: boolean; doneByKind: Actor['kind'] | null }>;
  } | null;
  /** acknowledge: what the change rests on: `mailbox:<Message-ID>` or `staff:<reason>`. Never a personal value. */
  acknowledgementBasis?: string | null;
  /** recordDecision: the decision row being written in the same transaction. */
  decision?: {
    outcome: DecisionOutcome;
    governmentReference: string | null;
    decisionDate: string | null;
    fileSha256: string | null;
  } | null;
}

export type TransitionDecision =
  | { ok: true; from: ApplicationStatus; to: ApplicationStatus }
  | { ok: false; reason: TransitionRefusal };

/**
 * Which statuses each command may start from. `recordDecision` targets depend on the outcome.
 *
 * The life of a request (plan, "How an order runs", Tal 2026-12-05):
 *   draft → paid → filing → submitted → in_process → approved | rejected, with needs_fixes as the side road
 * the customer leaves by fixing what was asked. Only draft is a person's doing; everything after it is set by
 * the payment, the checks, the browser run and the mailbox watcher. Staff can do each step too, as the fallback.
 */
export const TRANSITIONS: Readonly<Record<Command, { from: readonly ApplicationStatus[]; to: readonly ApplicationStatus[] }>> = {
  markPaid: { from: ['draft'], to: ['paid'] },
  requestInfo: { from: ['paid', 'filing', 'submitted', 'in_process'], to: ['needs_fixes'] },
  travelerResolved: { from: ['needs_fixes'], to: ['paid'] },
  markReady: { from: ['paid'], to: ['filing'] },
  recheck: { from: ['filing'], to: ['paid'] },
  markSubmitted: { from: ['filing'], to: ['submitted'] },
  acknowledge: { from: ['submitted'], to: ['in_process'] },
  recordDecision: { from: ['submitted', 'in_process'], to: ['approved', 'rejected'] },
};

const refuse = (reason: TransitionRefusal): TransitionDecision => ({ ok: false, reason });

function staffRefusal(actor: Actor): TransitionRefusal | null {
  if (actor.kind !== 'staff' || !actor.role) return 'staff_required';
  if (!(actor.mfaVerifiedAt instanceof Date) || Number.isNaN(actor.mfaVerifiedAt.getTime())) return 'mfa_required';
  return null;
}
/** The system (checks, browser run, mailbox watcher) or a signed-in staff member; never the traveler. */
const systemOrStaffRefusal = (actor: Actor): TransitionRefusal | null => (actor.kind === 'system' ? null : staffRefusal(actor));

export function decideTransition(facts: TransitionFacts, command: Command): TransitionDecision {
  const t = TRANSITIONS[command];
  if (!t || !t.from.includes(facts.status)) return refuse('illegal_transition');
  const from = facts.status;
  if (!facts.orderPaid) return refuse('order_not_paid');

  switch (command) {
    case 'markPaid': {
      // Set by the payment event only.
      if (facts.actor.kind !== 'system') return refuse('system_required');
      return { ok: true, from, to: 'paid' };
    }
    case 'requestInfo': {
      // Staff, our own checks, or the mailbox watcher after a government email. Always with a fix request
      // that names each item, so the customer knows what to do.
      const r = systemOrStaffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.infoRequestCreated) return refuse('info_request_missing');
      return { ok: true, from, to: 'needs_fixes' };
    }
    case 'travelerResolved': {
      if (facts.actor.kind !== 'traveler') return refuse('traveler_required');
      if (facts.unreplacedInfoItems === undefined || facts.unreplacedInfoItems > 0)
        return refuse('info_items_not_replaced');
      if (!facts.checksRerun) return refuse('checks_not_rerun');
      return { ok: true, from, to: 'paid' };
    }
    case 'markReady': {
      // Tal 2026-12-05: a paid request whose automatic checks all pass goes to filing at once (the system does
      // it; the traveler is responsible for their data). Staff do it after an admin overrode a failed check.
      const r = systemOrStaffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.latestCheckRun) return refuse('no_check_run');
      if (facts.latestCheckRun.current === false) return refuse('checks_stale');
      if (facts.latestCheckRun.failuresWithoutOverride > 0) return refuse('check_failures');
      return { ok: true, from, to: 'filing' };
    }
    case 'recheck': {
      // Not a person's decision: it follows from an edit, so any actor's edit may cause it.
      if (!facts.answersChanged) return refuse('illegal_transition');
      return { ok: true, from, to: 'paid' };
    }
    case 'markSubmitted': {
      // The browser run (system) or staff. Either way the CAPTCHA and the government payment were done by a
      // signed-in staff member, and the government reference is saved.
      const r = systemOrStaffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.filing) return refuse('filing_missing');
      for (const s of facts.filing.byHandSteps) {
        if (!s.done) return refuse('by_hand_step_not_ticked');
        if (s.doneByKind !== 'staff') return refuse('by_hand_step_not_ticked_by_staff');
      }
      if (!facts.filing.governmentReference?.trim()) return refuse('government_reference_missing');
      return { ok: true, from, to: 'submitted' };
    }
    case 'acknowledge': {
      // The mailbox watcher, from an email of the portal's own sender that names the reference; or staff.
      const r = systemOrStaffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.acknowledgementBasis?.trim()) return refuse('acknowledgement_basis_missing');
      return { ok: true, from, to: 'in_process' };
    }
    case 'recordDecision': {
      // The mailbox watcher from the government's email, or staff as the fallback.
      const r = systemOrStaffRefusal(facts.actor);
      if (r) return refuse(r);
      const d = facts.decision;
      if (!d) return refuse('decision_missing');
      if (d.outcome !== 'approved' && d.outcome !== 'rejected') return refuse('decision_incomplete');
      if (!d.governmentReference?.trim() || !d.decisionDate || !d.fileSha256) return refuse('decision_incomplete');
      return { ok: true, from, to: d.outcome };
    }
    default:
      return refuse('illegal_transition');
  }
}

/** Statuses in which the traveler may still edit answers. */
export const TRAVELER_EDITABLE: readonly ApplicationStatus[] = ['draft', 'needs_fixes'];
/** Statuses that are final. */
export const FINAL_STATUSES: readonly ApplicationStatus[] = ['approved', 'rejected'];
/** Paid and not yet with the government: our own work is still open (the filing promise runs). */
export const BEFORE_FILED_STATUSES: readonly ApplicationStatus[] = ['paid', 'needs_fixes', 'filing'];
/** With the government: filed and waiting for its answer. The mailbox watcher follows these. */
export const WITH_GOVERNMENT_STATUSES: readonly ApplicationStatus[] = ['submitted', 'in_process'];
/** Filed at some point: a government reference exists. */
export const FILED_STATUSES: readonly ApplicationStatus[] = ['submitted', 'in_process', 'approved', 'rejected'];
