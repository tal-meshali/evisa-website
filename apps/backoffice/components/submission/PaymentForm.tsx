'use client';

/**
 * The government fee payment record (DESIGN.md 7.5). Labels of company cards only: there is no card number
 * field anywhere. A different amount or currency asks for a note before saving; it does not block.
 */
import { useState } from 'react';
import { t } from '@/messages/en';
import { formatMoney, parseAmount } from '@/lib/format';
import { ActionForm, FieldError, SelectInput, SubmitButton, TextAreaInput, TextInput, type FormAction } from '../forms';
import { Hidden } from '../detail/Hidden';

export function PaymentForm({ action, hidden, dueText, paidText, dueMinor, currency, currencies, cards }: {
  action: FormAction; hidden: Record<string, string | undefined>; dueText: string; paidText: string;
  dueMinor: number; currency: string; currencies: string[]; cards: string[];
}) {
  const due = formatMoney(dueMinor, currency).slice(currency.length + 1).replace(/,/g, '');
  const [amount, setAmount] = useState(due);
  const [cur, setCur] = useState(currency);
  const typed = parseAmount(amount, cur);
  const differs = typed !== null && (typed !== dueMinor || cur !== currency);
  const diffText = differs && cur === currency && typed !== null
    ? t('fee.differs', { difference: formatMoney(Math.abs(typed - dueMinor), cur), moreOrLess: t(typed > dueMinor ? 'fee.more' : 'fee.less') })
    : differs ? t('fee.note.required') : null;

  return (
    <div className="bo-stack bo-stack--sm">
      <p className="bo-p">{dueText}</p>
      <p className="bo-step__help">{paidText}</p>
      <p className="bo-step__help">{t('step.payment.help')}</p>
      <ActionForm action={action} data-testid="payment-form">
        <Hidden values={{ ...hidden, expectedMinor: dueMinor, expectedCurrency: currency }} />
        {dueMinor === 0 ? (
          <>
            <input type="hidden" name="amount" value="0" />
            <input type="hidden" name="currency" value={currency} />
            <input type="hidden" name="cardLabel" value={cards[0] ?? ''} />
          </>
        ) : (
          <>
            <TextInput name="amount" label={t('fee.amount')} size="sm" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.currentTarget.value)} required />
            <SelectInput name="currency" label={t('fee.currency')} size="sm" value={cur} onChange={(e) => setCur(e.currentTarget.value)}>
              {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
            <SelectInput name="cardLabel" label={t('fee.card')} size="sm" defaultValue={cards[0]}>
              {cards.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
            <TextInput name="portalRef" label={t('fee.reference')} size="sm" autoComplete="off" spellCheck={false} />
            {diffText ? <p className="dv-msg dv-msg--error" role="status">{diffText}</p> : null}
            <TextAreaInput name="note" label={t('fee.note')} rows={2} />
          </>
        )}
        {dueMinor === 0 ? (
          <>
            <label className="dv-check">
              <input type="checkbox" className="dv-check__input" name="noPayment" value="yes" required data-testid="fee-no-payment" />
              <span className="dv-check__label">{t('fee.noPayment.tick')}</span>
            </label>
            <FieldError name="noPayment" />
          </>
        ) : null}
        <SubmitButton size="sm" variant="primary" data-testid="save-payment">{t('fee.save')}</SubmitButton>
      </ActionForm>
    </div>
  );
}
