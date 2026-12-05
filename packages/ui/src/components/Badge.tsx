import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'neutral' | 'needs-info' | 'ready' | 'submitted' | 'approved' | 'rejected';

export interface BadgeProps extends Attrs<HTMLAttributes<HTMLSpanElement>> {
  tone?: BadgeTone;
  icon?: IconName;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('dv-badge', tone !== 'neutral' && `dv-badge--${tone}`, className)} {...noStyle(rest)}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </span>
  );
}

/** The eight application statuses of CONTRACTS.md. */
export type ApplicationStatus = 'draft' | 'paid' | 'needs_fixes' | 'filing' | 'submitted' | 'in_process' | 'approved' | 'rejected';

export const applicationStatuses: readonly ApplicationStatus[] = [
  'draft',
  'paid',
  'needs_fixes',
  'filing',
  'submitted',
  'in_process',
  'approved',
  'rejected',
];

const statusLook: Record<ApplicationStatus, { tone: BadgeTone; icon: IconName }> = {
  draft: { tone: 'neutral', icon: 'draft' },
  paid: { tone: 'neutral', icon: 'check' },
  needs_fixes: { tone: 'needs-info', icon: 'alert' },
  filing: { tone: 'ready', icon: 'arrowUp' },
  submitted: { tone: 'submitted', icon: 'clock' },
  in_process: { tone: 'submitted', icon: 'clock' },
  approved: { tone: 'approved', icon: 'check' },
  rejected: { tone: 'rejected', icon: 'close' },
};

/** Internal status names in English. Apps pass `label` or `labels` from their messages module. */
export const defaultStatusLabels: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  paid: 'Paid',
  needs_fixes: 'Needs fixes',
  filing: 'Filing',
  submitted: 'Submitted',
  in_process: 'In process',
  approved: 'Approved',
  rejected: 'Rejected',
};

export interface StatusBadgeProps extends Omit<Attrs<HTMLAttributes<HTMLSpanElement>>, 'children'> {
  status: ApplicationStatus;
  /** Label for this badge; wins over `labels`. */
  label?: ReactNode;
  /**
   * Labels by status, from the app's messages module. The traveler site passes its traveler-facing
   * wording here ("We are checking", "Filed with the government"); missing keys fall back to the
   * internal English names.
   */
  labels?: Partial<Record<ApplicationStatus, ReactNode>>;
}

/** Status is never colour alone: each status has its own icon and a text label. */
export function StatusBadge({ status, label, labels, ...rest }: StatusBadgeProps) {
  const look = statusLook[status];
  return (
    <Badge tone={look.tone} icon={look.icon} data-status={status} {...noStyle(rest)}>
      {label ?? labels?.[status] ?? defaultStatusLabels[status]}
    </Badge>
  );
}
