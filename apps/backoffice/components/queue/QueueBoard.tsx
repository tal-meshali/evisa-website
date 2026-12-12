'use client';

/**
 * The queue's search box and result list. A client component for one reason: a passport-number search
 * answers by POST and its rows are shown without the term ever reaching the address bar (DESIGN.md D3).
 * The term lives in the input only; it is cleared after a passport match and is never stored.
 */
import Link from 'next/link';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Button, Notice, SearchInput, TableMuted } from '@evisa/ui';
import type { QueueGroupView, QueueView } from '@/lib/queue-view';
import { t } from '@/messages/en';
import type { FormAction, FormState } from '../forms';
import { announce } from '../LiveRegion';
import { QueueTable } from './QueueTable';

export interface QueueBoardProps {
  view: QueueView;
  /** Current filters as hidden inputs (name → value), so a search keeps them. */
  filters: Record<string, string>;
  /** `?q=` when the term is safe to show. */
  q: string;
  clearHref: string;
  searchAllHref: string | null;
  sortHref: string;
  sort: 'ascending' | 'descending' | 'none';
  searchAction: (prev: { view?: QueueView; at?: number }, data: FormData) => Promise<{ view?: QueueView; at?: number }>;
  assignAction: FormAction;
  header: React.ReactNode;
  children: React.ReactNode;
}

function SearchButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" variant="secondary" size="sm" busy={pending} disabled={pending}>{t('queue.search.submit')}</Button>;
}

function AssignToMe({ group, action }: { group: QueueGroupView; action: FormAction }) {
  const [state, run] = useActionState<FormState, FormData>(action, {});
  useEffect(() => { if (state.ok) announce(state.ok); }, [state]);
  return (
    <form action={run}>
      <input type="hidden" name="orderId" value={group.orderId} />
      <input type="hidden" name="orderNo" value={group.orderNo} />
      <TableMuted>{t('queue.unassigned')}</TableMuted>{' '}
      <AssignButton orderNo={group.orderNo} />
      {state.error ? <p className="dv-msg dv-msg--error" role="alert">{state.error}</p> : null}
    </form>
  );
}
function AssignButton({ orderNo }: { orderNo: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="ghost" size="sm" busy={pending} disabled={pending} aria-label={t('queue.assign.name', { orderNo })}>
      {t('queue.assign')}
    </Button>
  );
}

export function QueueBoard(props: QueueBoardProps) {
  const [result, search] = useActionState(props.searchAction, {});
  const view = result.view ?? props.view;
  const fromPost = !!result.view;


  const empty = !view.anyPaid
    ? t('queue.empty.none')
    : view.tasksOnly && !fromPost && !view.passportMiss && Object.keys(props.filters).length === 0
      ? <>{t('queue.empty.tasks')}{' '}<Link href="/applications?view=all">{t('queue.empty.showAll')}</Link></>
    : view.passportMiss || (fromPost && view.groups.length === 0)
      ? <>{t('queue.empty.passport')}{' '}<Link href={props.clearHref}>{t('queue.filter.clear')}</Link></>
      : (
        <>
          {t('queue.empty.filtered')}{' '}
          <Link href={props.clearHref}>{t('queue.filter.clear')}</Link>
          {props.searchAllHref ? <>{' · '}<Link href={props.searchAllHref}>{t('queue.empty.searchAll')}</Link></> : null}
        </>
      );

  return (
    <>
      <div className="dv-app__header dv-app__header--between">
        {props.header}
        <form action={search} className="bo-search" role="search">
          {Object.entries(props.filters).map(([k, v]) => <input key={k} type="hidden" name={`f_${k}`} value={v} />)}
          {/* After a search that stayed out of the address bar the field is remounted empty: the term is kept nowhere. */}
          <SearchInput key={result.at ?? 0} name="term" aria-label={t('queue.search.label')} placeholder={t('queue.search.placeholder')} defaultValue={fromPost ? '' : props.q} autoComplete="off" spellCheck={false} size="sm" data-search-input />
          <SearchButton />
        </form>
      </div>
      {props.children}
      {view.passportNotice ? <Notice role="status" data-testid="passport-notice">{view.passportNotice}</Notice> : null}
      <QueueTable groups={view.groups} empty={empty} sortHref={props.sortHref} sort={props.sort} renderAssign={(g) => <AssignToMe group={g} action={props.assignAction} />} />
      <div className="bo-pager">
        <p className="bo-table-note">{view.footer ?? ''}</p>
        <div className="bo-row">
          {view.prevHref && !fromPost ? <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={view.prevHref}>{t('queue.prev')}</Link> : <span className="dv-btn dv-btn--secondary dv-btn--sm" aria-disabled="true">{t('queue.prev')}</span>}
          {view.nextHref && !fromPost ? <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={view.nextHref}>{t('queue.next')}</Link> : <span className="dv-btn dv-btn--secondary dv-btn--sm" aria-disabled="true">{t('queue.next')}</span>}
        </div>
      </div>
    </>
  );
}
