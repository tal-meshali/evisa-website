import { OCCUPATIONS } from '@evisa/core';
import { Select } from '@evisa/ui';
import { t } from '@/messages';
import { SubmitButton } from './SubmitButton';

/**
 * Occupation on Review (Tal, 2026-12-26): never asked, already filled in from the traveler's age, and changeable
 * here. A plain form, so it works without a script.
 */
export function OccupationRow({ orderId, applicationId, traveler, value }: { orderId: string; applicationId: string; traveler: string; value: string }) {
  const options = OCCUPATIONS.some((o) => o === value) ? OCCUPATIONS : [value, ...OCCUPATIONS];
  return (
    <>
      <span data-testid="occupation">{value}</span>
      <details className="site-occupation">
        <summary aria-label={t('review.occupation.change.aria', { name: traveler })}>{t('review.occupation.change')}</summary>
        <form method="post" action={`/apply/${orderId}/occupation`} className="dv-stack dv-gap-2">
          <input type="hidden" name="applicationId" value={applicationId} />
          <Select name="occupation" defaultValue={value} aria-label={t('review.occupation.label', { name: traveler })}>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </Select>
          <div>
            <SubmitButton variant="secondary" size="sm" tap>
              {t('review.occupation.save')}
            </SubmitButton>
          </div>
        </form>
      </details>
    </>
  );
}
