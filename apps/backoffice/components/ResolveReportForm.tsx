'use client';

import { resolveReportAction } from '@/app/(app)/orders/actions';
import { ActionForm, SubmitButton } from './forms';
import { Hidden } from './detail/Hidden';

export function ResolveReportForm({ formReportId, countryCode, label }: { formReportId: string; countryCode: string; label: string }) {
  return (
    <ActionForm action={resolveReportAction} className="bo-inline-form">
      <Hidden values={{ formReportId, countryCode }} />
      <SubmitButton size="sm" variant="secondary" data-testid="resolve-report">{label}</SubmitButton>
    </ActionForm>
  );
}
