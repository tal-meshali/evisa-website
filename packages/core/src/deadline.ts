/**
 * Filing deadline: the earlier of
 *  - our promise: `filingPromiseHours` working hours after payment (Sunday to Thursday, start to cutoff,
 *    Asia/Jerusalem by default from POLICY.workWeek); this clock pauses while an application is in needs_fixes;
 *  - the country's last safe apply date (cutoff hour on that date, moved back to a working day); never pauses.
 */
import type { Timing } from '@evisa/countries';
import { POLICY } from './policy';
import { lastSafeApplyDate } from './timing';
import type { IsoDate } from './types';
import { addWorkingMs, cutoffOnOrBefore, workingMsBetween, type WorkWeek } from './worktime';

export const DEFAULT_WORK_WEEK: WorkWeek = POLICY.workWeek;
const HOUR = 3_600_000;

export interface FilingDeadline {
  promiseDeadlineAt: Date;
  hardDeadlineAt: Date;
  /** The earlier of the two. */
  filingDeadlineAt: Date;
  /** Which one is binding. */
  binding: 'promise' | 'country';
}

const earlier = (promise: Date, hard: Date): Pick<FilingDeadline, 'filingDeadlineAt' | 'binding'> =>
  promise.getTime() <= hard.getTime()
    ? { filingDeadlineAt: promise, binding: 'promise' }
    : { filingDeadlineAt: hard, binding: 'country' };

export function promiseDeadline(paidAt: Date, filingPromiseHours: number, week: WorkWeek = DEFAULT_WORK_WEEK): Date {
  return addWorkingMs(paidAt, filingPromiseHours * HOUR, week);
}

export function hardDeadline(
  timing: Pick<Timing, 'latestDaysBeforeArrival'>,
  arrivalDate: IsoDate,
  week: WorkWeek = DEFAULT_WORK_WEEK,
): Date {
  return cutoffOnOrBefore(lastSafeApplyDate(timing, arrivalDate), week);
}

export function computeFilingDeadline(input: {
  paidAt: Date;
  timing: Pick<Timing, 'filingPromiseHours' | 'latestDaysBeforeArrival'>;
  arrivalDate: IsoDate;
  workWeek?: WorkWeek;
}): FilingDeadline {
  const week = input.workWeek ?? DEFAULT_WORK_WEEK;
  const promiseDeadlineAt = promiseDeadline(input.paidAt, input.timing.filingPromiseHours, week);
  const hardDeadlineAt = hardDeadline(input.timing, input.arrivalDate, week);
  return { promiseDeadlineAt, hardDeadlineAt, ...earlier(promiseDeadlineAt, hardDeadlineAt) };
}

/**
 * Pause the promise clock (an application entered needs_fixes). Returns the working time still left.
 * While paused only the country's hard deadline applies.
 */
export function pausePromise(input: {
  promiseDeadlineAt: Date;
  hardDeadlineAt: Date;
  now: Date;
  workWeek?: WorkWeek;
}): { remainingMs: number; filingDeadlineAt: Date } {
  const week = input.workWeek ?? DEFAULT_WORK_WEEK;
  return {
    remainingMs: workingMsBetween(input.now, input.promiseDeadlineAt, week),
    filingDeadlineAt: input.hardDeadlineAt,
  };
}

/**
 * Resume the promise clock (no application is in needs_fixes any more).
 * A promise that was already overdue when paused (remaining 0) keeps its old deadline.
 */
export function resumePromise(input: {
  remainingMs: number;
  previousPromiseDeadlineAt: Date;
  hardDeadlineAt: Date;
  now: Date;
  workWeek?: WorkWeek;
}): FilingDeadline {
  const week = input.workWeek ?? DEFAULT_WORK_WEEK;
  const promiseDeadlineAt =
    input.remainingMs > 0 ? addWorkingMs(input.now, input.remainingMs, week) : input.previousPromiseDeadlineAt;
  return { promiseDeadlineAt, hardDeadlineAt: input.hardDeadlineAt, ...earlier(promiseDeadlineAt, input.hardDeadlineAt) };
}

/**
 * Convenience for tests and reports: the promise deadline given a list of pause intervals
 * (`to: null` = still paused, in which case the result is null).
 */
export function promiseDeadlineWithPauses(
  paidAt: Date,
  filingPromiseHours: number,
  pauses: ReadonlyArray<{ from: Date; to: Date | null }>,
  week: WorkWeek = DEFAULT_WORK_WEEK,
): Date | null {
  let deadline = promiseDeadline(paidAt, filingPromiseHours, week);
  for (const p of [...pauses].sort((a, b) => a.from.getTime() - b.from.getTime())) {
    const remaining = workingMsBetween(p.from, deadline, week);
    if (p.to === null) return null;
    if (remaining > 0) deadline = addWorkingMs(p.to, remaining, week);
  }
  return deadline;
}
