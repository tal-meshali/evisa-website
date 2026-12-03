import type { ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export interface EmptyStateProps {
  title: ReactNode;
  /** Text and inline elements only (it renders inside one <p>). */
  children?: ReactNode;
  icon?: IconName;
  /** A button or link: the way out of the empty state. */
  action?: ReactNode;
  /** Heading tag for the title. Default h2. */
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

export function EmptyState({ title, children, icon, action, headingLevel: Heading = 'h2', className }: EmptyStateProps) {
  return (
    <div className={cx('dv-empty', className)}>
      {icon ? (
        <span className="dv-avatar dv-avatar--lg">
          <Icon name={icon} />
        </span>
      ) : null}
      <Heading className="dv-empty__title">{title}</Heading>
      {children ? <p className="dv-empty__text">{children}</p> : null}
      {action}
    </div>
  );
}
