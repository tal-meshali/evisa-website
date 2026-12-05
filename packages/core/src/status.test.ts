import { describe, expect, it } from 'vitest';
import { decideTransition, TRANSITIONS, type TransitionFacts } from './status';
import { APPLICATION_STATUSES, COMMANDS, type Actor, type ApplicationStatus, type Command } from './types';

const staff: Actor = { kind: 'staff', id: 's1', role: 'agent', mfaVerifiedAt: new Date() };
const traveler: Actor = { kind: 'traveler', id: 'u1' };
const system: Actor = { kind: 'system', id: 'job' };

/** Facts under which every guard of every command is satisfied; only the status varies. */
const allGood = (status: ApplicationStatus, command: Command): TransitionFacts => ({
  status,
  actor: command === 'travelerResolved' ? traveler : staff,
  orderPaid: true,
  infoRequestCreated: true,
  unreplacedInfoItems: 0,
  checksRerun: true,
  latestCheckRun: { failuresWithoutOverride: 0 },
  answersChanged: true,
  filing: { governmentReference: 'REF-1', byHandSteps: [{ done: true, doneByKind: 'staff' }] },
  decision: { outcome: 'approved', governmentReference: 'REF-1', decisionDate: '2026-12-01', fileSha256: 'ab' },
});

const LEGAL: Record<Command, Partial<Record<ApplicationStatus, ApplicationStatus>>> = {
  requestInfo: { draft: 'needs_info', ready_to_submit: 'needs_info' },
  travelerResolved: { needs_info: 'draft' },
  markReady: { draft: 'ready_to_submit' },
  returnToDraft: { ready_to_submit: 'draft' },
  markSubmitted: { ready_to_submit: 'submitted' },
  recordDecision: { submitted: 'approved' },
};

describe('status machine: every status x command pair', () => {
  for (const command of COMMANDS) {
    for (const status of APPLICATION_STATUSES) {
      const expected = LEGAL[command][status];
      it(`${command} from ${status} is ${expected ? `allowed → ${expected}` : 'refused'}`, () => {
        const d = decideTransition(allGood(status, command), command);
        if (expected) expect(d).toEqual({ ok: true, from: status, to: expected });
        else expect(d).toEqual({ ok: false, reason: 'illegal_transition' });
      });
    }
  }

  it('covers 36 pairs of which 7 are legal', () => {
    const legal = COMMANDS.flatMap((c) => APPLICATION_STATUSES.filter((s) => TRANSITIONS[c].from.includes(s)));
    expect(COMMANDS.length * APPLICATION_STATUSES.length).toBe(36);
    expect(legal).toHaveLength(7);
  });

  it('refuses an unknown command', () => {
    expect(decideTransition(allGood('draft', 'markReady'), 'approve' as Command)).toEqual({ ok: false, reason: 'illegal_transition' });
  });
});

