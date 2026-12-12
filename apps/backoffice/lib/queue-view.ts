/**
 * Builds the queue's view model on the server: plain, already formatted data, so the same table can be
 * rendered by the page and by the search action's answer (a passport-number search never touches the URL).
 * Nothing passport-grade is in this model: names, statuses, dates and order numbers only.
 */
import 'server-only';
import { offered, offeredCountries } from './countries';
import { deadlineView, type AppStatus, type DeadlineView } from './deadline';
import { formatIsoDate, listName } from './format';
import { groupByOrder, hasAnyFilter, onlyNeedsPerson, queueQueryString, STATUSES, type QueueFilters } from './mapping';
import { queueEverything, queuePage, QUEUE_ORDERS_PER_PAGE, staffList, type QueueRow, type StaffActor } from './services';
import { t, tn } from '../messages/en';

export interface QueueRowView {
  applicationId: string;
  href: string;
  name: string;
  lead: boolean;
  status: AppStatus;
  failedChecks: string | null;
  /** What waits for a person on this request, in words; null when the automation has it. */
  task: { kind: 'captcha' | 'payment' | 'attention'; label: string } | null;
}
export interface QueueGroupView {
  orderId: string;
  orderNo: string;
  rows: QueueRowView[];
  country: string;
  unit: string | null;
  arrival: string;
  deadline: DeadlineView;
  agentName: string | null;
  shownOf: string | null;
  /** Filed on the government's urgent track (badge; open urgent orders sort first). */
  urgentTrack: boolean;
  /** The government's stated processing time for the filed product (shown next to the badge); null = none stated. */
  governmentProcessing: QueueRow['governmentProcessing'];
}
export interface QueueView {
  groups: QueueGroupView[];
  counts: Record<AppStatus, number>;
  countAll: number;
  /** Requests waiting for a person (other filters applied): the three kinds of staff task. */
  tasks: { captcha: number; payment: number; attention: number; total: number };
  /** True when the list shows only requests waiting for a person. */
  tasksOnly: boolean;
  tiles: { overdue: number; dueToday: number; unassigned: number; perAgent: Array<{ staffId: string; name: string; open: number }> };
  anyPaid: boolean;
  footer: string | null;
  prevHref: string | null;
  nextHref: string | null;
  filtered: boolean;
  /** Set when the term matched by passport number: the notice text. The number itself is nowhere in this model. */
  passportNotice: string | null;
  /** The term was tried as a passport number and found nothing. */
  passportMiss: boolean;
  /** How rows matched (for the caller's decision about the address bar). */
  matchedBy: Array<string | null>;
  capped: boolean;
}

const OPEN = new Set<AppStatus>(['paid', 'needs_fixes', 'filing']);

