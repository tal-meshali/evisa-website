import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Button, Chip, Notice, Select } from '@evisa/ui';
import { AttentionPanel } from '@/components/AttentionPanel';
import { FilingBrowsersWaiting } from '@/components/queue/FilingBrowsersWaiting';
import { QueueBoard } from '@/components/queue/QueueBoard';
import { Refresher } from '@/components/Refresher';
import { offeredCountries } from '@/lib/countries';
import { parseQueueFilters, queueQueryString, STATUSES, type QueueFilters } from '@/lib/mapping';
import { buildQueueView, queueChrome, type QueueView } from '@/lib/queue-view';
import { classifySearch } from '@/lib/search';
import { orderlessAttention, type AttentionView } from '@/lib/services';
import { requireStaff } from '@/lib/session';
import { t } from '@/messages/en';
import { assignToMeAction, searchAction } from './actions';

export const metadata: Metadata = { title: t('queue.title') };
export const dynamic = 'force-dynamic';

const href = (f: Partial<QueueFilters>) => `/applications${queueQueryString({ ...f, page: 1 })}`;

function Tile({ label, value, tone, to, current }: { label: string; value: number | string; tone?: 'danger' | 'warning'; to: string; current: boolean }) {
  return (
    <Link href={to} className="dv-card dv-stat bo-tile" aria-current={current ? 'true' : undefined}>
      <span className="dv-stat__label">{label}</span>
      <span className={value === 0 ? 'dv-stat__value bo-tile__zero' : 'dv-stat__value'} data-tone={value === 0 ? undefined : tone}>{value}</span>
    </Link>
  );
}

