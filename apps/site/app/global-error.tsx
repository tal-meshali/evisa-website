'use client';

import { POLICY } from '@evisa/core';
import '@evisa/ui/styles/index.css';
import { ErrorScreen } from '@/components/ErrorScreen';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en" dir="ltr" data-theme="light">
      <body>
        <div className="dv-page dv-shell">
          <ErrorScreen reset={reset} supportEmail={POLICY.brand.supportEmail} />
        </div>
      </body>
    </html>
  );
}
