'use client';

import { useEffect, useRef, type DialogHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';

export interface ModalDialogProps extends Omit<Attrs<DialogHTMLAttributes<HTMLDialogElement>>, 'title' | 'open' | 'onClose'> {
  titleId: string;
  /** 880px instead of 560px. */
  wide?: boolean;
  /** Default true: the dialog opens as soon as it is rendered (a dialog route). */
  open?: boolean;
  /** Called after the dialog closes (Esc, the close button, a form with method="dialog"). */
  onClose?: () => void;
  children: ReactNode;
}

/**
 * The same markup as Dialog, opened with showModal(): the browser keeps focus inside, closes on Esc,
 * dims the page through ::backdrop and returns focus to the opener.
 */
export function ModalDialog({ titleId, wide, open = true, onClose, className, children, ...rest }: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} className={cx('dv-dialog', wide && 'dv-dialog--wide', className)} aria-labelledby={titleId} onClose={onClose} {...noStyle(rest)}>
      {children}
    </dialog>
  );
}