export default async function QueuePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { actor } = await requireStaff('/applications');
  const raw = await searchParams;
  const codes = offeredCountries().map((c) => c.code);
  const f = parseQueueFilters(raw, codes);

  // A `?q=` that is not safe to show (typed by hand, or an old link) never gets here: `proxy.ts` answers 303
  // without it before rendering (review S6). This second check only makes sure such a term is never searched.
  let term: string | undefined;
  if (f.q) {
    const c = classifySearch(f.q);
    if (c.kind === 'empty' || !c.urlSafe) redirect(href({ ...f, q: undefined }));
    term = c.term;
  }

  let view: QueueView | null = null;
  let chrome: Awaited<ReturnType<typeof queueChrome>> = { countries: [], staff: [] };
  const orderless: AttentionView[] = await orderlessAttention(actor).catch(() => []);
  try {
    [view, chrome] = await Promise.all([buildQueueView(actor, f, term, new Date()), queueChrome(actor)]);
  } catch {
    view = null;
  }

  const header = <h1 className="dv-app__title">{t('queue.title')}</h1>;
  const agentValue = f.agent ?? '';
  const sortHref = `/applications${queueQueryString({ ...f, sort: 'fileBy', dir: f.sort === 'fileBy' && f.dir === 'asc' ? 'desc' : 'asc', page: 1 })}`;
  const hidden: Record<string, string> = {};
  for (const k of ['status', 'view', 'country', 'agent', 'arrival', 'due', 'sort', 'dir'] as const) if (f[k] && !(k === 'sort' && f.sort === 'fileBy') && !(k === 'dir' && f.dir === 'asc')) hidden[k] = String(f[k]);

  const tiles = view?.tiles;
  const dash = '–';

  const chromeRows = (
    <>
      <FilingBrowsersWaiting />
      <AttentionPanel flags={orderless} />
      <nav className="bo-tiles" aria-label={t('queue.tiles.label')}>
        <Tile label={t('queue.task.captcha')} value={view ? view.tasks.captcha : dash} tone="warning" to="/applications" current={false} />
        <Tile label={t('queue.task.payment')} value={view ? view.tasks.payment : dash} tone="warning" to="/applications" current={false} />
        <Tile label={t('queue.task.attention')} value={view ? view.tasks.attention : dash} tone="danger" to="/applications" current={false} />
        <Tile label={t('queue.tile.overdue')} value={tiles ? tiles.overdue : dash} tone="danger" to={href({ due: 'overdue' })} current={f.due === 'overdue'} />
        <Tile label={t('queue.tile.today')} value={tiles ? tiles.dueToday : dash} tone="warning" to={href({ due: 'today' })} current={f.due === 'today'} />
        <Tile label={t('queue.tile.unassigned')} value={tiles ? tiles.unassigned : dash} to={href({ agent: 'unassigned' })} current={f.agent === 'unassigned'} />
        {tiles?.perAgent.map((a) => (
          <Tile key={a.staffId} label={a.name} value={t('queue.tile.open', { n: a.open })} to={href({ agent: a.staffId })} current={f.agent === a.staffId || (f.agent === 'me' && a.staffId === actor.id)} />
        ))}
      </nav>
      <div className="bo-toolbar">
        <div className="bo-toolbar__group" role="group" aria-label={t('queue.filter.status')}>
          <Chip href={href({ ...f, status: undefined, view: undefined })} current={!f.status && !f.view} count={view ? view.tasks.total : dash} linkAs={Link} data-view="tasks">{t('queue.filter.tasks')}</Chip>
          <Chip href={href({ ...f, status: undefined, view: 'all' })} current={!f.status && f.view === 'all'} count={view ? view.countAll : dash} linkAs={Link} data-view="all">{t('queue.filter.all')}</Chip>
          {STATUSES.map((s) => (
            <Chip key={s} href={href({ ...f, status: s })} current={f.status === s} count={view ? view.counts[s] ?? 0 : dash} linkAs={Link} data-status={s}>{t(`status.${s}`)}</Chip>
          ))}
        </div>
        <form method="get" action="/applications" className="bo-toolbar__filters">
          {f.status ? <input type="hidden" name="status" value={f.status} /> : f.view ? <input type="hidden" name="view" value={f.view} /> : null}
          {f.due ? <input type="hidden" name="due" value={f.due} /> : null}
          {f.q ? <input type="hidden" name="q" value={f.q} /> : null}
          {f.sort !== 'fileBy' ? <input type="hidden" name="sort" value={f.sort} /> : null}
          {f.dir !== 'asc' ? <input type="hidden" name="dir" value={f.dir} /> : null}
          <Select name="country" aria-label={t('queue.filter.country')} defaultValue={f.country ?? ''} size="sm">
            <option value="">{t('queue.filter.countryAll')}</option>
            {chrome.countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </Select>
          <Select name="agent" aria-label={t('queue.filter.agent')} defaultValue={agentValue} size="sm">
            <option value="">{t('queue.filter.agentAll')}</option>
            <option value="me">{t('queue.filter.agentMe')}</option>
            {chrome.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            <option value="unassigned">{t('queue.filter.agentNone')}</option>
          </Select>
          <Select name="arrival" aria-label={t('queue.filter.arrival')} defaultValue={f.arrival ?? ''} size="sm">
            <option value="">{t('queue.filter.any')}</option>
            <option value="7d">{t('queue.filter.7d')}</option>
            <option value="30d">{t('queue.filter.30d')}</option>
          </Select>
          <Button type="submit" variant="secondary" size="sm">{t('queue.filter.apply')}</Button>
          {view?.filtered ? <Link className="dv-btn dv-btn--ghost dv-btn--sm" href="/applications" data-testid="clear-filters">{t('queue.filter.clear')}</Link> : null}
        </form>
      </div>
    </>
  );

  if (!view) {
    return (
      <>
        <div className="dv-app__header dv-app__header--between">{header}</div>
        {chromeRows}
        <Notice tone="danger" icon="alert" role="alert" action={<Link className="dv-btn dv-btn--secondary dv-btn--sm" href={href(f)}>{t('common.tryAgain')}</Link>}>
          {t('queue.error')}
        </Notice>
      </>
    );
  }

  return (
    <>
      <QueueBoard
        key={JSON.stringify(raw)}
        view={view}
        filters={hidden}
        q={f.q ?? ''}
        clearHref="/applications"
        searchAllHref={f.q && f.status ? href({ ...f, status: undefined, view: 'all' }) : null}
        sortHref={sortHref}
        sort={f.sort === 'fileBy' ? (f.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
        searchAction={searchAction}
        assignAction={assignToMeAction}
        header={header}
      >
        {chromeRows}
      </QueueBoard>
      <Refresher />
    </>
  );
}
