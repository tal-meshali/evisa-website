/** When a filing's run may start (lib/browser-filing/decide.ts). */
import { describe, expect, it } from 'vitest';
import { requestNumber, startPlan, startRefusal } from '@/lib/browser-filing/decide';

describe('startRefusal', () => {
  const base = { filingId: 'b', open: [] as string[], live: true, auto: true, maxOpen: 2 };
  it('one live run at a time, whoever starts it: the runs share the agency mailbox', () => {
    expect(startRefusal(base)).toBeNull();
    expect(startRefusal({ ...base, open: ['a'] })).toBe('busy');
    expect(startRefusal({ ...base, open: ['a'], auto: false })).toBe('mailboxBusy');
  });
  it('never two runs of one filing', () => {
    for (const live of [true, false]) for (const auto of [true, false]) expect(startRefusal({ ...base, live, auto, open: ['b'] })).toBe('running');
  });
  it('the mock keeps its limit for automatic starts only', () => {
    expect(startRefusal({ ...base, live: false, open: ['a'] })).toBeNull();
    expect(startRefusal({ ...base, live: false, open: ['a', 'c'] })).toBe('busy');
    expect(startRefusal({ ...base, live: false, auto: false, open: ['a', 'c'] })).toBeNull();
  });
});

describe('startPlan', () => {
  const REF = 'ISR-26-000001';
  const ended = new Date('2026-12-25T10:00:00Z');
  const run = (reference: string | null) => ({ reference, endedAt: ended });
  const none = { reference: null, at: null };
  it('a live filing with a portal request continues it: from the last run, or from the saved reference after a restart', () => {
    expect(startPlan({ live: true, run: run(REF), saved: none })).toEqual({ kind: 'resume', reference: REF });
    expect(startPlan({ live: true, run: null, saved: { reference: ` ${REF.toLowerCase()} `, at: ended } })).toEqual({ kind: 'resume', reference: REF });
    // A new run that stopped before it had a number: the saved request is still the one there is.
    expect(startPlan({ live: true, run: run(null), saved: { reference: REF, at: ended } })).toEqual({ kind: 'resume', reference: REF });
  });
  it('a reference saved after the run ended is a correction and wins; an older one does not', () => {
    const saved = (at: string) => ({ reference: 'ISR-26-000002', at: new Date(at) });
    expect(startPlan({ live: true, run: run(REF), saved: saved('2026-12-25T10:05:00Z') })).toMatchObject({ reference: 'ISR-26-000002' });
    expect(startPlan({ live: true, run: run(REF), saved: saved('2026-12-25T09:00:00Z') })).toMatchObject({ reference: REF });
  });
  it('a new request only without a number, or when a person asks; it names the one left on the portal', () => {
    expect(startPlan({ live: true, run: run(null), saved: none })).toEqual({ kind: 'new', known: null });
    expect(startPlan({ live: true, newRequest: true, run: run(REF), saved: none })).toEqual({ kind: 'new', known: REF });
  });
  it('never guesses with a reference that is not a request number', () => {
    expect(startPlan({ live: true, run: null, saved: { reference: 'E-VISA 77', at: ended } })).toEqual({ kind: 'badReference', reference: 'E-VISA 77' });
    expect(startPlan({ live: true, newRequest: true, run: null, saved: { reference: 'E-VISA 77', at: ended } }).kind).toBe('new');
  });
  it('the mock starts from the beginning, as before; an automatic start is never a resume', () => {
    expect(startPlan({ live: false, run: run(REF), saved: { reference: REF, at: ended } })).toEqual({ kind: 'new', known: null });
    expect(startPlan({ live: true, auto: true, run: null, saved: none }).kind).toBe('new');
  });
  it('reads the request from a traveler\'s number', () => {
    expect(requestNumber('ISR-26-000001-02')).toBe(REF);
    expect([requestNumber('ISR-26-1'), requestNumber(''), requestNumber(null)]).toEqual([null, null, null]);
  });
});
