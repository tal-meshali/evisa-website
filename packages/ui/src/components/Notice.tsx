import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';
import { Icon, type IconName } from './Icon';

export type NoticeTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';

/** The design's class names: warning is "action" (the traveler must act), danger is "error". */
const toneClass: Record<NoticeTone, string | undefined> = {
  neutral: undefined,
  info: 'dv-notice--info',
  warning: 'dv-notice--action',
  success: 'dv-notice--success',
  danger: 'dv-notice--error',
};

const toneIcon: Record<NoticeTone, IconName> = {
  neutral: 'info',
  info: 'info',
  warning: 'alert',
  success: 'check',
  danger: 'alert',
};

export interface NoticeProps extends Omit<Attrs<HTMLAttributes<HTMLDivElement>>, 'title'> {
  tone?: NoticeTone;
  /** Bold first line. */
  title?: ReactNode;
  /** Override the tone's icon (the design uses lock, camera and external on neutral notices). */
  icon?: IconName;
  /** A button or link at the end; the notice wraps on narrow widths. */
  action?: ReactNode;
  /** Body text. Rendered inside a <p>, so pass text and inline elements. */
  children?: ReactNode;
}

/**
 * A message block. It carries no role by default: add role="status" for a result that appears after an
 * action, or role="alert" for an error that needs attention now, as the design does case by case.
 */
export function Notice({ tone = 'neutral', title, icon, action, className, children, ...rest }: NoticeProps) {
  const body =
    title || action ? (
      <div className="dv-notice__body">
        {title ? <p className="dv-notice__title">{title}</p> : null}
        {children ? <p>{children}</p> : null}
      </div>
    ) : (
      <p>{children}</p>
    );
  return (
    <div className={cx('dv-notice', toneClass[tone], action ? 'dv-notice--wrap' : undefined, className)} {...noStyle(rest)}>
      <Icon name={icon ?? toneIcon[tone]} />
      {body}
      {action}
    </div>
  );
}
