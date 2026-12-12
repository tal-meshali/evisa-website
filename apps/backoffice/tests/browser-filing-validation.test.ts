/** "Validate & pay" (lib/browser-filing/validation.ts): the transitions after a live hand-over, with fake runs and fake windows. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  claimValidation, closeValidation, enterValidation, finishValidation, isValidationHandover, mayRecord, releaseValidation, validationChecklist, validationRecorded,
  type ValidationRun, type WindowLike,
} from '@/lib/browser-filing/validation';

type Staff = { id: string };
const ana: Staff = { id: 'staff-ana' };
const ben: Staff = { id: 'staff-ben' };
const MIN = 60_000;

function fakeWindow() {
  const calls: string[] = [];
  const page: WindowLike = {
    bringToFront: async () => { calls.push('front'); },
    close: async () => { calls.push('page.close'); },
    context: () => ({ browser: () => ({ close: async () => { calls.push('browser.close'); } }) }),
  };
  return { page, calls };
}

/** A run as the back office holds it once the live driver returned handedOver at "review". */
function handedOver() {
  const w = fakeWindow();
  const run: ValidationRun<Staff> = {
    status: 'handedOver', step: 'review', reason: null, detail: 'a person validates on the file page', waitingFor: null, endedAt: new Date(),
    validationBy: null, validationUntil: null, validator: null, page: w.page, validation: null,
  };
  return { run, calls: w.calls };
}

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-12-12T10:00:00Z')); });
afterEach(() => { vi.useRealTimers(); });

