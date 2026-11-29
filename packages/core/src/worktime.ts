/**
 * Working-time maths in a named time zone, with no date library (Intl only), so it runs anywhere.
 * The clock runs only on `days` (0 = Sunday) between `startHour` and `cutoffHour` local time.
 */
export interface WorkWeek {
  timeZone: string;
  days: readonly number[];
  startHour: number;
  cutoffHour: number;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  /** 0 = Sunday. */
  weekday: number;
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(timeZone: string): Intl.DateTimeFormat {
  let f = fmtCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    fmtCache.set(timeZone, f);
  }
  return f;
}

export function zonedParts(at: Date, timeZone: string): ZonedParts {
  const p: Record<string, number> = {};
  for (const part of fmt(timeZone).formatToParts(at)) {
    if (part.type !== 'literal') p[part.type] = Number(part.value);
  }
  const year = p.year!, month = p.month!, day = p.day!;
  return {
    year,
    month,
    day,
    hour: p.hour! % 24,
    minute: p.minute!,
    second: p.second!,
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

function offsetMs(at: Date, timeZone: string): number {
  const p = zonedParts(at, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** The instant at which the wall clock in `timeZone` shows the given local time. */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  let t = guess - offsetMs(new Date(guess), timeZone);
  const again = guess - offsetMs(new Date(t), timeZone);
  if (again !== t) t = again;
  return new Date(t);
}

/** Calendar date (`YYYY-MM-DD`) shown in `timeZone` at the instant `at`. */
export function zonedDate(at: Date, timeZone: string): string {
  const p = zonedParts(at, timeZone);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

interface Ymd { y: number; m: number; d: number }
const nextDay = ({ y, m, d }: Ymd, by = 1): Ymd => {
  const n = new Date(Date.UTC(y, m - 1, d + by));
  return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() };
};
const weekdayOf = ({ y, m, d }: Ymd): number => new Date(Date.UTC(y, m - 1, d)).getUTCDay();

export function isWorkingDay(date: string, week: WorkWeek): boolean {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return week.days.includes(weekdayOf({ y, m, d }));
}

function windowOf(day: Ymd, week: WorkWeek): { start: number; end: number } | null {
  if (!week.days.includes(weekdayOf(day))) return null;
  return {
    start: zonedTimeToUtc(day.y, day.m, day.d, week.startHour, 0, week.timeZone).getTime(),
    end: zonedTimeToUtc(day.y, day.m, day.d, week.cutoffHour, 0, week.timeZone).getTime(),
  };
}

/**
 * The instant at which `ms` of working time has elapsed after `from`.
 * A start outside working hours (after the cutoff, or on a weekend) begins at the next opening.
 * With `ms = 0` the result is `from` itself when inside working hours, otherwise the next opening.
 */
export function addWorkingMs(from: Date, ms: number, week: WorkWeek): Date {
  if (!(ms >= 0)) throw new RangeError('ms must be zero or positive');
  let left = ms;
  const p = zonedParts(from, week.timeZone);
  let day: Ymd = { y: p.year, m: p.month, d: p.day };
  const fromMs = from.getTime();
  for (let i = 0; i < 366 * 20; i++) {
    const w = windowOf(day, week);
    if (w) {
      const start = Math.max(w.start, fromMs);
      if (start < w.end) {
        const available = w.end - start;
        if (left <= available) return new Date(start + left);
        left -= available;
      }
    }
    day = nextDay(day);
  }
  throw new RangeError('working time out of range');
}

/** Working time between two instants (0 when `to` is not after `from`). */
export function workingMsBetween(from: Date, to: Date, week: WorkWeek): number {
  const a = from.getTime(), b = to.getTime();
  if (b <= a) return 0;
  let total = 0;
  const p = zonedParts(from, week.timeZone);
  let day: Ymd = { y: p.year, m: p.month, d: p.day };
  for (let i = 0; i < 366 * 20; i++) {
    const w = windowOf(day, week);
    if (w) {
      if (w.start >= b) break;
      const s = Math.max(w.start, a), e = Math.min(w.end, b);
      if (e > s) total += e - s;
    } else if (zonedTimeToUtc(day.y, day.m, day.d, 0, 0, week.timeZone).getTime() >= b) break;
    day = nextDay(day);
  }
  return total;
}

/** The cutoff instant on `date`, moved back to the previous working day when `date` is not one. */
export function cutoffOnOrBefore(date: string, week: WorkWeek): Date {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  let day: Ymd = { y, m, d };
  for (let i = 0; i < 8; i++) {
    if (week.days.includes(weekdayOf(day)))
      return zonedTimeToUtc(day.y, day.m, day.d, week.cutoffHour, 0, week.timeZone);
    day = nextDay(day, -1);
  }
  throw new RangeError('work week has no working days');
}
