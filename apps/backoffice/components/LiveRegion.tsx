'use client';

import { useEffect, useState } from 'react';

const EVENT = 'bo:announce';

/** Status changes are announced through one polite live region in the shell (DESIGN.md 10.4). */
export function announce(message: string): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));
}

export function LiveRegion() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    const on = (e: Event) => {
      setMessage('');
      // Emptied first so the same sentence is read again when it repeats.
      requestAnimationFrame(() => setMessage(String((e as CustomEvent).detail ?? '')));
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return (
    <div className="dv-visually-hidden" role="status" aria-live="polite" data-testid="live-region">
      {message}
    </div>
  );
}