describe('status machine: guards', () => {
  const refuses = (command: Command, status: ApplicationStatus, patch: Partial<TransitionFacts>, reason: string) =>
    expect(decideTransition({ ...allGood(status, command), ...patch }, command)).toEqual({ ok: false, reason });

  it('needs a paid order for every command', () => {
    for (const command of COMMANDS) {
      const status = TRANSITIONS[command].from[0]!;
      refuses(command, status, { orderPaid: false }, 'order_not_paid');
    }
  });

  it('staff commands refuse travelers, system actors, staff without role or second factor', () => {
    for (const command of ['requestInfo', 'markReady', 'markSubmitted', 'recordDecision'] as const) {
      const status = TRANSITIONS[command].from[0]!;
      refuses(command, status, { actor: traveler }, 'staff_required');
      if (command !== 'markReady') refuses(command, status, { actor: system }, 'staff_required');
      refuses(command, status, { actor: { kind: 'staff', id: 's' } }, 'staff_required');
      refuses(command, status, { actor: { kind: 'staff', id: 's', role: 'admin' } }, 'mfa_required');
    }
  });

  it('requestInfo needs an info request', () => refuses('requestInfo', 'draft', { infoRequestCreated: false }, 'info_request_missing'));

  it('travelerResolved needs the traveler, every item replaced and checks re-run', () => {
    refuses('travelerResolved', 'needs_info', { actor: staff }, 'traveler_required');
    refuses('travelerResolved', 'needs_info', { unreplacedInfoItems: 1 }, 'info_items_not_replaced');
    refuses('travelerResolved', 'needs_info', { unreplacedInfoItems: undefined }, 'info_items_not_replaced');
    refuses('travelerResolved', 'needs_info', { checksRerun: false }, 'checks_not_rerun');
  });

  it('the system marks ready when the checks pass (Tal 2026-12-05), under the same check rules as staff', () => {
    refuses('markReady', 'draft', { actor: system, latestCheckRun: { current: true, failuresWithoutOverride: 1 } }, 'check_failures');
    refuses('markReady', 'draft', { actor: system, latestCheckRun: { current: false, failuresWithoutOverride: 0 } }, 'checks_stale');
    refuses('markReady', 'draft', { actor: system, latestCheckRun: undefined }, 'no_check_run');
    refuses('markReady', 'draft', { actor: system, orderPaid: false }, 'order_not_paid');
  });

  it('markReady needs a check run with no failure left', () => {
    refuses('markReady', 'draft', { latestCheckRun: null }, 'no_check_run');
    refuses('markReady', 'draft', { latestCheckRun: { failuresWithoutOverride: 2 } }, 'check_failures');
  });

  it('markSubmitted needs every by-hand step ticked by staff and a government reference', () => {
    refuses('markReady', 'draft', { latestCheckRun: { failuresWithoutOverride: 0, current: false } }, 'checks_stale');
    refuses('returnToDraft', 'ready_to_submit', { answersChanged: false }, 'illegal_transition');
    refuses('markReady', 'draft', { actor: { kind: 'staff', id: 's', role: 'agent', mfaVerifiedAt: new Date('x') } }, 'mfa_required');
    refuses('markSubmitted', 'ready_to_submit', { filing: null }, 'filing_missing');
    refuses('markSubmitted', 'ready_to_submit', { filing: { governmentReference: 'R', byHandSteps: [{ done: true, doneByKind: 'staff' }, { done: false, doneByKind: null }] } }, 'by_hand_step_not_ticked');
    refuses('markSubmitted', 'ready_to_submit', { filing: { governmentReference: 'R', byHandSteps: [{ done: true, doneByKind: 'system' }] } }, 'by_hand_step_not_ticked_by_staff');
    refuses('markSubmitted', 'ready_to_submit', { filing: { governmentReference: null, byHandSteps: [{ done: true, doneByKind: 'staff' }] } }, 'government_reference_missing');
    refuses('markSubmitted', 'ready_to_submit', { filing: { governmentReference: '  ', byHandSteps: [] } }, 'government_reference_missing');
  });

  it('recordDecision needs a complete decision and goes to its outcome', () => {
    refuses('recordDecision', 'submitted', { decision: null }, 'decision_missing');
    refuses('recordDecision', 'submitted', { decision: { outcome: 'approved', governmentReference: '', decisionDate: '2026-12-01', fileSha256: 'x' } }, 'decision_incomplete');
    refuses('recordDecision', 'submitted', { decision: { outcome: 'approved', governmentReference: 'R', decisionDate: null, fileSha256: 'x' } }, 'decision_incomplete');
    refuses('recordDecision', 'submitted', { decision: { outcome: 'approved', governmentReference: 'R', decisionDate: '2026-12-01', fileSha256: null } }, 'decision_incomplete');
    const d = decideTransition({ ...allGood('submitted', 'recordDecision'), decision: { outcome: 'rejected', governmentReference: 'R', decisionDate: '2026-12-01', fileSha256: 'x' } }, 'recordDecision');
    expect(d).toEqual({ ok: true, from: 'submitted', to: 'rejected' });
  });
});
