import type { DialogHTMLAttributes, ElementType, FormHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs, type LinkExtraProps } from '../props';
import { buttonClassName, type LinkComponent } from './Button';
import { Icon } from './Icon';

export interface DialogHeaderProps {
  /** id of the title; the dialog's aria-labelledby points at it. */
  titleId: string;
  title: ReactNode;
  /** Accessible name of the close control. */
  closeLabel?: string;
  /** Close by navigating (the dialog is a route). Without it, the close button is a <form method="dialog">. */
  closeHref?: string;
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
}

export function DialogHeader({ titleId, title, closeLabel = 'Close', closeHref, linkAs, linkProps }: DialogHeaderProps) {
  const cls = buttonClassName({ variant: 'ghost', size: 'sm', ink: true });
  const Link: ElementType = linkAs ?? 'a';
  return (
    <div className="dv-dialog__header">
      <h2 className="dv-dialog__title" id={titleId}>
        {title}
      </h2>
      {closeHref !== undefined ? (
        <Link className={cls} href={closeHref} aria-label={closeLabel} {...noStyle(linkProps)}>
          <Icon name="close" />
        </Link>
      ) : (
        <form method="dialog" className="dv-dialog__close">
          <button type="submit" className={cls} aria-label={closeLabel}>
            <Icon name="close" />
          </button>
        </form>
      )}
    </div>
  );
}

export interface DialogBodyProps extends Attrs<FormHTMLAttributes<HTMLElement>> {
  /** 'form' when the body is the form; give it an id and point the footer's submit button at it with form="id". */
  as?: 'div' | 'form';
}

export function DialogBody({ as = 'div', className, ...rest }: DialogBodyProps) {
  const Comp: ElementType = as;
  return <Comp className={cx('dv-dialog__body', className)} {...noStyle(rest)} />;
}

export function DialogFooter({ className, ...rest }: Attrs<HTMLAttributes<HTMLDivElement>>) {
  return <div className={cx('dv-dialog__footer', className)} {...noStyle(rest)} />;
}

export interface DialogProps extends Omit<Attrs<DialogHTMLAttributes<HTMLDialogElement>>, 'title'> {
  /** Required: the dialog is named by its title. */
  titleId: string;
  /** 880px instead of 560px (assist panel, document viewer). */
  wide?: boolean;
  children: ReactNode;
}

/**
 * A native <dialog class="dv-dialog">. Server-renderable. Rendered with `open` it is a non-modal dialog;
 * to get the modal behaviour (focus kept inside, Esc closes, backdrop) use ModalDialog from
 * './Dialog.client', which calls showModal().
 * `Dialog open` with a DialogHeader `closeHref` is also the fallback that works without JavaScript.
 */
export function Dialog({ titleId, wide, className, children, ...rest }: DialogProps) {
  return (
    <dialog className={cx('dv-dialog', wide && 'dv-dialog--wide', className)} aria-labelledby={titleId} {...noStyle(rest)}>
      {children}
    </dialog>
  );
}
