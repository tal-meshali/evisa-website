'use client';

import { POLICY } from '@evisa/core';
import { ErrorScreen } from '@/components/ErrorScreen';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorScreen reset={reset} supportEmail={POLICY.brand.supportEmail} />;
}
