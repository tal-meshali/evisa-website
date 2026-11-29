'use client';

import { useFormStatus } from 'react-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { Button, type ButtonProps } from '@evisa/ui';

/**
 * Submit button with the pending state of DESIGN 1.3: the label stays (or changes to `pendingLabel`), a
 * spinner is added, aria-busy is set and a second activation is ignored. Works for plain document posts:
 * the pending flag is set on the form's submit event and cleared when the page is shown again (back/forward).
 */
export function SubmitButton({ children, pendingLabel, ...rest }: Omit<ButtonProps, 'type' | 'busy'> & { pendingLabel?: ReactNode }) {
  const { pending: actionPending } = useFormStatus();
  const [posting, setPosting] = useState(false);
  useEffect(() => {
    const reset = () => setPosting(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);
  const busy = actionPending || posting;
  return (
    <Button
      {...rest}
      type="submit"
      busy={busy}
      onClick={(event) => {
        if (busy) {
          event.preventDefault();
          return;
        }
        const form = event.currentTarget.form;
        if (!form) return;
        // Mark as pending only once the browser has accepted the submit (required fields are valid).
        form.addEventListener(
          'submit',
          (e) => {
            // Server Action forms report their own pending state; only plain document posts are tracked here.
            const plainPost = !(form.getAttribute('action') ?? '').startsWith('javascript:');
            setTimeout(() => {
              if (!e.defaultPrevented && plainPost) setPosting(true);
            }, 0);
          },
          { once: true },
        );
      }}
    >
      {busy && pendingLabel ? pendingLabel : children}
    </Button>
  );
}
