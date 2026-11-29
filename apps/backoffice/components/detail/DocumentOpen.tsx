'use client';

/**
 * "Open" for one document (DESIGN.md 5.6). No document byte reaches the browser before the press. The
 * press asks the server for a 60-second link (the service logs who and when); the link is used at once as
 * the source of the viewer and is kept in component state only: never in the address bar or in storage.
 * Closing the viewer removes the image or frame from the page.
 * The viewer is rendered into `document.body` through a portal: the open button often sits inside another
 * form (the decision confirm step), and the dialog's own close controls are forms (review N1).
 */
import { useActionState, useEffect, useState, startTransition } from 'react';
import { createPortal } from 'react-dom';
import { Button, DialogBody, DialogFooter, DialogHeader, ModalDialog, Notice } from '@evisa/ui';
import type { FormAction, FormState } from '../forms';

export interface ViewerLabels {
  open: string; openName: string; title: string; loading: string; footer: string; expired: string; openAgain: string; error: string; close: string;
  zoomIn: string; zoomOut: string; fit: string; rotate: string; image: string; pdf: string;
}

export function DocumentOpen({ documentId, action, labels, variant = 'secondary', onOpened, testId }: {
  documentId: string; action: FormAction; labels: ViewerLabels; variant?: 'primary' | 'secondary' | 'ghost'; onOpened?: () => void; testId?: string;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState(0);
  const url = typeof state.data?.url === 'string' ? state.data.url : null;
  const mime = typeof state.data?.mime === 'string' ? state.data.mime : '';

  const ask = () => {
    const data = new FormData();
    data.set('documentId', documentId);
    setBroken(false); setZoom(1); setTurn(0); setOpen(true);
    startTransition(() => run(data));
  };
  useEffect(() => { if (url && open) onOpened?.(); }, [url, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const titleId = `viewer-${documentId}`;
  return (
    <>
      <Button type="button" size="sm" variant={variant} onClick={ask}
        // The accessible name must start with the visible words (WCAG 2.5.3); otherwise the visible text is the name.
        aria-label={labels.openName.toLowerCase().startsWith(labels.open.toLowerCase()) ? labels.openName : undefined} data-testid={testId ?? 'doc-open'}>{labels.open}</Button>
      {open ? createPortal(
        <ModalDialog titleId={titleId} wide className="bo-viewer" onClose={((e?: { stopPropagation?: () => void }) => { e?.stopPropagation?.(); setOpen(false); }) as () => void} data-testid="viewer">
          <DialogHeader titleId={titleId} title={labels.title} closeLabel={labels.close} />
          <DialogBody>
            {pending || (!url && !state.error) ? <p role="status">{labels.loading}</p> : null}
            {state.error && !pending ? <Notice tone="danger" icon="alert" role="alert">{state.error}</Notice> : null}
            {broken ? (
              <Notice tone="warning" role="alert" action={<Button size="sm" variant="secondary" onClick={ask}>{labels.openAgain}</Button>}>{labels.expired}</Notice>
            ) : url && !pending ? (
              mime.startsWith('image/') ? (
                <>
                  <div className="bo-row">
                    <Button size="sm" variant="ghost" onClick={() => setZoom((z) => Math.min(4, z + 1))}>{labels.zoomIn}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setZoom((z) => Math.max(1, z - 1))}>{labels.zoomOut}</Button>
                    <Button size="sm" variant="ghost" onClick={() => setTurn((x) => (x + 90) % 360)}>{labels.rotate}</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setZoom(1); setTurn(0); }}>{labels.fit}</Button>
                  </div>
                  <div className="bo-viewer__stage" tabIndex={0} data-zoom={zoom} data-rot={turn}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={labels.image} onError={() => setBroken(true)} data-testid="viewer-image" />
                  </div>
                </>
              ) : (
                <iframe className="bo-viewer__frame" src={url} title={labels.pdf} data-testid="viewer-frame" />
              )
            ) : null}
            <p className="bo-small">{labels.footer}</p>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>{labels.close}</Button>
          </DialogFooter>
        </ModalDialog>,
        document.body,
      ) : null}
    </>
  );
}

/** A file for the portal: asks for a logged 60-second link and lets the browser save it under the neutral name. */
export function PortalDownload({ documentId, orderNo, kind, n, action, label, name, failed }: {
  documentId: string; orderNo: string; kind: string; n: number; action: FormAction; label: string; name: string; failed: string;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  useEffect(() => {
    const url = typeof state.data?.url === 'string' ? state.data.url : null;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url; a.download = ''; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }, [state]);
  return (
    <form action={run} className="bo-row">
      <input type="hidden" name="documentId" value={documentId} />
      <input type="hidden" name="purpose" value="portal" />
      <input type="hidden" name="orderNo" value={orderNo} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="n" value={n} />
      <Button type="submit" size="sm" variant="secondary" busy={pending} disabled={pending} aria-label={name} data-testid="portal-download">{label}</Button>
      {state.error ? <span className="dv-msg dv-msg--error" role="alert">{state.error || failed}</span> : null}
    </form>
  );
}
