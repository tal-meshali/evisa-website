import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';
import { Icon } from './Icon';

export type ChecklistState = 'done' | 'current' | 'upcoming' | 'blocked';

export function Checklist({ className, ...rest }: Attrs<HTMLAttributes<HTMLOListElement>>) {
  return <ol className={cx('dv-checklist', className)} {...noStyle(rest)} />;
}

export interface ChecklistItemProps {
  state: ChecklistState;
  title: ReactNode;
  /** Who and when: "Dana K. · 8 May, 09:22". */
  meta?: ReactNode;
  /** Step number shown in the mark while the step is not done. */
  index?: number;
  /**
   * Marks a step that a person must do on the government portal (CAPTCHA, declarations, one-time codes,
   * review, final submit, payment). No code may automate these; the marker says so on screen.
   */
  byHand?: boolean;
  byHandLabel?: ReactNode;
  /** Extra content: a link to the portal, a field, the tick button. */
  children?: ReactNode;
}

/** One step of the submission panel. */
export function ChecklistItem({ state, title, meta, index, byHand, byHandLabel = 'By hand', children }: ChecklistItemProps) {
  return (
    <li className="dv-checklist__item" data-state={state} data-by-hand={byHand ? 'true' : undefined} aria-current={state === 'current' ? 'step' : undefined}>
      <span className="dv-checklist__mark">
        {state === 'done' ? <Icon name="check" /> : state === 'blocked' ? <Icon name="alert" /> : (index ?? null)}
      </span>
      <div className="dv-checklist__body">
        <p className="dv-checklist__title">{title}</p>
        {meta ? <p className="dv-checklist__meta">{meta}</p> : null}
        {children}
        {byHand ? <span className="dv-badge dv-checklist__byhand">{byHandLabel}</span> : null}
      </div>
    </li>
  );
}
