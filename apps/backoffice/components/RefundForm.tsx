'use client';

/**
 * Record a refund already made in the gateway (DESIGN.md 10). Two presses: Review (the server checks the
 * fields and asks for confirmation), then Record refund with `confirmed=yes`. Inputs are controlled so a
 * React form action does not reset them between the two presses.
 */
import { useState } from 'react';
import { Notice } from '@evisa/ui';
import { refundAction } from '@/app/(app)/orders/actions';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, FieldError, SubmitButton, useFieldProps, useFormResult } from './forms';
import { Hidden } from './detail/Hidden';

export interface RefundFormProps {
  orderNo: string;
  travelers: Array<{ value: string; label: string }>;
  reasons: string[];
  today: string;
}

function Field({ name, label, children, hint }: { name: string; label: string; children: (aria: ReturnType<typeof useFieldProps>) => React.ReactNode; hint?: string }) {
  const aria = useFieldProps(name, hint ? `${name}-hint` : undefined);
  return (
    <div className="dv-field">
      <label className="dv-label" htmlFor={`rf-${name}`}>{label}</label>
      {children(aria)}
      {hint ? <p className="dv-msg" id={`${name}-hint`}>{hint}</p> : null}
      <FieldError name={name} />
    </div>
  );
}

function Confirm({ v, travelers, fresh }: { v: Record<string, string>; travelers: RefundFormProps['travelers']; fresh: boolean }) {
  const r = useFormResult();
  if (!r.data?.confirm || !fresh) return null;
  const name = travelers.find((x) => x.value === v.travelerRef)?.label ?? '';
  return (
    <div className="bo-stack" role="group" aria-labelledby="refund-confirm-title" data-testid="refund-confirm">
      <Hidden values={{ confirmed: 'yes' }} />
      <h2 className="bo-h3" id="refund-confirm-title" tabIndex={-1}>{t('refund.confirm.title')}</h2>
      <Notice tone="warning">
        {t('refund.confirm.body', { name, line: t(v.line === 'gov' ? 'refund.line.gov' : 'refund.line.service'), amount: `₪${v.amount ?? ''}`, reason: t(`refund.reason.${v.reason ?? 'other'}` as MessageKey), ref: v.gatewayRef ?? '' })}
      </Notice>
      <SubmitButton variant="danger" data-testid="refund-submit">{t('refund.submit')}</SubmitButton>
    </div>
  );
}

export function RefundForm({ orderNo, travelers, reasons, today }: RefundFormProps) {
  const [v, setV] = useState<Record<string, string>>({ travelerRef: travelers[0]?.value ?? '', line: 'service', amount: '', reason: '', note: '', gatewayRef: '', refundedOn: today });
  // Edits after Review hide the confirmation until Review is pressed again.
  const [stamp, setStamp] = useState(0);
  const [reviewed, setReviewed] = useState(-1);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { const x = e.currentTarget.value; setV((p) => ({ ...p, [k]: x })); setStamp((n) => n + 1); };
  return (
    <ActionForm action={refundAction} onSubmit={() => setReviewed(stamp)} className="bo-form bo-form--narrow" data-testid="refund-form">
      <Hidden values={{ orderNo }} />
      <Field name="travelerRef" label={t('refund.traveler')}>
        {(a) => <span className="dv-select"><select id="rf-travelerRef" name="travelerRef" className="dv-input" value={v.travelerRef} onChange={set('travelerRef')} {...a}>{travelers.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select></span>}
      </Field>
      <Field name="line" label={t('refund.line')}>
        {(a) => (
          <span className="dv-select">
            <select id="rf-line" name="line" className="dv-input" value={v.line} onChange={set('line')} {...a}>
              <option value="service">{t('refund.line.service')}</option>
              <option value="gov">{t('refund.line.gov')}</option>
            </select>
          </span>
        )}
      </Field>
      <Field name="amount" label={t('refund.amount')}>
        {(a) => <input id="rf-amount" name="amount" className="dv-input dv-input--latin" inputMode="decimal" autoComplete="off" value={v.amount} onChange={set('amount')} data-testid="refund-amount" {...a} />}
      </Field>
      <Field name="reason" label={t('refund.reason')}>
        {(a) => (
          <span className="dv-select">
            <select id="rf-reason" name="reason" className="dv-input" value={v.reason} onChange={set('reason')} data-testid="refund-reason" {...a}>
              <option value="" disabled>{t('common.choose')}</option>
              {reasons.map((r) => <option key={r} value={r}>{t(`refund.reason.${r}` as MessageKey)}</option>)}
            </select>
          </span>
        )}
      </Field>
      <Field name="note" label={t('refund.note')}>
        {(a) => <textarea id="rf-note" name="note" className="dv-input" rows={2} maxLength={500} value={v.note} onChange={set('note')} {...a} />}
      </Field>
      <Field name="gatewayRef" label={t('refund.gatewayRef')}>
        {(a) => <input id="rf-gatewayRef" name="gatewayRef" className="dv-input dv-input--latin" autoComplete="off" spellCheck={false} value={v.gatewayRef} onChange={set('gatewayRef')} data-testid="refund-gateway-ref" {...a} />}
      </Field>
      <Field name="refundedOn" label={t('refund.date')}>
        {(a) => <input id="rf-refundedOn" type="date" name="refundedOn" className="dv-input" max={today} value={v.refundedOn} onChange={set('refundedOn')} {...a} />}
      </Field>
      <Confirm v={v} travelers={travelers} fresh={reviewed === stamp} />
      <ReviewButton fresh={reviewed === stamp} />
    </ActionForm>
  );
}

function ReviewButton({ fresh }: { fresh: boolean }) {
  const r = useFormResult();
  if (r.data?.confirm && fresh) return null;
  return <SubmitButton variant="primary" data-testid="refund-review">{t('refund.review')}</SubmitButton>;
}
