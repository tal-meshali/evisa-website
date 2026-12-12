import { describe, expect, it } from 'vitest';
import { computeFilingDeadline, hardDeadline, pausePromise, promiseDeadline, promiseDeadlineWithPauses, resumePromise } from './deadline';
import { addWorkingMs, workingMsBetween, zonedParts, zonedTimeToUtc, type WorkWeek } from './worktime';
import { POLICY } from './policy';

const week: WorkWeek = POLICY.workWeek;
/** Local Jerusalem wall time → instant. */
const il = (s: string) => {
  const m = /^(\d+)-(\d+)-(\d+) (\d+):(\d+)$/.exec(s)!;
  return zonedTimeToUtc(+m[1]!, +m[2]!, +m[3]!, +m[4]!, +m[5]!, 'Asia/Jerusalem');
};
const local = (d: Date) => {
  const p = zonedParts(d, 'Asia/Jerusalem');
  const z = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${z(p.month)}-${z(p.day)} ${z(p.hour)}:${z(p.minute)}`;
};
const H = 3_600_000;

describe('time zone helpers', () => {
  it('converts winter (UTC+2) and summer (UTC+3) wall time', () => {
    expect(il('2026-12-01 09:00').toISOString()).toBe('2026-12-01T07:00:00.000Z');
    expect(il('2026-07-01 09:00').toISOString()).toBe('2026-07-01T06:00:00.000Z');
  });
  it('knows the weekday in Jerusalem, not in UTC', () => {
    // Saturday 23:30 UTC is already Sunday in Jerusalem.
    expect(zonedParts(new Date('2026-12-05T23:30:00Z'), 'Asia/Jerusalem').weekday).toBe(0);
  });
});

describe('working hours (Sunday to Thursday, 09:00 to 17:00 Jerusalem)', () => {
  // 2026-11-29 is a Sunday; 2026-12-03 a Thursday; 12-04 Friday; 12-05 Saturday.
  it('adds hours inside one day', () => expect(local(addWorkingMs(il('2026-11-29 10:00'), 4 * H, week))).toBe('2026-11-29 14:00'));
  it('lands exactly on the cutoff', () => expect(local(addWorkingMs(il('2026-11-29 09:00'), 8 * H, week))).toBe('2026-11-29 17:00'));
  it('rolls over the cutoff to the next morning', () => expect(local(addWorkingMs(il('2026-11-29 15:00'), 4 * H, week))).toBe('2026-11-30 11:00'));
  it('paid one minute before the cutoff uses that minute', () => expect(local(addWorkingMs(il('2026-11-29 16:59'), 1 * H, week))).toBe('2026-11-30 09:59'));
  it('paid at the cutoff starts the next working morning', () => expect(local(addWorkingMs(il('2026-11-29 17:00'), 1 * H, week))).toBe('2026-11-30 10:00'));
  it('paid after the cutoff starts the next working morning', () => expect(local(addWorkingMs(il('2026-11-29 21:30'), 2 * H, week))).toBe('2026-11-30 11:00'));
  it('paid before opening starts at opening', () => expect(local(addWorkingMs(il('2026-11-30 06:00'), 2 * H, week))).toBe('2026-11-30 11:00'));
  it('Thursday afternoon rolls over the weekend to Sunday', () => expect(local(addWorkingMs(il('2026-12-03 15:00'), 4 * H, week))).toBe('2026-12-06 11:00'));
  it('paid on Friday or Saturday starts Sunday 09:00', () => {
    expect(local(addWorkingMs(il('2026-12-04 10:00'), 3 * H, week))).toBe('2026-12-06 12:00');
    expect(local(addWorkingMs(il('2026-12-05 23:00'), 3 * H, week))).toBe('2026-12-06 12:00');
  });
  it('multi-day promises count eight hours per working day', () => expect(local(addWorkingMs(il('2026-12-02 13:00'), 16 * H, week))).toBe('2026-12-06 13:00'));
  it('keeps wall-clock hours across the daylight-saving change', () => {
    // Clocks go forward on Friday 2027-03-26.
    expect(local(addWorkingMs(il('2027-03-25 16:00'), 2 * H, week))).toBe('2027-03-28 10:00');
  });
  it('measures working time between two instants', () => {
    expect(workingMsBetween(il('2026-12-03 15:00'), il('2026-12-06 11:00'), week)).toBe(4 * H);
    expect(workingMsBetween(il('2026-12-04 08:00'), il('2026-12-05 20:00'), week)).toBe(0);
    expect(workingMsBetween(il('2026-12-06 11:00'), il('2026-12-03 15:00'), week)).toBe(0);
    expect(workingMsBetween(il('2026-11-29 00:00'), il('2026-12-06 00:00'), week)).toBe(40 * H);
  });
  it('addWorkingMs and workingMsBetween agree', () => {
    const from = il('2026-12-01 16:10');
    for (const h of [0.5, 3, 8, 21, 40]) expect(workingMsBetween(from, addWorkingMs(from, h * H, week), week)).toBe(h * H);
  });
});

describe('filing deadline', () => {
  const timing = { filingPromiseHours: 8, latestDaysBeforeArrival: 7 };

  it('is our promise when the trip is far away', () => {
    const d = computeFilingDeadline({ paidAt: il('2026-11-29 12:00'), timing, arrivalDate: '2027-02-01' });
    expect(local(d.promiseDeadlineAt)).toBe('2026-11-30 12:00');
    expect(local(d.hardDeadlineAt)).toBe('2027-01-25 17:00');
    expect(d.binding).toBe('promise');
    expect(d.filingDeadlineAt).toEqual(d.promiseDeadlineAt);
  });

  it('is the country last safe date when that is sooner', () => {
    // Arrival Monday 2026-12-07, last safe date 2026-11-30 (Monday) 17:00; paid Monday 14:00 → promise Tuesday 14:00.
    const d = computeFilingDeadline({ paidAt: il('2026-11-30 14:00'), timing, arrivalDate: '2026-12-07' });
    expect(local(d.hardDeadlineAt)).toBe('2026-11-30 17:00');
    expect(d.binding).toBe('country');
    expect(d.filingDeadlineAt).toEqual(d.hardDeadlineAt);
  });

  it('moves a last safe date that falls on the weekend back to Thursday', () => {
    // Arrival 2026-12-12 minus 7 = Saturday 2026-12-05 → Thursday 2026-12-03 17:00.
    expect(local(hardDeadline(timing, '2026-12-12'))).toBe('2026-12-03 17:00');
    expect(local(hardDeadline(timing, '2026-12-11'))).toBe('2026-12-03 17:00'); // Friday
    expect(local(hardDeadline(timing, '2026-12-13'))).toBe('2026-12-06 17:00'); // Sunday stays
  });

  it('weekend payment: promise counted from Sunday morning', () => {
    expect(local(promiseDeadline(il('2026-12-04 22:00'), 8))).toBe('2026-12-06 17:00');
  });

  it('pauses the promise clock during needs_fixes and resumes with the time that was left', () => {
    const d = computeFilingDeadline({ paidAt: il('2026-11-29 09:00'), timing, arrivalDate: '2027-02-01' }); // promise Sunday 17:00
    const paused = pausePromise({ ...d, now: il('2026-11-29 12:00') });
    expect(paused.remainingMs).toBe(5 * H);
    expect(paused.filingDeadlineAt).toEqual(d.hardDeadlineAt); // only the hard deadline applies while paused
    // Traveler answers on Wednesday 16:00: five working hours left → Thursday 13:00.
    const resumed = resumePromise({ remainingMs: paused.remainingMs, previousPromiseDeadlineAt: d.promiseDeadlineAt, hardDeadlineAt: d.hardDeadlineAt, now: il('2026-12-02 16:00') });
    expect(local(resumed.promiseDeadlineAt)).toBe('2026-12-03 13:00');
    expect(resumed.binding).toBe('promise');
  });

  it('the hard deadline does not move while paused, and wins when the resumed promise passes it', () => {
    const d = computeFilingDeadline({ paidAt: il('2026-11-29 09:00'), timing, arrivalDate: '2026-12-09' }); // hard: Wed 2026-12-02 17:00
    const paused = pausePromise({ ...d, now: il('2026-11-29 12:00') });
    const resumed = resumePromise({ remainingMs: paused.remainingMs, previousPromiseDeadlineAt: d.promiseDeadlineAt, hardDeadlineAt: d.hardDeadlineAt, now: il('2026-12-02 16:00') });
    expect(resumed.hardDeadlineAt).toEqual(d.hardDeadlineAt);
    expect(resumed.binding).toBe('country');
    expect(local(resumed.filingDeadlineAt)).toBe('2026-12-02 17:00');
  });

  it('a promise already overdue when paused keeps its old deadline', () => {
    const d = computeFilingDeadline({ paidAt: il('2026-11-29 09:00'), timing, arrivalDate: '2027-02-01' });
    const paused = pausePromise({ ...d, now: il('2026-11-30 10:00') });
    expect(paused.remainingMs).toBe(0);
    const resumed = resumePromise({ remainingMs: 0, previousPromiseDeadlineAt: d.promiseDeadlineAt, hardDeadlineAt: d.hardDeadlineAt, now: il('2026-12-01 10:00') });
    expect(resumed.promiseDeadlineAt).toEqual(d.promiseDeadlineAt);
  });

  it('interval form: two pauses, and an open pause gives no promise deadline', () => {
    const paidAt = il('2026-11-29 09:00');
    const got = promiseDeadlineWithPauses(paidAt, 8, [
      { from: il('2026-11-29 12:00'), to: il('2026-11-30 09:00') },
      { from: il('2026-11-30 11:00'), to: il('2026-12-01 15:00') },
    ]);
    expect(local(got!)).toBe('2026-12-02 10:00');
    expect(promiseDeadlineWithPauses(paidAt, 8, [{ from: il('2026-11-29 12:00'), to: null }])).toBeNull();
  });
});
