'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Freshness (DESIGN.md 1.3): reload server data when the window regains focus and every 60 seconds while
 * visible. No websockets. Used on the queue only: a refresh is a GET, which neither extends the idle window
 * nor (on the queue) writes an access-log row. Pages whose reads are logged do not refresh themselves (review S7).
 */
export function Refresher({ everyMs = 60_000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const busy = () => !!document.querySelector('dialog[open]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '');
    const refresh = () => { if (document.visibilityState === 'visible' && !busy()) router.refresh(); };
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(refresh, everyMs);
    return () => { window.removeEventListener('focus', refresh); window.clearInterval(timer); };
  }, [router, everyMs]);
  return null;
}
