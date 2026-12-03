'use client';

/**
 * Sessions end after 30 minutes without input (DESIGN.md section 2, rule 5). At 28 minutes a dialog offers
 * "Stay signed in". The limit itself is enforced on the server (`lib/session.ts`): only server actions move
 * the idle deadline, page loads and `router.refresh()` do not. While the person types, clicks or scrolls,
 * this guard calls the keep-alive action at most once every five minutes so that reading and navigating
 * count as activity too.
 */
import { useEffect, useRef, useState } from 'react';
import { Button } from '@evisa/ui';

const IDLE_MS = 30 * 60 * 1000;
const WARN_MS = 28 * 60 * 1000;
const TOUCH_MS = 5 * 60 * 1000;

export function IdleGuard({ keepAlive, signOut, labels }: { keepAlive: () => Promise<{ signedIn: boolean }>; signOut: () => Promise<void>; labels: { title: string; body: string; stay: string } }) {
  const [warn, setWarn] = useState(false);
  const last = useRef(Date.now());
  // Zero: the first check after a page load reports activity at once (a full page load restarts this component).
  const touched = useRef(0);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onInput = () => { last.current = Date.now(); };
    const events = ['keydown', 'pointerdown', 'wheel'] as const;
    events.forEach((e) => window.addEventListener(e, onInput, { passive: true }));
    const timer = window.setInterval(() => {
      const idle = Date.now() - last.current;
      if (idle >= IDLE_MS) { void signOut(); return; }
      setWarn(idle >= WARN_MS);
      if (idle < TOUCH_MS && Date.now() - touched.current >= TOUCH_MS) {
        touched.current = Date.now();
        void keepAlive().then((r) => { if (!r.signedIn) window.location.assign('/sign-in'); }).catch(() => undefined);
      }
    }, 15_000);
    return () => { events.forEach((e) => window.removeEventListener(e, onInput)); window.clearInterval(timer); };
  }, [keepAlive, signOut]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (warn && !d.open) d.showModal();
    if (!warn && d.open) d.close();
  }, [warn]);

  const stay = () => {
    last.current = Date.now();
    touched.current = Date.now();
    setWarn(false);
    void keepAlive().catch(() => undefined);
  };
  return (
    <dialog ref={ref} className="dv-dialog" aria-labelledby="idle-title" onClose={stay}>
      <div className="dv-dialog__header"><h2 className="dv-dialog__title" id="idle-title">{labels.title}</h2></div>
      <div className="dv-dialog__body"><p className="bo-p">{labels.body}</p></div>
      <div className="dv-dialog__footer"><Button variant="primary" autoFocus onClick={stay}>{labels.stay}</Button></div>
    </dialog>
  );
}
