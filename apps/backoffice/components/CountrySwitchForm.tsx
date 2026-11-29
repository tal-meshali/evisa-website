'use client';

/** The confirmed Live/Draft switch (DESIGN.md 9). The service's `canGoLive` refusal is shown as its own sentence. */
import { switchCountryAction } from '@/app/(app)/orders/actions';
import { ActionForm, SubmitButton } from './forms';
import { Hidden } from './detail/Hidden';

export function CountrySwitchForm({ countryCode, state, label }: { countryCode: string; state: 'live' | 'draft'; label: string }) {
  return (
    <ActionForm action={switchCountryAction} data-testid="country-switch-form">
      <Hidden values={{ countryCode, state }} />
      <SubmitButton variant={state === 'draft' ? 'danger' : 'primary'} autoFocus data-testid="confirm-switch">{label}</SubmitButton>
    </ActionForm>
  );
}
