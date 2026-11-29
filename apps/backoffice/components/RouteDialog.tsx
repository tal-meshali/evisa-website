'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { ModalDialog } from '@evisa/ui';

/**
 * A dialog that is a state of the address bar (`?dialog=...`). Closing it (Esc, the close button, Cancel)
 * goes to `closeHref`, which is the same page without the dialog parameter.
 */
export function RouteDialog({ titleId, closeHref, wide, children, testId }: { titleId: string; closeHref: string; wide?: boolean; children: ReactNode; testId?: string }) {
  const router = useRouter();
  return (
    <ModalDialog titleId={titleId} wide={wide} onClose={() => router.replace(closeHref, { scroll: false })} data-testid={testId}>
      {children}
    </ModalDialog>
  );
}
