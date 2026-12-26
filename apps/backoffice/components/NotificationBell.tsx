'use client';

/**
 * The notification button at the top right of every page and its pop-up: the open "needs attention" flags this
 * person has not read. Reading takes an item off this person's list only; it does not resolve the flag.
 *
 * Refreshes with a plain GET every 60 seconds while visible, on window focus and on opening (see
 * `app/api/notifications/route.ts` for why it is not a server action or `router.refresh()`).
 */
import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { Button, Icon, Notice } from '@evisa/ui';
import type { NotificationFeed, NotificationView } from '@/lib/notifications';
import { t, tn } from '@/messages/en';
import { announce } from './LiveRegion';

const EVERY_MS = 60_000;
const BADGE_MAX = 99;

export function NotificationBell({ initial, markRead }: { initial: NotificationFeed | null; markRead: (ids: string[]) => Promise<{ ok: boolean }> }) {
  const [feed, setFeed] = useState(initial);
  // Everything marked read here stays hidden whatever an older answer still lists, so a slow refresh cannot put an
  // item back. A mark that fails is taken out again.
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  /** Where focus goes once the list has changed: an item id, or the pop-up itself. */
  const focusNext = useRef<string | 'panel' | null>(null);
  const focusInside = useRef(false);

  // ---- freshness: only the newest answer counts ----
  const asked = useRef(0);
  const shown = useRef(0);
  const apply = useCallback((n: number, next: NotificationFeed) => {
    if (n < shown.current) return;
    shown.current = n;
    setFeed(next);
    setLoadFailed(false);
  }, []);
  const load = useCallback(async () => {
    const n = ++asked.current;
    try {
      const r = await fetch('/api/notifications', { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(20_000) });
      if (!r.ok) throw new Error('not loaded');
      apply(n, (await r.json()) as NotificationFeed);
    } catch {
      // The page goes on with what it has; the next refresh tries again.
      setLoadFailed(true);
    }
  }, [apply]);

  // The layout rendered again (a form on the page was sent, or the queue refreshed itself).
  useEffect(() => { if (initial) apply(++asked.current, initial); }, [initial, apply]);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') void load(); };
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(refresh, EVERY_MS);
    return () => { window.removeEventListener('focus', refresh); window.clearInterval(timer); };
  }, [load]);

  const items = feed?.items.filter((x) => !read.has(x.id)) ?? [];
  // An answer counts every item it lists, so only the read ones among them come off its total.
  const total = feed ? feed.total - (feed.items.length - items.length) : 0;
  const totalNow = useRef(total);
  totalNow.current = total;

  // ---- open and close ----
  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    focusInside.current = false;
    if (returnFocus) button.current?.focus();
  }, []);
  const toggle = () => {
    if (open) return close(true);
    setError(false);
    focusNext.current = 'panel';
    setOpen(true);
    void load();
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // A modal dialog on top (the idle warning) takes Escape first.
      if (e.key === 'Escape' && !document.querySelector('dialog:modal')) close(true);
    };
    const onPointer = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [open, close]);
  // Tabbing out closes it too, so it never covers the control that has focus. No related target: the window lost focus.
  const onBlur = (e: FocusEvent) => { if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) close(false); };

  useLayoutEffect(() => {
    if (!open) return;
    const to = focusNext.current;
    focusNext.current = null;
    // The focused item can also go away by itself (someone resolved it): keep the keyboard in the pop-up.
    if (!to && !(focusInside.current && document.activeElement === document.body)) return;
    const item = to && to !== 'panel' ? panel.current?.querySelector<HTMLElement>(`[data-notification="${to}"] button`) : null;
    (item ?? panel.current)?.focus();
  });

  // ---- read ----
  const mark = async (ids: string[]) => {
    setError(false);
    setRead((was) => new Set([...was, ...ids]));
    const ok = await markRead(ids).then((r) => !!r?.ok, () => false);
    if (!ok) {
      setRead((was) => new Set([...was].filter((id) => !ids.includes(id))));
      setError(true);
      return;
    }
    announce(tn('notifications.done', ids.length, { left: totalNow.current }));
    // More are waiting than fit in the list: fetch the next ones.
    if (feed && feed.total > feed.items.length) void load();
  };
  const markOne = (x: NotificationView) => {
    const i = items.indexOf(x);
    focusNext.current = (items[i + 1] ?? items[i - 1])?.id ?? 'panel';
    void mark([x.id]);
  };
  const markAll = () => {
    focusNext.current = 'panel';
    void mark(items.map((x) => x.id));
  };
  const follow = (e: MouseEvent, x: NotificationView) => {
    void mark([x.id]);
    // Opened in another tab: this page, and the pop-up, stay.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) focusNext.current = 'panel';
    else close(true);
  };

  const name = !feed ? t('notifications.button.unknown') : total ? t('notifications.button', { n: total }) : t('notifications.button.none');
  return (
    <div ref={root} className="bo-bell" onBlur={onBlur}>
      <button
        ref={button} type="button" className="dv-btn dv-btn--secondary dv-btn--sm bo-bell__button" data-testid="notifications-button"
        aria-label={name} aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? 'notifications' : undefined} onClick={toggle}
      >
        <Icon name="bell" />
        {total ? <span className="bo-bell__badge" aria-hidden="true" data-testid="notifications-badge">{total > BADGE_MAX ? t('notifications.badge.max') : total}</span> : null}
      </button>
      {open ? (
        <div
          ref={panel} id="notifications" role="dialog" aria-labelledby="notifications-title" tabIndex={-1} className="bo-bell__panel" data-testid="notifications"
          onFocus={() => { focusInside.current = true; }}
        >
          <div className="bo-bell__head">
            <h2 className="bo-h2" id="notifications-title">{t('notifications.title')}</h2>
            <div className="bo-bell__actions">
              {items.length ? <Button variant="ghost" size="sm" onClick={markAll} data-testid="notifications-read-all">{t('notifications.readAll')}</Button> : null}
              <Button variant="ghost" size="sm" ink className="bo-bell__close" aria-label={t('common.close')} onClick={() => close(true)}><Icon name="close" /></Button>
            </div>
          </div>
          {error ? <div className="bo-bell__note"><Notice tone="danger" icon="alert" role="alert" data-testid="notifications-error">{t('notifications.failed')}</Notice></div> : null}
          {items.length ? (
            <>
              {total > items.length ? <p className="bo-bell__note bo-small bo-muted" data-testid="notifications-more">{t('notifications.showing', { shown: items.length, total })}</p> : null}
              <ul className="bo-bell__list">
                {items.map((x) => (
                  <li key={x.id} className="bo-bell__item" data-notification={x.id}>
                    <h3 className="bo-h3">{x.title}</h3>
                    <p className="bo-p">{x.text}</p>
                    {x.detail ? <p className="bo-p bo-bell__detail">{x.detail}</p> : null}
                    <div className="bo-row bo-row--between">
                      <span className="bo-small bo-muted">
                        {t('attention.raised', { instant: x.raised })}
                        {x.order ? <>{' · '}<Link href={x.order.href} prefetch={false} onClick={(e) => follow(e, x)} onAuxClick={(e) => { if (e.button === 1) follow(e, x); }}>{t('notifications.request', { orderNo: x.order.orderNo })}</Link></> : null}
                      </span>
                      <Button variant="secondary" size="sm" aria-label={t('notifications.read.name', { title: x.title, instant: x.raised })} onClick={() => markOne(x)}>{t('notifications.read')}</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="bo-bell__empty" data-testid="notifications-empty">
              {feed && !total ? t('notifications.empty') : t(loadFailed ? 'notifications.loadFailed' : 'common.loading')}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
