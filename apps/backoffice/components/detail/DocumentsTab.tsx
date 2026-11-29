import Link from 'next/link';
import { Icon, Notice } from '@evisa/ui';
import { openDocumentAction } from '@/app/(app)/orders/actions';
import { checkText } from '@/lib/detail-view';
import { kindLabel, viewerLabels, type DetailCtx } from '@/lib/detail-context';
import { formatBytes, formatInstant, formatMime } from '@/lib/format';
import type { DocumentView } from '@/lib/services';
import { t, type MessageKey } from '@/messages/en';
import { DocumentOpen } from './DocumentOpen';

/**
 * Documents of the current traveler, grouped by source (DESIGN.md 5.6). No thumbnails: no document byte
 * reaches the browser until **Open** asks for a logged 60-second link.
 */
export function DocumentsTab({ c }: { c: DetailCtx }) {
  const { d, config } = c;
  const docs = d.documents.filter((x) => !x.deleted);
  const editable = d.status === 'draft' || d.status === 'ready_to_submit';
  const resultFor = (id: string) => d.checks?.results.find((r) => r.documentId === id) ?? null;

  const row = (doc: DocumentView) => {
    const label = kindLabel(doc.kind, config);
    const r = resultFor(doc.documentId);
    const spec = config.documents.find((x) => x.kind === doc.kind);
    return (
      <li key={doc.documentId} className="bo-doc" data-testid={`doc-${doc.kind}`}>
        <span className="bo-doc__tile" aria-hidden="true"><Icon name="document" /></span>
        <div className="bo-stack bo-stack--sm bo-grow">
          <h3 className="bo-h3">{label}</h3>
          <p className="bo-p bo-small bo-muted">{t('docs.facts', { format: formatMime(doc.mime), size: formatBytes(doc.bytes) })} · {t('docs.uploaded', { instant: formatInstant(doc.uploadedAt) })}</p>
          {r ? <p className={`dv-msg ${r.result === 'fail' ? 'dv-msg--error' : r.result === 'pass' ? 'dv-msg--ok' : ''}`}>{checkText(r)}</p> : null}
          {doc.source === 'traveler' && spec && !spec.sentToGovernment ? <p className="bo-p bo-small bo-muted">{t('docs.notToGovernment')}</p> : null}
          <div className="bo-row">
            <DocumentOpen documentId={doc.documentId} action={openDocumentAction} labels={viewerLabels(label, c.name)} />
            {doc.source === 'traveler' && editable
              ? <Link className="dv-btn dv-btn--ghost dv-btn--sm" href={c.dialogHref('request-info', { item: `document:${doc.kind}` })}>{t('docs.requestNew')}</Link>
              : null}
          </div>
        </div>
      </li>
    );
  };

  const groups: Array<{ key: string; title: MessageKey; docs: DocumentView[] }> = [
    { key: 'traveler', title: 'docs.group.traveler', docs: docs.filter((x) => x.source === 'traveler') },
    { key: 'derived', title: 'docs.group.derived', docs: docs.filter((x) => x.source === 'derived') },
    { key: 'government', title: 'docs.group.government', docs: docs.filter((x) => x.source === 'government') },
  ];
  const missing = config.documents.filter((spec) => !docs.some((x) => x.source === 'traveler' && x.kind === spec.kind));

  return (
    <div className="bo-stack bo-stack--lg">
      <Notice icon="lock">{t('docs.notice')}</Notice>
      {groups.map((g) =>
        g.docs.length || (g.key === 'traveler' && missing.length) ? (
          <section key={g.key} className="bo-card" aria-labelledby={`docs-${g.key}`}>
            <h2 className="bo-h2" id={`docs-${g.key}`}>{t(g.title)}</h2>
            <ul className="bo-docs">
              {g.docs.map(row)}
              {g.key === 'traveler'
                ? missing.map((spec) => (
                    <li key={`missing-${spec.kind}`} className="bo-doc" data-state={spec.required ? 'missing' : undefined}>
                      <span className="bo-doc__tile" aria-hidden="true"><Icon name="document" /></span>
                      <div className="bo-stack bo-stack--sm bo-grow">
                        <h3 className="bo-h3">{spec.label.en}</h3>
                        <p className={spec.required ? 'dv-msg dv-msg--error' : 'bo-p bo-small bo-muted'}>{t(spec.required ? 'docs.missing' : 'docs.optional')}</p>
                        {editable && spec.required ? <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={c.dialogHref('request-info', { item: `document:${spec.kind}` })}>{t('docs.request')}</Link> : null}
                      </div>
                    </li>
                  ))
                : null}
            </ul>
          </section>
        ) : null,
      )}
      {docs.length === 0 && missing.length === 0 ? <p className="bo-p bo-muted">{t('docs.none')}</p> : null}
    </div>
  );
}
