import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../cx';
import { noStyle, type Attrs, type LinkExtraProps } from '../props';
import type { LinkComponent } from './Button';
import { Icon, type IconName } from './Icon';

export interface AvatarProps extends Attrs<HTMLAttributes<HTMLSpanElement>> {
  tone?: 'neutral' | 'brand' | 'success';
  size?: 'md' | 'lg';
  icon?: IconName;
  /** Text instead of an icon: a step number. */
  children?: ReactNode;
}

/** Round marker: a person, a step number, the success mark on the confirmation page. */
export function Avatar({ tone = 'neutral', size = 'md', icon, className, children, ...rest }: AvatarProps) {
  return (
    <span className={cx('dv-avatar', tone !== 'neutral' && `dv-avatar--${tone}`, size === 'lg' && 'dv-avatar--lg', className)} {...noStyle(rest)}>
      {icon ? <Icon name={icon} /> : children}
    </span>
  );
}

export interface PersonPickProps {
  href: string;
  name: ReactNode;
  /** Second line: "Lead traveler", "Child · 2 fields left". */
  meta?: ReactNode;
  /** The person being shown (aria-current="true"). */
  current?: boolean;
  /** End slot: an InlineStatus or a StatusBadge. */
  end?: ReactNode;
  /** 'list' is the traveler picker of the apply flow; 'boxed' is the bordered card of the back office. */
  variant?: 'list' | 'boxed';
  linkAs?: LinkComponent;
  /** Extra props for the linkAs component (next/link: prefetch, replace, scroll). */
  linkProps?: LinkExtraProps;
  className?: string;
}

/** A link to one traveler on the order. */
export function PersonPick({ href, name, meta, current, end, variant = 'list', linkAs, linkProps, className }: PersonPickProps) {
  const Link: ElementType = linkAs ?? 'a';
  return (
    <Link className={cx('dv-pick', variant === 'boxed' && 'dv-pick--boxed', className)} href={href} aria-current={current ? 'true' : undefined} {...noStyle(linkProps)}>
      {variant === 'list' ? <Avatar icon="person" /> : null}
      <span className="dv-pick__body">
        <span className="dv-pick__name">{name}</span>
        {meta ? <span className="dv-pick__meta">{meta}</span> : null}
      </span>
      {end ? <span className="dv-pick__end">{end}</span> : null}
    </Link>
  );
}

export interface DocPreviewProps {
  title: ReactNode;
  icon?: IconName;
  /** Check result: an InlineStatus. */
  status?: ReactNode;
  /** Buttons: Open, Request new photo. */
  actions?: ReactNode;
  className?: string;
}

/** Back office: one document with its check result. The thumbnail is a placeholder; files open through signed links. */
export function DocPreview({ title, icon = 'document', status, actions, className }: DocPreviewProps) {
  return (
    <div className={cx('dv-doc', className)}>
      <span className="dv-doc__thumb">
        <Icon name={icon} />
      </span>
      <div className="dv-doc__body">
        <p className="dv-doc__title">{title}</p>
        {status}
        {actions ? <div className="dv-doc__actions">{actions}</div> : null}
      </div>
    </div>
  );
}

export interface FaqProps {
  question: ReactNode;
  /** The answer: text and inline elements only (it renders inside one <p>). */
  children: ReactNode;
  open?: boolean;
}

/** One question: native <details>, so it works without JavaScript and is searchable in the page. */
export function Faq({ question, children, open }: FaqProps) {
  return (
    <details className="dv-faq" open={open}>
      <summary>{question}</summary>
      <p>{children}</p>
    </details>
  );
}
