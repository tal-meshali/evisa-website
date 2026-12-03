'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode, SyntheticEvent } from 'react';
import { ModalDialog } from '@evisa/ui';

/**
 * A dialog that is a state of the address bar (`?dialog=...`). Closing it (Esc, the close button, Cancel)
 * goes to `closeHref`, which is the same page without the dialog parameter.
 * React passes a nested dialog's `close` event (the document viewer inside "Record decision") up the
 * component tree, so only a close of this dialog's own element counts.
 */
export function RouteDialog({ titleId, closeHref, wide, children, testId }: { titleId: string; closeHref: string; wide?: boolean; children: ReactNode; testId?: string }) {
  const router = useRouter();
  return (
    <ModalDialog titleId={titleId} wide={wide} onClose={((e?: SyntheticEvent) => { if (!e || e.target === e.currentTarget) router.replace(closeHref, { scroll: false }); }) as () => void} data-testid={testId}>
      {children}
    </ModalDialog>
  );
}
