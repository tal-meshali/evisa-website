'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';

interface CopyFieldBase {
  /** The exact text to paste. It is copied as given, never reformatted here. */
  value: string;
  /** Mono, left-to-right display for passport-style values (default true). */
  data?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  /** Shown in the button and announced when the browser refuses the copy. */
  failedLabel?: string;
  className?: string;
}

export type CopyFieldProps = CopyFieldBase &
  (
    | {
        /** Name of the field on the official form. */
        label: string;
        /** Field name read after the button's text. Defaults to `label`. */
        buttonLabel?: string;
      }
    | {
        label: Exclude<ReactNode, string>;
        /** Required when `label` is not plain text, so every button has its own name. */
        buttonLabel: string;
      }
  );

type CopyState = 'idle' | 'copied' | 'error';

/**
 * Assist panel row: a value and a button that puts it on the clipboard, so the agent pastes it into the
 * official form by hand. It never touches the portal. The value stays in the page only: nothing is logged
 * or stored. If the copy fails, the button and a status message say so (otherwise the agent would paste
 * whatever was on the clipboard before); the value can always be selected by hand.
 */
export function CopyField({
  label,
  value,
  data = true,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  failedLabel = 'Copy failed, select the text',
  buttonLabel,
  className,
}: CopyFieldProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const copy = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
      timer.current = setTimeout(() => setState('idle'), 2000);
    } catch {
      setState('error');
    }
  }, [value]);
  const fieldName = buttonLabel ?? (typeof label === 'string' ? label : '');
  const text = state === 'copied' ? copiedLabel : state === 'error' ? failedLabel : copyLabel;
  return (
    <div className={cx('dv-copy', className)} data-copied={state === 'copied' ? 'true' : state === 'error' ? 'error' : undefined}>
      <span className="dv-copy__label">{label}</span>
      <span className={cx('dv-data dv-copy__value', !data && 'dv-copy__value--text')} dir={data ? 'ltr' : undefined} translate="no">
        {value}
      </span>
      <button type="button" className="dv-btn dv-btn--secondary dv-btn--sm dv-copy__btn" onClick={copy}>
        <Icon name={state === 'copied' ? 'check' : state === 'error' ? 'alert' : 'copy'} size="sm" />
        <span>
          {text}
          <span className="dv-visually-hidden"> {fieldName}</span>
        </span>
      </button>
      <span className="dv-visually-hidden" role="status">
        {state === 'idle' ? '' : `${text} ${fieldName}`}
      </span>
    </div>
  );
}
