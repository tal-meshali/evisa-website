/**
 * The filing-deadline cell (DESIGN.md 4.5). Formatting only: the service computes every date.
 * Pure: `now` is passed in.
 */
import { formatDate, formatIsoDate, formatTime, israelDate, isoDaysBetween, weekdayOfIsoDate } from './format';
import { t, tn } from '../messages/en';

export type AppStatus = 'draft' | 'paid' | 'needs_fixes' | 'filing' | 'submitted' | 'in_process' | 'approved' | 'rejected';

export interface DeadlineInput {
  /** Status of every application of the order (all of them, not only the rows a filter shows). */
  statuses: readonly AppStatus[];
  fileByAt: Date | null;
  /** The country's hard date, as a calendar date in Israel. */
  lastSafeFilingDate: string | null;
  /** Latest filing instant of the order, when any filing is submitted. */
  filedAt: Date | null;
  /** Latest decision date (calendar date). */
  decidedOn: string | null;
  /** Filings done and in total (more than one: per person, or a family or group the portal takes in parts). */
  filings?: { done: number; total: number };
}

export interface DeadlineView {
  rule: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  text: string;
  urgency: 'overdue' | 'today' | 'later';
  /** Second line (rule 3 only). */
  sub?: { text: string; urgency: 'overdue' | 'today' | 'later' };
}

const DECIDED = new Set<AppStatus>(['approved', 'rejected']);
const FILED = new Set<AppStatus>(['submitted', 'in_process', 'approved', 'rejected']);

export function deadlineView(input: DeadlineInput, now: Date): DeadlineView {
  const { statuses } = input;
  const today = israelDate(now);
  if (statuses.length > 0 && statuses.every((s) => DECIDED.has(s)))
    return { rule: 1, text: t('due.decided', { date: formatIsoDate(input.decidedOn, { year: false }) }), urgency: 'later' };
  if (statuses.length > 0 && statuses.every((s) => FILED.has(s)))
    return { rule: 2, text: t('due.filed', { date: input.filedAt ? formatDate(input.filedAt, { year: false }) : '' }), urgency: 'later' };
  if (statuses.includes('needs_fixes')) {
    const safe = input.lastSafeFilingDate;
    let sub: DeadlineView['sub'];
    if (safe) {
      const days = isoDaysBetween(today, safe);
      const date = formatIsoDate(safe, { year: false });
      sub = days < 0
        ? { text: t('due.lastSafePassed', { date }), urgency: 'overdue' }
        : { text: t('due.lastSafe', { date }), urgency: days <= 1 ? 'today' : 'later' };
    }
    return { rule: 3, text: t('due.waiting'), urgency: 'later', sub };
  }
  const part = input.filings && input.filings.total > 1 && input.filings.done > 0 ? `${t('due.partFiled', input.filings)} · ` : '';
  if (!input.fileByAt) return { rule: 7, text: part.replace(/ · $/, ''), urgency: 'later' };
  const at = input.fileByAt;
  if (now.getTime() > at.getTime()) {
    const lateMs = now.getTime() - at.getTime();
    const hours = Math.floor(lateMs / 3_600_000);
    const text = hours < 24 ? t('due.overdueHours', { n: Math.max(hours, 1) }) : tn('due.overdueDays', Math.floor(hours / 24));
    return { rule: 4, text: part + text, urgency: 'overdue' };
  }
  const day = israelDate(at);
  const time = formatTime(at);
  const ahead = isoDaysBetween(today, day);
  if (ahead === 0) return { rule: 5, text: part + t('due.today', { time }), urgency: 'today' };
  if (ahead === 1) return { rule: 6, text: part + t('due.tomorrow', { time }), urgency: 'later' };
  return { rule: 7, text: part + t('due.later', { weekday: weekdayOfIsoDate(day), date: formatIsoDate(day, { year: false }), time }), urgency: 'later' };
}
