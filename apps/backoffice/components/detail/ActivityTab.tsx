import Link from 'next/link';
import { Chip, Notice, Timeline } from '@evisa/ui';
import { activityWords } from '@/lib/detail-view';
import { kindLabel, type DetailCtx } from '@/lib/detail-context';
import { formatInstant } from '@/lib/format';
import type { ActivityEntry } from '@/lib/services';
import { t } from '@/messages/en';

export const ACTIVITY_PAGE = 50;
export type LogFilter = 'all' | 'changes' | 'views';
export const logFilterOf = (v: string | undefined): LogFilter => (v === 'changes' || v === 'views' ? v : 'all');

/**
 * Activity log (DESIGN.md 5.7): activity and access entries of the order for this traveler, newest first.
 * Entry text is built from the event type and field names only; the logs hold no passport value.
 */
export function ActivityTab({ c, entries, filter, hasOlder, olderHref }: { c: DetailCtx; entries: ActivityEntry[] | null; filter: LogFilter; hasOlder: boolean; olderHref: string | null }) {
  const labelOf = (key: string): string =>
    c.config.fields.find((f) => f.key === key)?.label.en
    ?? c.config.portal.steps.find((s) => s.key === key)?.label.en
    ?? (key.startsWith('document.') ? kindLabel(key.slice(9), c.config) : c.config.documents.some((x) => x.kind === key) ? kindLabel(key, c.config) : key);
  const chip = (f: LogFilter, label: string) => (
    <Chip href={c.href('activity', f === 'all' ? {} : { log: f })} current={filter === f} linkAs={Link}>{label}</Chip>
  );
  return (
    <section className="bo-card bo-card--narrow" aria-labelledby="activity-title">
      <div className="bo-card__head">
        <h2 className="bo-h2" id="activity-title">{t('activity.title')}</h2>
        <span className="bo-small bo-muted">{t('activity.note')}</span>
      </div>
      <div className="bo-row" role="group" aria-label={t('activity.title')}>
        {chip('all', t('activity.filter.all'))}
        {chip('changes', t('activity.filter.changes'))}
        {chip('views', t('activity.filter.views'))}
      </div>
      {!entries ? (
        <Notice tone="danger" icon="alert" role="alert">{t('activity.empty')}</Notice>
      ) : entries.length === 0 ? (
        <p className="bo-p bo-muted" data-testid="activity-none">{t('activity.none')}</p>
      ) : (
        <Timeline
          dense
          items={entries.map((e) => {
            const w = activityWords({ ...e, actorName: e.actorName ?? (e.actorKind === 'staff' ? c.staffName(e.actorId) : null) }, labelOf);
            const by = t('activity.by', { name: e.actorName ?? (e.actorKind === 'system' ? t('activity.actor.system') : e.actorKind === 'traveler' ? t('activity.traveler') : c.staffName(e.actorId)), instant: formatInstant(e.at) });
            return { key: `${e.source}-${e.id}`, state: w.state, title: w.title, meta: w.detail ? `${by} · ${w.detail}` : by };
          })}
        />
      )}
      {hasOlder && olderHref ? <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={olderHref}>{t('activity.older')}</Link> : null}
    </section>
  );
}
