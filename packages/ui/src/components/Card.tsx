import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Element to render: section, article, form, aside, div (default) or a link component. */
  as?: ElementType;
  /** 'raised' (traveler site: 24px padding, soft shadow), 'flat' (back office: 20px padding, no shadow). */
  variant?: 'raised' | 'flat';
  /** 16px padding (traveler picker). */
  compact?: boolean;
  /** Stronger shadow (the home page form). */
  floating?: boolean;
  /** Vertical gap between children, on the space scale. Default 4 (16px). 0 turns the stack off. */
  gap?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8;
  children?: ReactNode;
  /** Forwarded to the element (href for links, action for forms, and so on). */
  [prop: string]: unknown;
}

/** A surface with a border. Children stack vertically. */
export function Card({ as, variant = 'raised', compact, floating, gap = 4, className, children, ...rest }: CardProps) {
  const Comp: ElementType = as ?? 'div';
  return (
    <Comp
      className={cx(
        'dv-card',
        variant === 'raised' && 'dv-card--raised',
        compact && 'dv-card--compact',
        floating && 'dv-card--floating',
        gap !== 0 && 'dv-stack',
        gap !== 0 && gap !== 4 && `dv-gap-${gap}`,
        className as string | undefined,
      )}
      {...rest}
    >
      {children}
    </Comp>
  );
}
