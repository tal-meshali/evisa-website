import type { ReactNode } from 'react';
import { cx } from '../cx';
import { Icon, type IconName } from './Icon';

export type TimelineState = 'done' | 'current' | 'upcoming' | 'action' | 'approved' | 'rejected';

export interface TimelineItem {
  key?: string;
  state: TimelineState;
  title: ReactNode;
  meta?: ReactNode;
}

const dotIcon: Partial<Record<TimelineState, IconName>> = {
  done: 'check',
  approved: 'check',
  action: 'alert',
  rejected: 'close',
};

export interface TimelineProps {
  items: readonly TimelineItem[];
  /** Tighter text (back office activity log). */
  dense?: boolean;
  className?: string;
}

/** Ordered events. The current step is also marked with aria-current="step". */
export function Timeline({ items, dense, className }: TimelineProps) {
  return (
    <ol className={cx('dv-timeline', dense && 'dv-timeline--dense', className)}>
      {items.map((item, index) => {
        const icon = dotIcon[item.state];
        return (
          <li key={item.key ?? index} className="dv-timeline__item" data-state={item.state} aria-current={item.state === 'current' ? 'step' : undefined}>
            <span className="dv-timeline__dot">{icon ? <Icon name={icon} /> : null}</span>
            <div>
              <p className="dv-timeline__title">{item.title}</p>
              {item.meta ? <p className="dv-timeline__meta">{item.meta}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
