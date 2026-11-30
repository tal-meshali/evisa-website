import { Checkbox, Heading, Text } from '@evisa/ui';
import { t } from '@/messages';

/**
 * Tal's decision 1: before paying, the traveler confirms that every detail is correct. One box, never pre-ticked.
 * `revision` is the order's details revision this page shows; the pay step records the confirmation for exactly
 * that revision and refuses if the answers changed since (lib/db `confirmDetails`).
 */
export function DetailsConfirm({ revision, problem }: { revision: number; problem: 'missing' | 'changed' | null }) {
  return (
    <section className="dv-stack" aria-labelledby="details-confirm-title">
      <Heading level={2} id="details-confirm-title">
        {t('review.details.title')}
      </Heading>
      <Text size="sm" muted>
        {t('review.details.lead')}
      </Text>
      <input type="hidden" name="detailsRevision" value={revision} />
      <div className="site-decl">
        <Checkbox name="detailsAccurate" id="details-accurate" required aria-describedby={problem ? 'details-accurate-msg' : undefined}>
          {t('review.details.confirm')}
        </Checkbox>
        {problem ? (
          <p className="dv-msg dv-msg--error" id="details-accurate-msg">
            <span>{t(problem === 'changed' ? 'review.details.changed' : 'review.details.required')}</span>
          </p>
        ) : null}
      </div>
    </section>
  );
}
