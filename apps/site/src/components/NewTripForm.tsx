'use client';

import { useActionState, type ReactNode } from 'react';
import { Actions, Card, Notice } from '@evisa/ui';
import type { StartState } from '@/actions/start';
import { fieldId } from '@/lib/issues';
import { useMessages } from '#use-messages';
import { ErrorSummary } from './ErrorSummary';
import { FormRenderer, type FormRendererProps } from './FormRenderer';
import { SubmitButton } from './SubmitButton';

/** The Trip form before an order exists: nothing is saved until Continue; a refused form comes back with its values. */
export function NewTripForm({ action, initial, hidden, lead, renderer }: {
  action: (prev: StartState, form: FormData) => Promise<StartState>;
  initial: StartState;
  hidden: Record<string, string>;
  lead: ReactNode;
  renderer: Omit<FormRendererProps, 'initialAnswers' | 'initialVersion' | 'serverErrors' | 'lead'>;
}) {
  const { loc, t } = useMessages();
  const [state, formAction] = useActionState(action, initial);
  const labels = new Map(renderer.sections.flatMap((s) => s.fields).map((f) => [f.key, loc(f.label)]));
  const items = Object.entries(state.errors).map(([key, message]) => ({ targetId: labels.has(key) && renderer.sections.flatMap((s) => s.fields).find((f) => f.key === key)?.type === 'date' ? `${fieldId('trip', key)}-day` : fieldId('trip', key), label: labels.get(key) ?? key, message }));
  return (
    <form action={formAction} className="dv-stack dv-gap-6" noValidate>
      {state.formError ? (
        <Notice tone="danger" role="alert">
          {state.formError}
        </Notice>
      ) : null}
      <ErrorSummary key={`summary-${state.attempt}`} items={items} />
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Card>
        <FormRenderer key={state.attempt} {...renderer} initialAnswers={state.values} initialVersion={0} serverErrors={state.errors} lead={lead} />
      </Card>
      <Actions stack>
        <span />
        <SubmitButton>{t('apply.continue')}</SubmitButton>
      </Actions>
    </form>
  );
}
