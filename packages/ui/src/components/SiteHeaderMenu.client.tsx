'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The narrow-screen menu of SiteHeader: a native <details>, so it opens and closes without JavaScript.
 * With JavaScript it also closes on Escape (focus goes back to the menu button), on a press outside,
 * and when a link inside it is followed (client-side navigation would otherwise leave it open).
 */
export function SiteHeaderMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const close = (returnFocus: boolean) => {
      if (!details.open) return;
      details.open = false;
      if (returnFocus) details.querySelector('summary')?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && details.open) {
        event.stopPropagation();
        close(true);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!details.contains(event.target as Node)) close(false);
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('a') && !target.closest('summary')) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    details.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      details.removeEventListener('click', onClick);
    };
  }, []);
  return (
    <details ref={ref} className="dv-site-header__menu">
      {children}
    </details>
  );
}
