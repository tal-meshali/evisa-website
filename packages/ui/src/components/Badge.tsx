import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'neutral' | 'needs-info' | 'ready' | 'submitted' | 'approved' | 'rejected';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  icon?: IconName;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('dv-badge', tone !== 'neutral' && `dv-badge--${tone}`, className)} {...rest}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </span>
  );
}

/** The six application statuses of CONTRACTS.md. */
export type ApplicationStatus = 'draft' | 'needs_info' | 'ready_to_submit' | 'submitted' | 'approved' | 'rejected';

export const applicationStatuses: readonly ApplicationStatus[] = [
  'draft',
  'needs_info',
  'ready_to_submit',
  'submitted',
  'approved',
  'rejected',
];

const statusLook: Record<ApplicationStatus, { tone: BadgeTone; icon: IconName }> = {
  draft: { tone: 'neutral', icon: 'draft' },
  needs_info: { tone: 'needs-info', icon: 'alert' },
  ready_to_submit: { tone: 'ready', icon: 'arrowUp' },
  submitted: { tone: 'submitted', icon: 'clock' },
  approved: { tone: 'approved', icon: 'check' },
  rejected: { tone: 'rejected', icon: 'close' },
};

/** English defaults. Apps pass `label` from their messages module. */
export const defaultStatusLabels: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  needs_info: 'Needs info',
  ready_to_submit: 'Ready to submit',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
};

export interface StatusBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  status: ApplicationStatus;
  /** Translated label; defaults to English. */
  label?: ReactNode;
}

/** Status is never colour alone: each status has its own icon and a text label. */
export function StatusBadge({ status, label, ...rest }: StatusBadgeProps) {
  const look = statusLook[status];
  return (
    <Badge tone={look.tone} icon={look.icon} data-status={status} {...rest}>
      {label ?? defaultStatusLabels[status]}
    </Badge>
  );
}
