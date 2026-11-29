/**
 * Calendar-date rules from the country config `timing` block. Dates are `YYYY-MM-DD` strings.
 */
import type { Timing } from '@evisa/countries';
import type { IsoDate } from './types';

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDate(s: unknown): s is IsoDate {
  if (typeof s !== 'string') return false;
  const m = ISO.exec(s);
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function toUtc(date: IsoDate): number {
  if (!isIsoDate(date)) throw new RangeError('not an ISO date');
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toUtc(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (positive when `b` is later). */
export function daysBetween(a: IsoDate, b: IsoDate): number {
  return Math.round((toUtc(b) - toUtc(a)) / 86_400_000);
}

/** Completed years of age on a given date. */
export function ageOn(dateOfBirth: IsoDate, on: IsoDate): number {
  const [by, bm, bd] = dateOfBirth.split('-').map(Number) as [number, number, number];
  const [oy, om, od] = on.split('-').map(Number) as [number, number, number];
  let age = oy - by;
  if (om < bm || (om === bm && od < bd)) age -= 1;
  return age;
}

export const earliestApplyDate = (timing: Pick<Timing, 'earliestDaysBeforeArrival'>, arrival: IsoDate): IsoDate =>
  addDays(arrival, -timing.earliestDaysBeforeArrival);

/** The country's last safe day to apply for this arrival date. */
export const lastSafeApplyDate = (timing: Pick<Timing, 'latestDaysBeforeArrival'>, arrival: IsoDate): IsoDate =>
  addDays(arrival, -timing.latestDaysBeforeArrival);

export type ApplyWindowState = 'too_early' | 'open' | 'too_late';
export interface ApplyWindow {
  state: ApplyWindowState;
  earliestApplyDate: IsoDate;
  lastSafeApplyDate: IsoDate;
}

/** Can an application for `arrival` be filed on `today`? */
export function checkApplyWindow(
  timing: Pick<Timing, 'earliestDaysBeforeArrival' | 'latestDaysBeforeArrival'>,
  arrival: IsoDate,
  today: IsoDate,
): ApplyWindow {
  const earliest = earliestApplyDate(timing, arrival);
  const latest = lastSafeApplyDate(timing, arrival);
  const state: ApplyWindowState = today < earliest ? 'too_early' : today > latest ? 'too_late' : 'open';
  return { state, earliestApplyDate: earliest, lastSafeApplyDate: latest };
}

export interface PassportValidity {
  ok: boolean;
  /** The passport must not expire before this date. */
  requiredUntil: IsoDate;
  reason?: 'expires_too_soon' | 'exit_date_missing';
}

/**
 * Passport validity rule: the passport must stay valid `passportValidDays` days counted from arrival or exit.
 * When the rule counts from exit and no exit date is known, the result is not ok with `exit_date_missing`.
 */
export function checkPassportValidity(
  timing: Pick<Timing, 'passportValidDays' | 'passportValidFrom'>,
  input: { passportExpiry: IsoDate; arrivalDate: IsoDate; exitDate?: IsoDate | null },
): PassportValidity {
  const base = timing.passportValidFrom === 'exit' ? input.exitDate : input.arrivalDate;
  if (!base) {
    return { ok: false, requiredUntil: addDays(input.arrivalDate, timing.passportValidDays), reason: 'exit_date_missing' };
  }
  const requiredUntil = addDays(base, timing.passportValidDays);
  return input.passportExpiry >= requiredUntil
    ? { ok: true, requiredUntil }
    : { ok: false, requiredUntil, reason: 'expires_too_soon' };
}
