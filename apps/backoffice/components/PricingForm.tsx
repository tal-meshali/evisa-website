'use client';

/**
 * Edit form of a country's service-fee rule (pricing squad). Admins only; the page renders it only for them
 * and the action and the service check again. Saving needs a fresh authenticator code: the action answers
 * with the step-up form when it is older than the step-up window.
 */
import type { PriceModifier } from '@evisa/core';
import { Checkbox } from '@evisa/ui';
import { savePricingAction } from '@/app/(app)/pricing/actions';
import { adjustFormValue, GROUP_TIERS, MINOR_TIERS } from '@/lib/pricing';
import { t } from '@/messages/en';
import { Hidden } from './detail/Hidden';
import { ActionForm, SelectInput, SubmitButton, TextAreaInput, TextInput } from './forms';

function AdjustFields({ prefix, mode, value, legendId }: { prefix: string; mode: 'flat' | 'percent'; value: string; legendId: string }) {
  return (
    <>
      <SelectInput name={`${prefix}.mode`} label={t('pricing.edit.mode')} defaultValue={mode} size="sm" aria-describedby={legendId}>
        <option value="flat">{t('pricing.edit.mode.flat')}</option>
        <option value="percent">{t('pricing.edit.mode.percent')}</option>
      </SelectInput>
      <TextInput name={`${prefix}.value`} label={t('pricing.edit.value')} defaultValue={value} size="sm" inputMode="decimal" autoComplete="off" />
    </>
  );
}

export function PricingForm({ countryCode, expectedVersion, baseText, per, modifiers }: { countryCode: string; expectedVersion: number; baseText: string; per: 'traveler' | 'order'; modifiers: PriceModifier[] }) {
  const urgent = modifiers.find((m) => m.kind === 'urgent');
  const minors = modifiers.filter((m): m is Extract<PriceModifier, { kind: 'minor' }> => m.kind === 'minor').sort((a, b) => a.underAge - b.underAge);
  const groups = modifiers.filter((m): m is Extract<PriceModifier, { kind: 'group_size' }> => m.kind === 'group_size').sort((a, b) => a.minTravelers - b.minTravelers);
  const u = adjustFormValue(urgent?.adjust);
  return (
    <ActionForm action={savePricingAction} className="bo-stack bo-stack--lg" data-testid="pricing-form" reloadLabel={t('common.reload')}>
      <Hidden values={{ countryCode, expectedVersion: String(expectedVersion) }} />
      <p className="bo-p bo-muted">{t('pricing.edit.intro')}</p>
      <div className="bo-fieldrow">
        <TextInput name="base" label={t('pricing.edit.base')} defaultValue={baseText} size="sm" inputMode="decimal" autoComplete="off" required />
        <SelectInput name="per" label={t('pricing.edit.per')} defaultValue={per} size="sm">
          <option value="traveler">{t('pricing.edit.per.traveler')}</option>
          <option value="order">{t('pricing.edit.per.order')}</option>
        </SelectInput>
      </div>

      <fieldset className="bo-fieldset" data-testid="urgent-fields">
        <legend id="urgent-legend">{t('pricing.edit.urgent.legend')}</legend>
        <Checkbox name="urgent.on" defaultChecked={!!urgent} aria-describedby="urgent-hint">{t('pricing.edit.urgent.offer')}</Checkbox>
        <p className="bo-p bo-small bo-muted" id="urgent-hint">{t('pricing.edit.urgent.hint')}</p>
        <div className="bo-fieldrow">
          <AdjustFields prefix="urgent" mode={u.mode} value={u.value} legendId="urgent-legend" />
        </div>
      </fieldset>

      {Array.from({ length: MINOR_TIERS }, (_, i) => {
        const m = minors[i];
        const a = adjustFormValue(m?.adjust);
        return (
          <fieldset key={`minor${i}`} className="bo-fieldset" data-testid={`minor-tier-${i}`}>
            <legend id={`minor${i}-legend`}>{t('pricing.edit.minor.legend', { n: i + 1 })}</legend>
            <p className="bo-p bo-small bo-muted">{t('pricing.edit.minor.hint')} {t('pricing.edit.value.hint')}</p>
            <div className="bo-fieldrow">
              <TextInput name={`minor${i}.age`} label={t('pricing.edit.minor.age')} defaultValue={m ? String(m.underAge) : ''} size="sm" inputMode="numeric" autoComplete="off" />
              <AdjustFields prefix={`minor${i}`} mode={a.mode} value={a.value} legendId={`minor${i}-legend`} />
            </div>
          </fieldset>
        );
      })}

      {Array.from({ length: GROUP_TIERS }, (_, i) => {
        const g = groups[i];
        const a = adjustFormValue(g?.adjust);
        return (
          <fieldset key={`group${i}`} className="bo-fieldset" data-testid={`group-tier-${i}`}>
            <legend id={`group${i}-legend`}>{t('pricing.edit.group.legend', { n: i + 1 })}</legend>
            <p className="bo-p bo-small bo-muted">{t('pricing.edit.group.hint')} {t('pricing.edit.value.hint')}</p>
            <div className="bo-fieldrow">
              <TextInput name={`group${i}.min`} label={t('pricing.edit.group.min')} defaultValue={g ? String(g.minTravelers) : ''} size="sm" inputMode="numeric" autoComplete="off" />
              <AdjustFields prefix={`group${i}`} mode={a.mode} value={a.value} legendId={`group${i}-legend`} />
            </div>
          </fieldset>
        );
      })}

      <TextAreaInput name="note" label={t('pricing.edit.note')} hint={t('pricing.edit.note.hint')} rows={2} maxLength={500} />
      <div className="bo-row">
        <SubmitButton data-testid="save-pricing">{t('pricing.edit.save')}</SubmitButton>
      </div>
    </ActionForm>
  );
}
