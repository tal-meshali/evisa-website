'use client';

import { POLICY } from '@evisa/core';
import { ErrorScreen } from '@/components/ErrorScreen';

/** A crash inside the apply flow: the generic error plus "your answers are saved" (review S5). */
export default function ApplyError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorScreen reset={reset} supportEmail={POLICY.brand.supportEmail} inApply />;
}
