/**
 * Application status machine. Pure decision: given the facts and a command, allow (with the target status)
 * or refuse (with a reason code). `transition()` in @evisa/db gathers the facts and is the only writer.
 */
import type { Actor, ApplicationStatus, Command, DecisionOutcome } from './types';

export type TransitionRefusal =
  | 'illegal_transition'
  | 'order_not_paid'
  | 'staff_required'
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
  /** returnToDraft: the answers or trip answers changed after the application was marked ready. */
  answersChanged?: boolean;
  /** markSubmitted: the application's filing. */
  filing?: {
    governmentReference: string | null;
    byHandSteps: ReadonlyArray<{ done: boolean; doneByKind: Actor['kind'] | null }>;
  } | null;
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

/** Which statuses each command may start from. `recordDecision` targets depend on the outcome. */
export const TRANSITIONS: Readonly<Record<Command, { from: readonly ApplicationStatus[]; to: readonly ApplicationStatus[] }>> = {
  requestInfo: { from: ['draft', 'ready_to_submit'], to: ['needs_info'] },
  travelerResolved: { from: ['needs_info'], to: ['draft'] },
  markReady: { from: ['draft'], to: ['ready_to_submit'] },
  returnToDraft: { from: ['ready_to_submit'], to: ['draft'] },
  markSubmitted: { from: ['ready_to_submit'], to: ['submitted'] },
  recordDecision: { from: ['submitted'], to: ['approved', 'rejected'] },
};

const refuse = (reason: TransitionRefusal): TransitionDecision => ({ ok: false, reason });

function staffRefusal(actor: Actor): TransitionRefusal | null {
  if (actor.kind !== 'staff' || !actor.role) return 'staff_required';
  if (!(actor.mfaVerifiedAt instanceof Date) || Number.isNaN(actor.mfaVerifiedAt.getTime())) return 'mfa_required';
  return null;
}

export function decideTransition(facts: TransitionFacts, command: Command): TransitionDecision {
  const t = TRANSITIONS[command];
  if (!t || !t.from.includes(facts.status)) return refuse('illegal_transition');
  const from = facts.status;
  if (!facts.orderPaid) return refuse('order_not_paid');

  switch (command) {
    case 'requestInfo': {
      const r = staffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.infoRequestCreated) return refuse('info_request_missing');
      return { ok: true, from, to: 'needs_info' };
    }
    case 'travelerResolved': {
      if (facts.actor.kind !== 'traveler') return refuse('traveler_required');
      if (facts.unreplacedInfoItems === undefined || facts.unreplacedInfoItems > 0)
        return refuse('info_items_not_replaced');
      if (!facts.checksRerun) return refuse('checks_not_rerun');
      return { ok: true, from, to: 'draft' };
    }
    case 'markReady': {
      // Tal 2026-12-05: a paid application whose automatic checks all pass is ready at once (the system marks it;
      // the traveler is responsible for their data). Staff still mark ready after overriding a failed check.
      const r = facts.actor.kind === 'system' ? null : staffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.latestCheckRun) return refuse('no_check_run');
      if (facts.latestCheckRun.current === false) return refuse('checks_stale');
      if (facts.latestCheckRun.failuresWithoutOverride > 0) return refuse('check_failures');
      return { ok: true, from, to: 'ready_to_submit' };
    }
    case 'returnToDraft': {
      // Not a person's decision: it follows from an edit, so any actor's edit may cause it.
      if (!facts.answersChanged) return refuse('illegal_transition');
      return { ok: true, from, to: 'draft' };
    }
    case 'markSubmitted': {
      const r = staffRefusal(facts.actor);
      if (r) return refuse(r);
      if (!facts.filing) return refuse('filing_missing');
      for (const s of facts.filing.byHandSteps) {
        if (!s.done) return refuse('by_hand_step_not_ticked');
        if (s.doneByKind !== 'staff') return refuse('by_hand_step_not_ticked_by_staff');
      }
      if (!facts.filing.governmentReference?.trim()) return refuse('government_reference_missing');
      return { ok: true, from, to: 'submitted' };
    }
    case 'recordDecision': {
      const r = staffRefusal(facts.actor);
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
export const TRAVELER_EDITABLE: readonly ApplicationStatus[] = ['draft', 'needs_info'];
/** Statuses that are final. */
export const FINAL_STATUSES: readonly ApplicationStatus[] = ['approved', 'rejected'];
