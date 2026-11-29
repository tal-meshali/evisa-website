'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../cx';
import { Icon } from './Icon';

export interface CopyFieldProps {
  /** Name of the field on the official form. */
  label: ReactNode;
  /** The exact text to paste. It is copied as given, never reformatted here. */
  value: string;
  /** Mono, left-to-right display for passport-style values (default true). */
  data?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  /** Accessible name of the button; default "Copy <label>" is built only when label is a string. */
  buttonLabel?: string;
  className?: string;
}

/**
 * Assist panel row: a value and a button that puts it on the clipboard, so the agent pastes it into the
 * official form by hand. It never touches the portal. The value stays in the page only: nothing is logged
 * or stored.
 */
export function CopyField({ label, value, data = true, copyLabel = 'Copy', copiedLabel = 'Copied', buttonLabel, className }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [value]);
  const name = buttonLabel ?? (typeof label === 'string' ? `${copyLabel} ${label}` : undefined);
  return (
    <div className={cx('dv-copy', className)} data-copied={copied ? 'true' : undefined}>
      <span className="dv-copy__label">{label}</span>
      <span className={cx('dv-data dv-copy__value', !data && 'dv-copy__value--text')} dir={data ? 'ltr' : undefined} translate="no">
        {value}
      </span>
      <button type="button" className="dv-btn dv-btn--secondary dv-btn--sm dv-copy__btn" onClick={copy} aria-label={name}>
        <Icon name={copied ? 'check' : 'copy'} size="sm" />
        <span>{copied ? copiedLabel : copyLabel}</span>
      </button>
      <span className="dv-visually-hidden" role="status">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
}
