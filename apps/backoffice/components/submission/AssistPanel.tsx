'use client';

/**
 * The assist panel (DESIGN.md 7.4): the official form as the agent meets it on the portal, every value
 * already in the portal's format. Copying a value puts it on the clipboard, marks the row and moves focus
 * to the next row's Copy button. Nothing here types into the portal or contacts it.
 *
 * "Copied" marks live in component memory only (row ids, never values) and reset on reload.
 */
import { useRef, useState } from 'react';
import { Notice } from '@evisa/ui';
import { t } from '@/messages/en';
import { DocumentOpen, PortalDownload, type ViewerLabels } from '../detail/DocumentOpen';
import type { FormAction } from '../forms';
import { announce } from '../LiveRegion';

export interface AssistRowView {
  id: string;
  officialName: string;
  hint: string | null;
  value: string;
  state: 'value' | 'blank' | 'missing' | 'problem';
  again: boolean;
  optionText: string | null;
}
export interface AssistPageView { id: string; name: string; sections: Array<{ key: string; heading: string | null; rows: AssistRowView[] }> }
export interface AssistFileView {
  key: string; title: string; facts: string; problem: string | null; missing: boolean;
  documentId: string | null; kind: string; n: number; downloadName: string; viewer: ViewerLabels;
}
export interface AssistPanelProps {
  title: string;
  verified: { ok: boolean; text: string };
  portalUrl: string;
  popoutHref: string | null;
  reportHref: string;
  reports: string[];
  pages: AssistPageView[];
  files: AssistFileView[];
  mailbox: { address: string; note: string | null } | null;
  warnings: string[];
  /** Set when the order is on the government's urgent track: what to choose on the portal. */
  urgentTrack: string | null;
  orderNo: string;
  openAction: FormAction;
}

