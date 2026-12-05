/**
 * Pure mapping between the design's vocabulary (DESIGN.md) and the real service layer of @evisa/db.
 * No I/O and no imports of server code, so it is unit-tested directly. `lib/services.ts` uses it.
 */
import type { AssistSheet, FilingData } from '@evisa/filler';
import type { OfferedCountry } from '@evisa/countries';
import { extensionOf } from './format';
import type { AppStatus } from './deadline';

/** The statuses a paid request can be in (a draft is not in the queue). */
export const STATUSES: readonly AppStatus[] = ['paid', 'needs_fixes', 'filing', 'submitted', 'in_process', 'approved', 'rejected'];

// ---------------------------------------------------------------- queue filters (DESIGN 4.2)

export interface QueueFilters {
  status?: AppStatus;
  /** `all` lists every paid request. Left out, the queue lists only what waits for a person. */
  view?: 'all';
  country?: string;
  agent?: string;
  arrival?: '7d' | '30d';
  due?: 'overdue' | 'today';
  q?: string;
  sort: 'fileBy' | 'arrival';
  dir: 'asc' | 'desc';
  page: number;
}

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string | undefined | null): s is string => !!s && UUID.test(s);

/** Address-bar parameters → filters. Unknown values are ignored, never errors. */
export function parseQueueFilters(raw: Raw, offeredCodes: readonly string[]): QueueFilters {
  const status = one(raw.status);
  const country = one(raw.country)?.toUpperCase();
  const agent = one(raw.agent);
  const arrival = one(raw.arrival);
  const due = one(raw.due);
  const page = Number.parseInt(one(raw.page) ?? '1', 10);
  return {
    status: STATUSES.includes(status as AppStatus) ? (status as AppStatus) : undefined,
    view: one(raw.view) === 'all' ? 'all' : undefined,
    country: country && offeredCodes.includes(country) ? country : undefined,
    agent: agent === 'me' || agent === 'unassigned' || isUuid(agent) ? agent : undefined,
    arrival: arrival === '7d' || arrival === '30d' ? arrival : undefined,
    due: due === 'overdue' || due === 'today' ? due : undefined,
    q: one(raw.q)?.trim() || undefined,
    sort: one(raw.sort) === 'arrival' ? 'arrival' : 'fileBy',
    dir: one(raw.dir) === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1,
  };
}