export async function buildQueueView(actor: StaffActor, f: QueueFilters, term: string | undefined, now: Date): Promise<QueueView> {
  const [page, everything] = await Promise.all([queuePage(actor, f, term), queueEverything(actor)]);

  // Per order, from the unfiltered list: every status, filings done, latest filing and decision.
  const byOrder = new Map<string, QueueRow[]>();
  for (const r of everything.rows) byOrder.set(r.orderId, [...(byOrder.get(r.orderId) ?? []), r]);

  const perAgent = new Map<string, { name: string; orders: Set<string> }>();
  for (const r of everything.rows) {
    if (!r.assignedTo || !OPEN.has(r.status)) continue;
    const e = perAgent.get(r.assignedTo) ?? { name: r.assignedToName ?? '', orders: new Set<string>() };
    e.orders.add(r.orderId);
    perAgent.set(r.assignedTo, e);
  }

  const groups: QueueGroupView[] = groupByOrder(page.rows).map((g) => {
    const first = g.rows[0]!;
    const all = byOrder.get(g.orderId) ?? g.rows;
    const config = offered(first.countryCode);
    const unit = config?.portal.filingUnit ?? null;
    const filingIds = [...new Set(all.map((r) => r.filingId).filter(Boolean))];
    const filedIds = new Set(all.filter((r) => r.filedAt).map((r) => r.filingId));
    const filedAts = all.map((r) => r.filedAt).filter((d): d is Date => !!d).sort((a, b) => b.getTime() - a.getTime());
    const decided = all.map((r) => r.decidedOn).filter((d): d is string => !!d).sort().reverse();
    return {
      orderId: g.orderId,
      orderNo: g.orderNo,
      rows: g.rows.map((r) => ({
        applicationId: r.applicationId,
        href: `/orders/${r.orderNo}/${r.applicationId}`,
        name: listName(r.surname, r.givenNames) || t('queue.noName'),
        lead: r.isLead && r.travelers > 1,
        status: r.status,
        failedChecks: r.failedChecks > 0 && r.status === 'paid' ? tn('queue.checksFailed', r.failedChecks) : null,
        task: r.task ? { kind: r.task, label: r.task === 'attention' && r.attention.length ? r.attention.map((k) => t(`attention.kind.${k}`)).join(', ') : t(`queue.task.${r.task}`) } : null,
      })),
      country: config?.content.name.en ?? first.countryCode,
      unit: first.travelers > 1 && unit ? t(`queue.unit.${unit}`) : null,
      arrival: formatIsoDate(first.arrivalDate),
      deadline: deadlineView({
        statuses: all.map((r) => r.status), fileByAt: first.fileByAt, lastSafeFilingDate: first.lastSafeFilingDate,
        filedAt: filedAts[0] ?? null, decidedOn: decided[0] ?? null,
        filings: unit === 'person' ? { done: filedIds.size, total: filingIds.length } : undefined,
      }, now),
      agentName: first.assignedToName,
      urgentTrack: first.urgentTrack,
      governmentProcessing: first.governmentProcessing,
      shownOf: g.rows.length < first.travelers ? t('queue.shownOf', { shown: g.rows.length, total: first.travelers }) : null,
    };
  });

  const matchedBy = page.rows.map((r) => r.matchedBy);
  const passportHits = page.result.rows.filter((r) => r.matchedBy === 'passport').length;
  const base = { ...f, q: f.q };
  return {
    groups,
    counts: page.result.counts,
    tasks: page.result.tasks,
    tasksOnly: onlyNeedsPerson(f, term),
    countAll: STATUSES.reduce((sum, s) => sum + (page.result.counts[s] ?? 0), 0),
    tiles: {
      ...everything.tiles,
      perAgent: [...perAgent].map(([staffId, e]) => ({ staffId, name: e.name, open: e.orders.size })).sort((a, b) => a.name.localeCompare(b.name)),
    },
    anyPaid: everything.total > 0,
    footer: groups.length ? t('queue.footer', { from: page.from, to: page.to, total: page.totalOrders }) : null,
    prevHref: f.page > 1 ? `/applications${queueQueryString({ ...base, page: f.page - 1 })}` : null,
    nextHref: page.hasNext && groups.length === QUEUE_ORDERS_PER_PAGE ? `/applications${queueQueryString({ ...base, page: f.page + 1 })}` : null,
    filtered: hasAnyFilter(f) || !!term,
    passportNotice: passportHits > 0 ? tn('queue.passportMatch', passportHits) : null,
    passportMiss: page.result.passportSearched && page.result.rows.length === 0,
    matchedBy,
    capped: page.capped,
  };
}

export interface QueueChrome {
  countries: Array<{ code: string; name: string }>;
  staff: Array<{ id: string; name: string }>;
}

export async function queueChrome(actor: StaffActor): Promise<QueueChrome> {
  const staff = await staffList(actor);
  return {
    countries: offeredCountries().map((c) => ({ code: c.code, name: c.content.name.en })),
    staff: staff.map((s) => ({ id: s.staffId, name: s.displayName })),
  };
}
