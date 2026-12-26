'use client';

import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, DialogBody, DialogFooter, DialogHeader, ModalDialog } from '@evisa/ui';

/**
 * The link inside the checkbox label, and the list of statements it opens. The dialog goes into `document.body`:
 * the link sits in the payment form, and the dialog's own close control is a form.
 */
export function TermsLink({ boxId, labels, children }: { boxId: string; labels: { open: string; title: string; accept: string; close: string }; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const titleId = `${boxId}-title`;
  const accept = () => {
    const box = document.getElementById(boxId);
    if (box instanceof HTMLInputElement) box.checked = true;
    setOpen(false);
  };
  return (
    <>
      <button type="button" className="site-link-button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {labels.open}
      </button>
      {open
        ? createPortal(
            <ModalDialog titleId={titleId} onClose={() => setOpen(false)} data-testid="terms-dialog">
              <DialogHeader titleId={titleId} title={labels.title} closeLabel={labels.close} />
              <DialogBody>{children}</DialogBody>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  {labels.close}
                </Button>
                <Button onClick={accept}>{labels.accept}</Button>
              </DialogFooter>
            </ModalDialog>,
            document.body,
          )
        : null}
    </>
  );
}
