import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { buttonClassName, type ButtonStyleProps } from './Button';
import { FieldMessage } from './Form';
import { Icon, type IconName } from './Icon';

export type UploadTileState = 'empty' | 'done' | 'error';

export interface UploadTileProps {
  state: UploadTileState;
  /** What goes here: "Face photo", "Passport page", or a file name. */
  title: ReactNode;
  /** Empty state: what a good file looks like. */
  hint?: ReactNode;
  /** Done: the pass message. Error: what is wrong and how to fix it (announced with role="alert"). */
  message?: ReactNode;
  /** Placeholder icon in the thumbnail (done and error states). */
  thumb?: IconName;
  /** Buttons: FileButton, Button, LinkButton. */
  actions?: ReactNode;
  /** Smaller tile used inside dialogs (back office). */
  compact?: boolean;
  className?: string;
}

/** One required document. The file input lives inside a FileButton passed through `actions`. */
export function UploadTile({ state, title, hint, message, thumb = 'document', actions, compact, className }: UploadTileProps) {
  const cls = cx('dv-upload', state !== 'empty' && `dv-upload--${state}`, compact && 'dv-upload--compact', className);
  if (state === 'empty') {
    return (
      <div className={cls} data-state={state}>
        <p className="dv-upload__title">{title}</p>
        {hint ? <p className="dv-upload__hint">{hint}</p> : null}
        {actions ? <div className="dv-upload__actions">{actions}</div> : null}
      </div>
    );
  }
  return (
    <div className={cls} data-state={state}>
      <div className="dv-upload__row">
        <span className="dv-upload__thumb">
          <Icon name={thumb} />
        </span>
        <div className="dv-upload__body">
          <p className="dv-upload__title">{title}</p>
          {message ? (
            <FieldMessage tone={state === 'done' ? 'ok' : 'error'} live={state === 'error'} size={compact ? 'xs' : 'md'}>
              {message}
            </FieldMessage>
          ) : null}
          {actions ? <div className="dv-upload__actions">{actions}</div> : null}
        </div>
      </div>
    </div>
  );
}

export interface FileButtonProps extends ButtonStyleProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'className'> {
  icon?: IconName;
  children: ReactNode;
  className?: string;
}

/** A <label> styled as a button around a visually hidden file input: keyboard and screen-reader reachable. */
export function FileButton({ variant, size, block, tap, tight, ink, alignStart, icon, children, className, ...input }: FileButtonProps) {
  return (
    <label className={buttonClassName({ variant, size, block, tap, tight, ink, alignStart }, className)}>
      {icon ? <Icon name={icon} /> : null}
      <span>{children}</span>
      <input className="dv-visually-hidden" type="file" {...input} />
    </label>
  );
}
