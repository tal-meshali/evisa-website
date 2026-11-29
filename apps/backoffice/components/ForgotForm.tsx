'use client';

import { useState } from 'react';
import { Notice } from '@evisa/ui';
import { ActionForm, SubmitButton, TextInput, type FormAction } from './forms';

export function ForgotForm({ action, labels }: { action: FormAction; labels: { email: string; submit: string; sent: string } }) {
  const [sent, setSent] = useState(false);
  if (sent) return <Notice tone="success" role="status">{labels.sent}</Notice>;
  return (
    <ActionForm action={action} onDone={() => setSent(true)}>
      <TextInput name="email" type="email" label={labels.email} autoComplete="username" autoFocus required spellCheck={false} />
      <SubmitButton variant="primary" block>{labels.submit}</SubmitButton>
    </ActionForm>
  );
}
