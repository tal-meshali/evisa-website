import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';
import { buttonClassName, type ButtonStyleProps } from './Button';
import { FieldMessage } from './Form';
import { Icon, type IconName } from './Icon';

export type UploadTileState =
  | 'empty'
  | 'checking'
  | 'uploading'
  | 'processing'
  | 'done'
  | 'error'
  | 'failed'
  | 'requested';

export interface UploadTileProps {
  /**
   * empty: nothing chosen yet. checking: the browser is checking the file. uploading: bytes are being sent.
   * processing: the server is working on it. done: accepted. error: the file was refused (too dark, wrong type).
   * failed: the upload itself failed (network); the same file can be sent again. requested: the agent asked
   * for this document again.
   */
  state: UploadTileState;
  /** What goes here: "Face photo", "Passport page", or a file name. */
  title: ReactNode;
  /** Empty and requested: what a good file looks like. */
  hint?: ReactNode;
  /**
   * The line for the state: the pass message (done), what is wrong and how to fix it (error, failed,
   * requested), or what is happening (checking, uploading, processing).
   */
  message?: ReactNode;
  /** Uploading only: percent done, 0 to 100. Leave out for a bar that just shows activity. */
  progress?: number;
  /** Accessible name of the progress bar: "Uploading passport-page.jpg". Required with state "uploading". */
  progressLabel?: string;
  /** Placeholder icon in the thumbnail (done, error, failed). */
  thumb?: IconName;
  /** Buttons: FileButton, Button, LinkButton. */
  actions?: ReactNode;
  /** Smaller tile used inside dialogs (back office). */
  compact?: boolean;
  /** Set while a file is dragged over the tile (the app's drop handler toggles it). */
  dragOver?: boolean;
  className?: string;
}

const stateClass: Partial<Record<UploadTileState, string>> = {
  done: 'dv-upload--done',
  error: 'dv-upload--error',
  failed: 'dv-upload--error',
  requested: 'dv-upload--requested',
  checking: 'dv-upload--busy',
  uploading: 'dv-upload--busy',
  processing: 'dv-upload--busy',
};

/**
 * One required document. The file input lives inside a FileButton passed through `actions`.
 * The in-between states announce politely (role="status"); refusals and failures use role="alert".
 * Nothing here needs an inline style: progress is a native <progress> element.
 */
export function UploadTile({ state, title, hint, message, progress, progressLabel, thumb = 'document', actions, compact, dragOver, className }: UploadTileProps) {
  const cls = cx('dv-upload', stateClass[state], compact && 'dv-upload--compact', className);
  const common = { className: cls, 'data-state': state, 'data-dragover': dragOver ? 'true' : undefined };
  const actionRow = actions ? <div className="dv-upload__actions">{actions}</div> : null;

  if (state === 'empty' || state === 'requested') {
    return (
      <div {...common}>
        <p className="dv-upload__title">{title}</p>
        {state === 'requested' && message ? (
          <p className="dv-msg dv-msg--action">
            <Icon name="alert" />
            <span>{message}</span>
          </p>
        ) : null}
        {hint ? <p className="dv-upload__hint">{hint}</p> : null}
        {actionRow}
      </div>
    );
  }

  if (state === 'checking' || state === 'processing' || state === 'uploading') {
    const percent = progress === undefined ? undefined : Math.min(100, Math.max(0, Math.round(progress)));
    return (
      <div {...common} aria-busy="true">
        <p className="dv-upload__title">{title}</p>
        {state === 'uploading' ? <progress className="dv-progress" max={100} value={percent} aria-label={progressLabel} /> : null}
        <p className="dv-upload__status" role="status">
          {state === 'uploading' ? null : <span className="dv-spinner" aria-hidden="true" />}
          <span>{message}</span>
        </p>
        {actionRow}
      </div>
    );
  }

  return (
    <div {...common}>
      <div className="dv-upload__row">
        <span className="dv-upload__thumb">
          <Icon name={thumb} />
        </span>
        <div className="dv-upload__body">
          <p className="dv-upload__title">{title}</p>
          {message ? (
            <FieldMessage tone={state === 'done' ? 'ok' : 'error'} live={state !== 'done'} size={compact ? 'xs' : 'md'}>
              {message}
            </FieldMessage>
          ) : null}
          {actionRow}
        </div>
      </div>
    </div>
  );
}

export interface FileButtonProps extends ButtonStyleProps, Omit<Attrs<InputHTMLAttributes<HTMLInputElement>>, 'type' | 'size' | 'className'> {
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
      <input className="dv-visually-hidden" type="file" {...noStyle(input)} />
    </label>
  );
}
