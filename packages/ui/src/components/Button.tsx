import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs, type LinkExtraProps } from '../props';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  /** 'sm' is the 36px control used in dense places. */
  size?: 'md' | 'sm';
  /** Full width. */
  block?: boolean;
  /** Keep a 44px tap target on a small button (traveler site). */
  tap?: boolean;
  /** 28px inline action inside a table cell or a key-value row (back office). */
  tight?: boolean;
  /** Ink-coloured ghost (icon buttons: menu, close). */
  ink?: boolean;
  /** Align content to the start (ghost button used as a list action). */
  alignStart?: boolean;
}

export function buttonClassName(
  { variant = 'primary', size = 'md', block, tap, tight, ink, alignStart }: ButtonStyleProps,
  className?: string,
): string {
  return cx(
    'dv-btn',
    `dv-btn--${variant}`,
    size === 'sm' && 'dv-btn--sm',
    block && 'dv-btn--block',
    tap && 'dv-btn--tap',
    tight && 'dv-btn--tight',
    ink && 'dv-btn--ink',
    alignStart && 'dv-btn--start',
    className,
  );
}

export interface ButtonProps extends ButtonStyleProps, Attrs<ButtonHTMLAttributes<HTMLButtonElement>> {
  /** Shows the spinner, sets aria-busy and keeps the label's width. */
  busy?: boolean;
  children?: ReactNode;
}

/** <button class="dv-btn">. type defaults to "button" so it never submits a form by accident. */
export function Button({ variant, size, block, tap, tight, ink, alignStart, busy, className, type = 'button', children, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, block, tap, tight, ink, alignStart }, className)}
      aria-busy={busy ? 'true' : undefined}
      {...noStyle(rest)}
    >
      {busy ? <span className="dv-spinner" aria-hidden="true" /> : null}
      {busy ? <span>{children}</span> : children}
    </button>
  );
}

/** Anything that renders an anchor from href, for example next/link. */
export type LinkComponent = ElementType<{ href: string; className?: string; children?: ReactNode }>;

export interface LinkButtonProps extends ButtonStyleProps, Omit<Attrs<AnchorHTMLAttributes<HTMLAnchorElement>>, 'href'> {
  href: string;
  /** Pass next/link here to get client-side navigation. Default: a plain <a>. */
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
  /** A link cannot be disabled; this renders it as aria-disabled text without an href. */
  disabled?: boolean;
  children?: ReactNode;
}

/** <a class="dv-btn">: navigation that looks like a button. */
export function LinkButton({ variant, size, block, tap, tight, ink, alignStart, className, href, linkAs, linkProps, disabled, children, ...rest }: LinkButtonProps) {
  const cls = buttonClassName({ variant, size, block, tap, tight, ink, alignStart }, className);
  if (disabled) {
    return (
      <a className={cls} role="link" aria-disabled="true" {...noStyle(rest)}>
        {children}
      </a>
    );
  }
  const Comp: ElementType = linkAs ?? 'a';
  return (
    <Comp className={cls} href={href} {...noStyle(rest)} {...noStyle(linkProps)}>
      {children}
    </Comp>
  );
}
