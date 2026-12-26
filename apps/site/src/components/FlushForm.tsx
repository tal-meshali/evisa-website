'use client';

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, type ButtonProps } from '@evisa/ui';
import { flushAll } from '@/client/saveStore';
import { useMessages } from '#use-messages';

const BusyContext = createContext(false);

/**
 * A form that moves to the next screen (a document POST answered with 303). Before it posts, unsaved
 * answers are flushed; it refuses to move while something is unsaved or a conflict is open (DESIGN 4.6, 4.7).
 * Without JavaScript it is a plain form.
 */
export function FlushForm({ action, children, className, encType }: { action: string; children: ReactNode; className?: string; encType?: string }) {
  const { t } = useMessages();
  const pass = useRef(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState<string | null>(null);
  useEffect(() => {
    const reset = () => {
      pass.current = false;
      setBusy(false);
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (pass.current) return;
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setBlocked(null);
    const result = await flushAll();
    if (!result.ok) {
      setBusy(false);
      setBlocked(t(result.reason === 'conflict' ? 'conflict.blocked' : result.reason === 'uploading' ? 'docs.blocked.uploading' : 'save.blocked'));
      return;
    }
    // form.submit() posts without a second submit event (requestSubmit from an async handler was not
    // dispatched in Chromium). The submit buttons carry no name, so nothing from the submitter is lost.
    pass.current = true;
    HTMLFormElement.prototype.submit.call(form);
  };
  return (
    <form method="post" action={action} className={className} onSubmit={onSubmit} encType={encType} noValidate={false}>
      <BusyContext.Provider value={busy}>{children}</BusyContext.Provider>
      <p role="alert" className="dv-msg dv-msg--error">{blocked}</p>
    </form>
  );
}

export function FlushSubmit({ children, pendingLabel, ...rest }: Omit<ButtonProps, 'type' | 'busy'> & { pendingLabel?: ReactNode }) {
  const busy = useContext(BusyContext);
  return (
    <Button {...rest} type="submit" busy={busy}>
      {busy && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
