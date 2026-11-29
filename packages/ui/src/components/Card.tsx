import type { ElementType, FormHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs } from '../props';

/** Attributes a card needs when it is a form or a link. */
type CardElementProps = Pick<FormHTMLAttributes<HTMLFormElement>, 'action' | 'method' | 'encType' | 'noValidate' | 'autoComplete'> & {
  /** For a card rendered as a link (as="a" or as={Link}). */
  href?: string;
};

export interface CardProps extends Attrs<HTMLAttributes<HTMLElement>>, CardElementProps {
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
        className,
      )}
      {...noStyle(rest)}
    >
      {children}
    </Comp>
  );
}
