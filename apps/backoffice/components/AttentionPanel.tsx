import { Notice } from '@evisa/ui';
import { resolveAttentionAction } from '@/app/(app)/orders/actions';
import { formatInstant } from '@/lib/format';
import type { AttentionView } from '@/lib/services';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, SubmitButton, TextInput } from './forms';

/**
 * The open "needs attention" flags of a request, each with what it is, when it was raised and a "dealt with" form (a short
 * note is required). Every open flag also shows on the notification bell until the staff member reads it.
 */
export function AttentionPanel({ flags, hidden }: { flags: AttentionView[]; hidden: Record<string, string> }) {
  if (!flags.length) return null;
  return (
    <section aria-label={t('queue.task.attention')} className="dv-stack dv-gap-2" data-testid="attention-panel">
      {flags.map((f) => (
        <div key={f.id} className="dv-stack dv-gap-2" data-attention={f.kind}>
          <Notice tone="warning" icon="alert" role="status" title={t(`attention.kind.${f.kind}` as MessageKey)}>
            {t(`attention.todo.${f.kind}` as MessageKey)}{' '}
            <span className="bo-small bo-muted">{t('attention.raised', { instant: formatInstant(f.createdAt) })}{f.detail ? ` · ${f.detail}` : ''}</span>
          </Notice>
          <ActionForm action={resolveAttentionAction} className="bo-inline-form">
            {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <input type="hidden" name="attentionId" value={f.id} />
            <TextInput name="note" id={`note-${f.id}`} label={t('attention.note')} required minLength={3} maxLength={300} />
            <SubmitButton variant="secondary" size="sm" data-testid="resolve-attention">{t('attention.resolve')}</SubmitButton>
          </ActionForm>
        </div>
      ))}
    </section>
  );
}
