/**
 * What every part of the detail page needs, built once per request by the page. Server only.
 * Holds decrypted answers (inside `detail`): render them, never log them.
 */
import 'server-only';
import type { OfferedCountry } from '@evisa/countries';
import type { ViewerLabels } from '@/components/detail/DocumentOpen';
import { deadlineView, type AppStatus, type DeadlineView } from './deadline';
import { displayName, israelDate } from './format';
import { detailHref, type Tab } from './paths';
import type { ApplicationDetail } from './services';
import type { StaffSession } from './session';
import { t, type MessageKey } from '../messages/en';

export interface DetailCtx {
  s: StaffSession;
  d: ApplicationDetail;
  config: OfferedCountry;
  orderNo: string;
  applicationId: string;
  tab: Tab;
  name: string;
  leadName: string;
  isAdmin: boolean;
  now: Date;
  href: (tab: Tab, extra?: Record<string, string | undefined>) => string;
  /** Same page and tab with a dialog open. */
  dialogHref: (dialog: string, extra?: Record<string, string | undefined>) => string;
  /** Same page and tab, no dialog. */
  closeHref: string;
  deadline: DeadlineView;
  /** Display name of a staff id (from `listStaff`). */
  staffName: (id: string | null | undefined) => string;
}

export function travelerName(t2: { surname: string | null; givenNames: string | null; position: number }): string {
  return displayName(t2.surname, t2.givenNames) || t('detail.noName', { n: t2.position + 1 });
}

export function buildDetailCtx(s: StaffSession, d: ApplicationDetail, config: OfferedCountry, orderNo: string, tab: Tab, now: Date, staff: ReadonlyMap<string, string>): DetailCtx {
  const me = d.order.travelers.find((x) => x.applicationId === d.applicationId);
  const lead = d.order.travelers.find((x) => x.isLead) ?? me;
  const href = (to: Tab, extra: Record<string, string | undefined> = {}) => detailHref(orderNo, d.applicationId, to, extra);
  const filedAts = d.order.filings.map((f) => f.submittedAt).filter((x): x is Date => !!x).sort((a, b) => b.getTime() - a.getTime());
  return {
    s, d, config, orderNo, applicationId: d.applicationId, tab, now,
    name: me ? travelerName(me) : t('detail.noName', { n: d.position + 1 }),
    leadName: lead ? travelerName(lead) : '',
    isAdmin: s.staff.role === 'admin',
    href,
    staffName: (id) => (id === 'auto-ready' ? t('activity.autoReady') : id === 'mailbox-watcher' ? t('activity.watcher') : id === 'browser-filing' ? t('activity.filer') : (id ? staff.get(id) : undefined) ?? t('activity.someone')),
    dialogHref: (dialog, extra = {}) => href(tab, { dialog, ...extra }),
    closeHref: href(tab),
    deadline: deadlineView({
      statuses: d.order.travelers.map((x) => x.status as AppStatus),
      fileByAt: d.order.fileByAt,
      lastSafeFilingDate: d.order.lastSafeFilingAt ? israelDate(d.order.lastSafeFilingAt) : null,
      filedAt: filedAts[0] ?? null,
      decidedOn: d.decision?.decisionDate ?? null,
      filings: d.order.filingUnit === 'person' ? { done: d.order.filings.filter((f) => f.submittedAt).length, total: d.order.filings.length } : undefined,
    }, now),
  };
}

const KIND_KEYS: Record<string, MessageKey> = {
  passportPage: 'docs.kind.passportPage', photo: 'docs.kind.photo', supportingPdf: 'docs.kind.supportingPdf',
  decision: 'docs.kind.decision', govFeeReceipt: 'docs.kind.govFeeReceipt',
};
export const kindLabel = (kind: string, config?: OfferedCountry): string =>
  config?.documents.find((x) => x.kind === kind)?.label.en ?? t(KIND_KEYS[kind] ?? 'docs.kind.other');

export function viewerLabels(kind: string, name: string): ViewerLabels {
  return {
    open: t('docs.open'), openName: t('docs.open.name', { kind }), title: t('viewer.title', { kind, name }), loading: t('viewer.loading'),
    footer: t('viewer.footer'), expired: t('viewer.expired'), openAgain: t('viewer.openAgain'), error: t('viewer.error'), close: t('common.close'),
    zoomIn: t('viewer.zoomIn'), zoomOut: t('viewer.zoomOut'), fit: t('viewer.fit'), rotate: t('viewer.rotate'), image: t('viewer.image'), pdf: t('viewer.pdf'),
  };
}

/** Hidden inputs every detail action needs to find its way back. */
export const placeFields = (c: Pick<DetailCtx, 'orderNo' | 'applicationId'>): Record<string, string> => ({ orderNo: c.orderNo, applicationId: c.applicationId });
