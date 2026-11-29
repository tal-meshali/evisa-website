import type { ElementType, ReactNode } from 'react';
import { cx } from '../cx';
import type { LinkComponent } from './Button';

export interface TabItem {
  key: string;
  label: ReactNode;
  href: string;
  count?: ReactNode;
}

export interface TabsProps {
  /** Accessible name: "Application sections". */
  label: string;
  items: readonly TabItem[];
  /** key of the tab whose page is showing. */
  current: string;
  linkAs?: LinkComponent;
  className?: string;
}

/**
 * Section tabs. Each tab is its own URL, so this is a <nav> of links with aria-current="page"
 * (the design draws chips with role="tab" + aria-pressed, which is not a valid ARIA combination;
 * see UI-DESIGN.md). Works without JavaScript and in server components.
 */
export function Tabs({ label, items, current, linkAs, className }: TabsProps) {
  const Link: ElementType = linkAs ?? 'a';
  return (
    <nav aria-label={label} className={className}>
      <ul className="dv-tabs">
        {items.map((item) => (
          <li key={item.key}>
            <Link className={cx('dv-chip')} href={item.href} aria-current={item.key === current ? 'page' : undefined}>
              {item.label}
              {item.count !== undefined ? <span className="dv-chip__count">{item.count}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
