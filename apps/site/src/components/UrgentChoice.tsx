import type { PriceModifier } from '@evisa/core';
import { Card, Fieldset, Heading, Notice, Stack, Text } from '@evisa/ui';
import { useMessages } from '#use-messages';
import { SubmitButton } from './SubmitButton';

/**
 * Standard or urgent track on Review (Tal: urgent = the visa is filed on the government's urgent track). Shown
 * only where the government has an urgent track for the visa (`Product.urgentProduct` in the country config).
 * Urgent switches the government fee to the urgent product's and adds our urgent surcharge when an admin set
 * one. A plain form (no script needed); the server saves the choice and Review quotes again, so the fee block
 * always shows the server's own numbers. No date is promised: the government decides. Where the government
 * states a processing time for a track, it is shown as the government's statement (`lib/governmentTime.ts`).
 */
export function UrgentChoice({ orderId, urgent, adjective, surcharge, per, status, standardStated = null, urgentStated = null }: {
  orderId: string;
  urgent: boolean;
  adjective: string;
  /** The service rule's urgent modifier; null = urgent changes only the government fee. */
  surcharge: Extract<PriceModifier, { kind: 'urgent' }> | null;
  per: 'traveler' | 'order';
  status?: 'saved' | 'failed';
  /** "Published processing time: about 72 working hours on the standard track. Actual times can be longer." */
  standardStated?: string | null;
  /** "Published processing time: about 24 working hours on the urgent track. Actual times can be longer." */
  urgentStated?: string | null;
}) {
  const { t, formatMoney } = useMessages();
  const adjust = surcharge?.adjust;
  const extra = !adjust
    ? null
    : adjust.mode === 'flat'
      ? adjust.amountMinor > 0 ? t(per === 'order' ? 'urgent.urgent.hint.flat.order' : 'urgent.urgent.hint.flat', { amount: formatMoney(adjust.amountMinor, 'ILS') }) : null
      : adjust.percent > 0 ? t('urgent.urgent.hint.percent', { percent: adjust.percent }) : null;
  return (
    <Card as="section" aria-labelledby="filing-speed-title" id="filing-speed">
      <Stack gap={3}>
        <Heading level={2} look={3} id="filing-speed-title">
          {t('urgent.title')}
        </Heading>
        <Text size="sm" muted>
          {t('urgent.lead', { adjective })}
        </Text>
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
                  {standardStated ? <> <span data-testid="standard-stated">{standardStated}</span></> : null}
                </Text>
              </div>
              <div>
                <label className="dv-check">
                  <input type="radio" name="speed" value="urgent" defaultChecked={urgent} aria-describedby="speed-urgent-hint" />
                  <span>{t('urgent.urgent')}</span>
                </label>
                <Text size="sm" muted id="speed-urgent-hint" className="site-option-hint" data-testid="urgent-hint">
                  {urgentStated ? (
                    <>
                      {t('urgent.urgent.hint.stated')} <span data-testid="urgent-stated">{urgentStated}</span>
                    </>
                  ) : (
                    t('urgent.urgent.hint')
                  )}
                  {extra ? <> {extra}</> : null}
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