describe('Validate & pay', () => {
  it('only a live hand-over on the file page with submitting allowed starts it', () => {
    expect(isValidationHandover({ status: 'handedOver', step: 'review' }, true)).toBe(true);
    expect(isValidationHandover({ status: 'handedOver', step: 'review' }, false)).toBe(false);
    expect(isValidationHandover({ status: 'handedOver', step: 'attachments' }, true)).toBe(false); // family: Add beneficiary by hand
    expect(isValidationHandover({ status: 'stopped', step: 'review' }, true)).toBe(false); // submitDisabled dry run
  });

  it('handedOver review → awaiting validation → claimed → recorded → paid, window closed', async () => {
    const { run, calls } = handedOver();
    const onTimeout = vi.fn();
    enterValidation(run, { waitMs: 120 * MIN, onTimeout });
    expect(run).toMatchObject({ status: 'awaitingValidation', waitingFor: { kind: 'validation' }, validationBy: null });
    expect(run.validationUntil?.toISOString()).toBe('2026-12-12T12:00:00.000Z');
    expect(calls).toEqual([]); // nothing touches the page on hand-over

    expect(await claimValidation(run, ana)).toEqual({ ok: true });
    expect(run.validationBy).toBe('staff-ana');
    expect(calls).toEqual(['front']); // the only call on the page before the end

    // Only the claimer records; before every step is recorded, Finish is refused and the window stays.
    expect(mayRecord(run, 'staff-ana')).toEqual({ ok: true });
    expect(mayRecord(run, 'staff-ben')).toEqual({ ok: false, code: 'claimed' });
    expect(await finishValidation(run, ben, true)).toEqual({ ok: false, code: 'notYours' });
    expect(await finishValidation(run, ana, false)).toEqual({ ok: false, code: 'notRecorded' });
    expect(run.status).toBe('awaitingValidation');

    expect(await finishValidation(run, ana, true)).toEqual({ ok: true });
    expect(run).toMatchObject({ status: 'paid', waitingFor: null, validationUntil: null, page: null, validation: null });
    expect(calls).toEqual(['front', 'browser.close']);
    vi.advanceTimersByTime(500 * MIN);
    expect(onTimeout).not.toHaveBeenCalled(); // the timer was cleared
    expect(mayRecord(run, 'staff-ben')).toEqual({ ok: true }); // no longer guarded once finished
  });

  it('one claim at a time; release gives the window back; nobody records before a claim', async () => {
    const { run } = handedOver();
    enterValidation(run, { waitMs: 120 * MIN, onTimeout: () => undefined });
    expect(mayRecord(run, 'staff-ana')).toEqual({ ok: false, code: 'claimFirst' });
    expect(await claimValidation(run, ana)).toEqual({ ok: true });
    expect(await claimValidation(run, ben)).toEqual({ ok: false, code: 'claimed' });
    expect(await claimValidation(run, ana)).toEqual({ ok: true }); // the claimer again: fine
    expect(releaseValidation(run, ben)).toEqual({ ok: false, code: 'notYours' });
    expect(await closeValidation(run, ben)).toEqual({ ok: false, code: 'claimed' });
    expect(releaseValidation(run, ana)).toEqual({ ok: true });
    expect(run).toMatchObject({ status: 'awaitingValidation', validationBy: null });
    expect(await claimValidation(run, ben)).toEqual({ ok: true });
    expect(run.validationBy).toBe('staff-ben');
  });

  it('cancel: the window closes, the run is stopped, nothing more can be claimed', async () => {
    const { run, calls } = handedOver();
    const onTimeout = vi.fn();
    enterValidation(run, { waitMs: 120 * MIN, onTimeout });
    await claimValidation(run, ana);
    expect(await closeValidation(run, ana)).toEqual({ ok: true });
    expect(run).toMatchObject({ status: 'stopped', reason: 'closed', validationBy: null, page: null });
    expect(calls).toEqual(['front', 'browser.close']);
    expect(await claimValidation(run, ben)).toEqual({ ok: false, code: 'notWaiting' });
    expect(await finishValidation(run, ana, true)).toEqual({ ok: false, code: 'notWaiting' });
    vi.advanceTimersByTime(500 * MIN);
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('timeout: the window closes after the wait, the claim is dropped, a person task is raised', async () => {
    const { run, calls } = handedOver();
    const onTimeout = vi.fn();
    enterValidation(run, { waitMs: 120 * MIN, onTimeout });
    vi.advanceTimersByTime(60 * MIN);
    await claimValidation(run, ana); // a claim starts the wait again
    expect(run.validationUntil?.toISOString()).toBe('2026-12-12T13:00:00.000Z');
    vi.advanceTimersByTime(119 * MIN);
    expect(run.status).toBe('awaitingValidation');
    vi.advanceTimersByTime(1 * MIN);
    expect(run).toMatchObject({ status: 'stopped', reason: 'timeout', validationBy: null, validator: null, page: null });
    expect(run.detail).toContain('120 minutes');
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(calls).toEqual(['front', 'browser.close']);
  });

  it('a window without a browser handle is closed as a page', async () => {
    const { run } = handedOver();
    const calls: string[] = [];
    run.page = { bringToFront: async () => undefined, close: async () => { calls.push('page.close'); }, context: () => ({ browser: () => null }) };
    enterValidation(run, { waitMs: MIN, onTimeout: () => undefined });
    await closeValidation(run, ana);
    expect(calls).toEqual(['page.close']);
  });
});

describe('Validate & pay checklist', () => {
  const steps = [
    { kind: 'review', label: 'Check every field against the passports. Validation is final', done: false },
    { kind: 'finalSubmit', label: 'Validate the application', done: false },
    { kind: 'payment', label: 'Pay the government fee with the company card', done: false },
  ];
  it('processing as paid, fee from the order, card labels only', () => {
    const base = { steps, productCode: 'evisa-standard', feeDue: [{ amountMinor: 154000, currency: 'MAD' }], cards: ['Company card', 'Visa 4580123412341234'], reference: 'ISR-26-012346' };
    const std = validationChecklist({ ...base, urgentTrack: false });
    expect(std).toMatchObject({ review: steps[0]!.label, finalSubmit: 'Validate the application', processing: 'standard', fee: { amountMinor: 154000, currency: 'MAD' }, reference: 'ISR-26-012346' });
    expect(std.cards).toEqual(['Company card']); // something that looks like a card number is never shown
    expect(validationChecklist({ ...base, urgentTrack: true }).processing).toBe('express');
    expect(validationChecklist({ ...base, urgentTrack: false, productCode: 'evisa-express' }).processing).toBe('express');
  });
  it('recorded = review, validation and payment ticked and the reference saved', () => {
    const done = steps.map((s) => ({ ...s, done: true }));
    expect(validationRecorded({ steps: done, governmentReference: 'ISR-26-012346' })).toBe(true);
    expect(validationRecorded({ steps: done, governmentReference: null })).toBe(false);
    expect(validationRecorded({ steps: done.map((s) => (s.kind === 'payment' ? { ...s, done: false } : s)), governmentReference: 'ISR-26-012346' })).toBe(false);
  });
});