/** Filters → query string, defaults left out. `q` is included only when the caller says it is safe. */
export function queueQueryString(f: Partial<QueueFilters>, opts: { includeQ?: boolean } = {}): string {
  const p = new URLSearchParams();
  if (f.status) p.set('status', f.status);
  else if (f.view) p.set('view', f.view);
  if (f.country) p.set('country', f.country);
  if (f.agent) p.set('agent', f.agent);
  if (f.arrival) p.set('arrival', f.arrival);
  if (f.due) p.set('due', f.due);
  if (f.q && opts.includeQ !== false) p.set('q', f.q);
  if (f.sort && f.sort !== 'fileBy') p.set('sort', f.sort);
  if (f.dir && f.dir !== 'asc') p.set('dir', f.dir);
  if (f.page && f.page > 1) p.set('page', String(f.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}

export const hasAnyFilter = (f: QueueFilters): boolean => !!(f.status || f.view || f.country || f.agent || f.arrival || f.due || f.q);

/** The default view: only requests waiting for a person. A status, a search term or `view=all` widens it. */
export const onlyNeedsPerson = (f: Pick<QueueFilters, 'status' | 'view' | 'q'>, term?: string): boolean => !f.status && !f.view && !f.q && !term;

// ---------------------------------------------------------------- queue rows → order groups (DESIGN 4.3, D8)

export interface QueueRowLike {
  applicationId: string; orderId: string; orderNo: string; isLead: boolean; surname: string | null; position: number;
}

/** Rows of one order become one group, in first-seen order; inside a group: lead first, then by surname. */
export function groupByOrder<T extends QueueRowLike>(rows: readonly T[]): Array<{ orderId: string; orderNo: string; rows: T[] }> {
  const groups = new Map<string, { orderId: string; orderNo: string; rows: T[] }>();
  for (const r of rows) {
    const g = groups.get(r.orderId) ?? { orderId: r.orderId, orderNo: r.orderNo, rows: [] };
    g.rows.push(r);
    groups.set(r.orderId, g);
  }
  for (const g of groups.values())
    g.rows.sort((a, b) => Number(b.isLead) - Number(a.isLead) || (a.surname ?? '').localeCompare(b.surname ?? '') || a.position - b.position);
  return [...groups.values()];
}

// ---------------------------------------------------------------- refunds and form reports

/** The design's six refund reasons (9.2) → `REFUND_REASON_CODES` of the service. "Other" is stored as goodwill with a required note. */
export const REFUND_REASONS = {
  refused: 'gov_refusal',
  ourError: 'our_error',
  cancelled: 'cancel_before_filing',
  duplicate: 'duplicate',
  feeChanged: 'gov_fee_change',
  other: 'goodwill',
} as const;
export type RefundReasonKey = keyof typeof REFUND_REASONS;
export const isRefundReason = (s: string): s is RefundReasonKey => s in REFUND_REASONS;
export const refundReasonKeyOf = (code: string): RefundReasonKey =>
  (Object.entries(REFUND_REASONS).find(([, v]) => v === code)?.[0] as RefundReasonKey | undefined) ?? 'other';

/** The design's change kinds (7.9) → `FORM_CHANGE_KINDS` of the service. */
export const REPORT_KINDS = {
  new: 'new_field',
  gone: 'field_gone',
  renamed: 'field_renamed',
  format: 'options_or_format',
  step: 'new_step',
  other: 'other',
} as const;
export type ReportKindKey = keyof typeof REPORT_KINDS;
export const isReportKind = (s: string): s is ReportKindKey => s in REPORT_KINDS;
export const reportKindKeyOf = (code: string): ReportKindKey =>
  (Object.entries(REPORT_KINDS).find(([, v]) => v === code)?.[0] as ReportKindKey | undefined) ?? 'other';

/** The design's "fee line" radio → the service's line kind. */
export const FEE_LINES = { gov: 'government_fee', service: 'service_fee' } as const;

// ---------------------------------------------------------------- filing → assist sheet input

export interface FilingTravelerLike {
  applicationId: string;
  answers: Record<string, string | number | boolean | null>;
  documents: ReadonlyArray<{ documentId: string; kind: string; source: string; mime: string; superseded: boolean; deleted: boolean }>;
}

/**
 * Builds the `FilingData` that `buildAssistSheet` takes from a filing of the service layer.
 * Roles follow the filler's rule: family = applicant then beneficiaries, group = members, person = applicant.
 * File names are neutral: `{orderNo}-{kind}-{n}.{ext}` (no traveler name, no passport number).
 * The mailbox is the agency's (never the traveler's email).
 */
export function toFilingData(input: {
  unit: 'family' | 'group' | 'person';
  orderNo: string;
  tripAnswers: Record<string, string | number | boolean | null>;
  travelers: readonly FilingTravelerLike[];
  config: Pick<OfferedCountry, 'documents'>;
  agencyMailbox: string;
  /** This filing's place when the order was split into several filings (one per person, or group overflow). */
  split?: { position: number; count: number };
}): FilingData {
  const sent = input.config.documents.filter((d) => d.sentToGovernment).map((d) => d.kind);
  const documents: Array<FilingData['documents'][number]> = [];
  input.travelers.forEach((tr, index) => {
    for (const kind of sent) {
      // The prepared (derived) version when there is one, otherwise the traveler's upload.
      const live = tr.documents.filter((d) => d.kind === kind && !d.superseded && !d.deleted);
      const doc = live.find((d) => d.source === 'derived') ?? live.find((d) => d.source === 'traveler');
      if (doc) documents.push({ travelerRef: tr.applicationId, kind, fileName: neutralFileName(input.orderNo, kind, index + 1, doc.mime), documentId: doc.documentId });
    }
  });
  return {
    trip: input.tripAnswers,
    travelers: input.travelers.map((tr, index) => ({
      ref: tr.applicationId,
      role: input.unit === 'group' ? 'member' : input.unit === 'family' && index > 0 ? 'beneficiary' : 'applicant',
      answers: tr.answers,
    })),
    documents,
    agencyMailbox: input.agencyMailbox || null,
    ...(input.split && input.split.count > 1 ? { split: input.split } : {}),
  };
}

export function neutralFileName(orderNo: string, kind: string, n: number, mime: string): string {
  return `${orderNo}-${kind.replace(/[^A-Za-z]/g, '')}-${n}.${extensionOf(mime)}`;
}
export const NEUTRAL_FILE_NAME = /^DV-\d{5,}-[A-Za-z]{1,30}-\d{1,3}\.[a-z0-9]{2,5}$/;

/** Flattened sheet rows in portal order, for the copy-and-advance flow. Field keys only identify rows; values stay in the page. */
export interface AssistRow {
  id: string;
  pageIndex: number;
  officialName: string;
  value: string;
  state: 'value' | 'blank' | 'missing' | 'problem';
  transform: string;
  again: boolean;
  /** For selects: the option to pick on the portal, when it differs from the value. */
  optionText: string | null;
}

export function assistRows(sheet: AssistSheet): AssistRow[] {
  const rows: AssistRow[] = [];
  sheet.pages.forEach((page, pageIndex) => {
    page.sections.forEach((section, sectionIndex) => {
      section.entries.forEach((e, entryIndex) => {
        const state: AssistRow['state'] = e.problem ? 'problem' : e.empty ? (e.required ? 'missing' : 'blank') : 'value';
        rows.push({
          id: `p${pageIndex}s${sectionIndex}e${entryIndex}`, pageIndex, officialName: e.officialName,
          value: state === 'value' ? e.value : '', state, transform: e.transform, again: !!e.again,
          optionText: e.optionText && e.optionText !== e.value ? e.optionText : null,
        });
      });
    });
  });
  return rows;
}

/** The id of the next row that has a value to copy (skipping "Leave blank" and "Missing"), or null at the end. */
export function nextCopyRow(rows: readonly AssistRow[], currentId: string): AssistRow | null {
  const i = rows.findIndex((r) => r.id === currentId);
  for (let j = i + 1; j < rows.length; j++) if (rows[j]!.state === 'value') return rows[j]!;
  return null;
}
