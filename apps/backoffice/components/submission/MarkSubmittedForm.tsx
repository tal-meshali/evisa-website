'use client';

/**
 * "Mark as submitted" (DESIGN.md 7.7). While something is missing, the list sits under the button and a
 * press goes straight to the service, whose refusal is authoritative and shown as its own sentence. When
 * nothing is missing, the press opens the confirmation dialog. Either way the clipboard is emptied so the
 * last passport value does not linger.
 */
import Link from 'next/link';
import { ActionForm, SubmitButton, type FormAction } from '../forms';
import { Hidden } from '../detail/Hidden';

const clearClipboard = () => { void navigator.clipboard?.writeText('').catch(() => undefined); };

export function MarkSubmittedForm({ action, hidden, missing, confirmHref, label }: {
  action: FormAction; hidden: Record<string, string | undefined>; missing: string | null; confirmHref: string; label: string;
}) {
  if (!missing)
    return <Link className="dv-btn dv-btn--primary dv-btn--sm dv-btn--block" href={confirmHref} data-testid="mark-submitted">{label}</Link>;
  return (
    <ActionForm action={action} onSubmit={clearClipboard} data-testid="mark-submitted-form">
      <Hidden values={hidden} />
      <SubmitButton variant="primary" size="sm" block aria-describedby="still-needed" data-testid="mark-submitted">{label}</SubmitButton>
      <p className="dv-msg" id="still-needed" data-testid="still-needed">{missing}</p>
    </ActionForm>
  );
}

/** The confirmed press inside the dialog. */
export function ConfirmSubmitForm({ action, hidden, label }: { action: FormAction; hidden: Record<string, string | undefined>; label: string }) {
  return (
    <ActionForm action={action} onSubmit={clearClipboard} data-testid="confirm-submit-form">
      <Hidden values={hidden} />
      <SubmitButton variant="primary" data-testid="confirm-submit">{label}</SubmitButton>
    </ActionForm>
  );
}
