import type { PriceAdjust } from '@evisa/core';
import { Card, Fieldset, Heading, Notice, Stack, Text } from '@evisa/ui';
import { formatMoney, t } from '@/messages';
import { SubmitButton } from './SubmitButton';

/**
 * Filing speed on Review (pricing platform): shown only when the country's pricing rule has an urgent
 * modifier. A plain form (no script needed); the server saves the choice and Review quotes again, so the fee
 * block always shows the server's own numbers.
 */
export function UrgentChoice({ orderId, urgent, adjust, status }: { orderId: string; urgent: boolean; adjust: PriceAdjust; status?: 'saved' | 'failed' }) {
  const hint = adjust.mode === 'flat' ? t('urgent.urgent.hint', { amount: formatMoney(adjust.amountMinor, 'ILS') }) : t('urgent.urgent.hint.percent', { percent: adjust.percent });
  return (
    <Card as="section" aria-labelledby="filing-speed-title" id="filing-speed">
      <Stack gap={3}>
        <Heading level={2} look={3} id="filing-speed-title">
          {t('urgent.title')}
        </Heading>
        {status === 'saved' ? <Notice tone="success" role="status">{t('urgent.saved')}</Notice> : null}
        {status === 'failed' ? <Notice tone="danger" role="alert">{t('urgent.failed')}</Notice> : null}
        <form method="post" action={`/apply/${orderId}/urgent`} className="dv-stack dv-gap-3" data-testid="urgent-form">
          <Fieldset legend={t('urgent.legend')} legendStyle="label">
            <div className="dv-stack dv-gap-2">
              <div>
                <label className="dv-check">
                  <input type="radio" name="speed" value="standard" defaultChecked={!urgent} aria-describedby="speed-standard-hint" />
                  <span>{t('urgent.standard')}</span>
                </label>
                <Text size="sm" muted id="speed-standard-hint" className="site-option-hint">
                  {t('urgent.standard.hint')}
                </Text>
              </div>
              <div>
                <label className="dv-check">
                  <input type="radio" name="speed" value="urgent" defaultChecked={urgent} aria-describedby="speed-urgent-hint" />
                  <span>{t('urgent.urgent')}</span>
                </label>
                <Text size="sm" muted id="speed-urgent-hint" className="site-option-hint">
                  {hint}
                </Text>
              </div>
            </div>
          </Fieldset>
          <div>
            <SubmitButton variant="secondary" size="sm" tap>
              {t('urgent.save')}
            </SubmitButton>
          </div>
        </form>
      </Stack>
    </Card>
  );
}