export function AssistPanel(p: AssistPanelProps) {
  const [copied, setCopied] = useState<ReadonlySet<string>>(new Set());
  const [manual, setManual] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const rows = p.pages.flatMap((pg) => pg.sections.flatMap((s) => s.rows));
  const copyable = rows.filter((r) => r.state === 'value');

  const focusRow = (id: string | undefined) => {
    if (!id) return;
    (rootRef.current?.querySelector(`[data-copy="${id}"]`) as HTMLElement | null)?.focus();
  };

  const copy = async (row: AssistRowView) => {
    const i = copyable.findIndex((r) => r.id === row.id);
    const next = copyable[i + 1];
    try {
      await navigator.clipboard.writeText(row.value);
      setManual(null);
      setCopied((prev) => new Set(prev).add(row.id));
      announce(next ? t('assist.copied.live', { field: row.officialName, next: next.officialName }) : t('assist.copied.last', { field: row.officialName }));
      focusRow(next?.id);
    } catch {
      // The browser refused the clipboard: select the value so Ctrl+C works.
      setManual(row.id);
      const el = rootRef.current?.querySelector(`[data-value="${row.id}"]`);
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      announce(t('assist.copy.manual'));
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const id = target.dataset.copy;
    if (!id || e.altKey || e.ctrlKey || e.metaKey) return;
    // Arrow keys move between Copy buttons. Single-letter shortcuts are not built (ASSUMPTIONS.md, review S10).
    const i = copyable.findIndex((r) => r.id === id);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusRow(copyable[i + 1]?.id); }
    if (e.key === 'ArrowUp') { e.preventDefault(); focusRow(copyable[i - 1]?.id); }
  };

  return (
    <div className="bo-assist" ref={rootRef} onKeyDown={onKey} data-testid="assist-panel">
      <section className="bo-card" aria-labelledby="assist-title">
        <h2 className="bo-h2" id="assist-title">{p.title}</h2>
        <p className="bo-p bo-muted">{t('assist.intro')}</p>
        {p.verified.ok ? <p className="bo-p bo-small">{p.verified.text}</p> : <Notice tone="warning">{p.verified.text}</Notice>}
        <div className="bo-row">
          <a className="dv-btn dv-btn--secondary dv-btn--sm" href={p.portalUrl} target="_blank" rel="noopener noreferrer">{t('sub.portal')}</a>
          {p.popoutHref ? (
            <a className="dv-btn dv-btn--ghost dv-btn--sm" href={p.popoutHref} target={`assist-${p.orderNo}`} data-testid="open-popout"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                if (window.open(p.popoutHref!, `assist-${p.orderNo}`, `popup,width=520,height=${window.screen.availHeight}`)) e.preventDefault();
              }}>{t('sub.popout')}</a>
          ) : null}
          <a className="dv-btn dv-btn--ghost dv-btn--sm" href={p.reportHref}>{t('report.button')}</a>
        </div>
        {p.reports.length ? (
          <Notice tone="warning" title={t('assist.reports.title')}>{p.reports.join(' · ')}</Notice>
        ) : null}
        {p.mailbox ? (
          <div className="bo-stack bo-stack--sm">
            <p className="bo-p bo-small">{t('assist.mailbox')}</p>
            <p className="bo-p"><span className="dv-data" translate="no">{p.mailbox.address}</span></p>
            {p.mailbox.note ? <p className="bo-p bo-small bo-muted">{p.mailbox.note}</p> : null}
          </div>
        ) : null}
        {p.urgentTrack ? <Notice icon="clock" data-testid="assist-urgent-track">{p.urgentTrack}</Notice> : null}
        {p.warnings.length ? <Notice tone="warning" title={t('assist.warnings')}>{p.warnings.join(' ')}</Notice> : null}
        <nav aria-label={t('assist.page.label')}>
          <ul className="bo-assist__pages">
            {p.pages.map((pg) => {
              const all = pg.sections.flatMap((s) => s.rows).filter((r) => r.state === 'value');
              const done = all.filter((r) => copied.has(r.id)).length;
              return (
                <li key={pg.id}>
                  <a className="dv-chip" href={`#${pg.id}`}>{t('assist.pageProgress', { page: pg.name, copied: done, total: all.length })}</a>
                </li>
              );
            })}
          </ul>
        </nav>
      </section>

      {p.pages.length === 0 ? <Notice>{t('assist.empty')}</Notice> : null}
      {p.pages.map((pg) => (
        <section key={pg.id} id={pg.id} className="bo-card bo-assist__page" aria-labelledby={`${pg.id}-h`}>
          <h3 className="bo-h3" id={`${pg.id}-h`}>{pg.name}</h3>
          {pg.sections.map((s) => (
            <div key={s.key} className="bo-stack bo-stack--sm">
              {s.heading ? <h4 className="bo-h4">{s.heading}</h4> : null}
              <ul className="bo-assist__list">
                {s.rows.map((r) => (
                  <li key={r.id} className="bo-assist__row" data-state={r.state} data-copied={copied.has(r.id) ? 'true' : undefined} data-testid="assist-row">
                    <span className="bo-assist__name">
                      {r.officialName}
                      {r.hint ? <span className="bo-assist__hint">{r.hint}</span> : null}
                      {r.again ? <span className="bo-assist__hint">{t('assist.again')}</span> : null}
                    </span>
                    <span className="bo-assist__value">
                      {r.state === 'value' ? (
                        <>
                          <span className="dv-data" data-value={r.id} translate="no">{r.value}</span>
                          {r.optionText ? <span className="bo-assist__hint">{t('assist.option', { option: r.optionText })}</span> : null}
                        </>
                      ) : r.state === 'blank' ? (
                        <span className="bo-muted">{t('assist.blank')}</span>
                      ) : (
                        <span className="dv-msg dv-msg--error">{t('assist.missing')}{r.state === 'problem' ? ` · ${t('assist.problem')}` : ''}</span>
                      )}
                    </span>
                    <span className="bo-assist__action">
                      {r.state === 'value' ? (
                        <>
                          <button type="button" className="dv-btn dv-btn--secondary dv-btn--sm" data-copy={r.id} aria-label={t('assist.copy.name', { field: r.officialName })} onClick={() => void copy(r)}>
                            {copied.has(r.id) ? t('assist.copied') : t('assist.copy')}
                          </button>
                          {manual === r.id ? <span className="bo-small" role="status">{t('assist.copy.manual')}</span> : null}
                        </>
                      ) : r.state !== 'blank' ? (
                        <a className="dv-btn dv-btn--ghost dv-btn--sm" href={p.reportHref}>{t('report.button')}</a>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      <section className="bo-card" aria-labelledby="assist-files">
        <h3 className="bo-h3" id="assist-files">{t('assist.files.title')}</h3>
        {p.files.length === 0 ? <p className="bo-p bo-muted">{t('assist.files.none')}</p> : (
          <ul className="bo-list bo-list--plain">
            {p.files.map((f) => (
              <li key={f.key} className="bo-stack bo-stack--sm" data-testid="assist-file">
                <span className="bo-h4">{f.title}</span>
                {f.missing ? <span className="dv-msg dv-msg--error">{t('assist.files.missing')}</span> : <span className="bo-small bo-muted">{f.facts}</span>}
                {f.problem ? <span className="dv-msg dv-msg--error">{f.problem}</span> : null}
                {f.documentId && !f.missing && !f.problem ? (
                  <div className="bo-row">
                    <PortalDownload documentId={f.documentId} orderNo={p.orderNo} kind={f.kind} n={f.n} action={p.openAction} label={t('assist.files.download')} name={t('assist.download.name', { name: f.downloadName })} failed={t('assist.download.failed')} />
                    <DocumentOpen documentId={f.documentId} action={p.openAction} labels={{ ...f.viewer, open: t('assist.files.preview'), openName: t('assist.files.preview.name', { name: f.title }) }} variant="ghost" testId="assist-preview" />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <p className="bo-p bo-small bo-muted">{t('assist.files.hint')}</p>
      </section>
    </div>
  );
}
