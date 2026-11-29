/** Paths of the detail pages, built from validated parts only (never from a URL the browser sent). */
export const ORDER_NO = /^DV-\d{3,12}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const TABS = ['details', 'documents', 'submission', 'activity'] as const;
export type Tab = (typeof TABS)[number];
export const isTab = (s: string | undefined): s is Tab => (TABS as readonly string[]).includes(s ?? '');

export function detailHref(orderNo: string, applicationId: string, tab: Tab = 'details', extra: Record<string, string | undefined> = {}): string {
  if (!ORDER_NO.test(orderNo) || !UUID.test(applicationId)) return '/applications';
  const p = new URLSearchParams();
  if (tab !== 'details') p.set('tab', tab);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  const q = p.toString();
  return `/orders/${orderNo}/${applicationId}${q ? `?${q}` : ''}`;
}
