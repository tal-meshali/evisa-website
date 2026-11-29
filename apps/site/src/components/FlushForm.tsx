'use client';

import { createContext, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button, type ButtonProps } from '@evisa/ui';
import { flushAll } from '@/client/saveStore';
import { t } from '@/messages';

const BusyContext = createContext(false);

/**
 * A form that moves to the next screen (a document POST answered with 303). Before it posts, unsaved
 * answers are flushed; it refuses to move while something is unsaved or a conflict is open (DESIGN 4.6, 4.7).
 * Without JavaScript it is a plain form.
 */
export function FlushForm({ action, children, className, encType }: { action: string; children: ReactNode; className?: string; encType?: string }) {
  const pass = useRef(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState<string | null>(null);
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    if (pass.current) return;
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    setBusy(true);
    setBlocked(null);
    console.log('DBG flush start');
    const result = await flushAll();
    console.log('DBG flush result', JSON.stringify(result));
    if (!result.ok) {
      setBusy(false);
      setBlocked(t(result.reason === 'conflict' ? 'conflict.blocked' : result.reason === 'uploading' ? 'docs.blocked.uploading' : 'save.blocked'));
      return;
    }
    pass.current = true;
    console.log('DBG requestSubmit', form.checkValidity(), Array.from(form.elements).map((e) => `${e.tagName}#${e.id}:${(e as HTMLInputElement).validity?.valid}`).join(','), submitter?.outerHTML);
    form.addEventListener('submit', (e) => setTimeout(() => console.log('DBG native submit prevented?', e.defaultPrevented)), { once: true });
    try {
      form.requestSubmit(submitter instanceof HTMLButtonElement ? submitter : undefined);
    } catch (err) { console.log('DBG threw', String(err)); }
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
