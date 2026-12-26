import { Checkbox } from '@evisa/ui';
import type { SpecialCategoryNotice } from '@evisa/legal';
import { useMessages } from '#use-messages';
import { FlushForm, FlushSubmit } from './FlushForm';

/**
 * Shown in place of a traveler's religion / health questions until that traveler's consent is recorded
 * (Tal's decision A). The notice text is @evisa/legal's draft, with its [LEGAL REVIEW] marker; the one box
 * is never pre-ticked. Posting it records the consent and nothing else: no answer travels with it.
 * Without JavaScript it is a plain form.
 */
export function SpecialCategoryGate({ notice, orderId, applicationId, state }: {
  notice: SpecialCategoryNotice;
  orderId: string;
  applicationId: string;
  /** `required`: posted without the tick. `failed`: the record could not be written. */
  state: 'required' | 'failed' | null;
}) {
  const { t, locale } = useMessages();
  const id = `sc-${applicationId}`;
  const msgId = `${id}-msg`;
  return (
    <section id={id} className="dv-notice dv-notice--action site-field-wide" aria-labelledby={`${id}-title`} data-testid="special-category-gate">
      <div className="dv-notice__body dv-stack dv-gap-3">
        <h3 className="dv-notice__title" id={`${id}-title`}>
          {notice.title}
        </h3>
        <p className="dv-text-xs dv-muted">{notice.items.draftNotice}</p>
        <ul className="site-notice-list">
          {[notice.items.what, notice.items.why, notice.items.use, notice.items.who, notice.items.retention, notice.items.choice, notice.items.onBehalf].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <FlushForm action={`/apply/${orderId}/travelers/consent`} className="dv-stack dv-gap-3">
          <input type="hidden" name="applicationId" value={applicationId} />
          <input type="hidden" name="lang" value={locale} />
          <Checkbox name="agree" value="yes" id={`${id}-agree`} aria-describedby={state ? msgId : undefined}>
            {notice.checkboxLabel}
          </Checkbox>
          {state ? (
            <p className="dv-msg dv-msg--error" id={msgId} role="alert">
              <span>{t(state === 'required' ? 'sc.consent.required' : 'sc.consent.failed')}</span>
            </p>
          ) : null}
          <div className="dv-cluster dv-gap-4">
            <FlushSubmit variant="secondary">{t('sc.consent.continue')}</FlushSubmit>
            <a className="dv-text-sm" href="/trips">
              {t('sc.consent.stop')}
            </a>
          </div>
        </FlushForm>
      </div>
    </section>
  );
}

/** One line above the question once the consent is recorded. */
export function SpecialCategoryRecorded({ applicationId, date }: { applicationId: string; date: string }) {
  const { t } = useMessages();
  return (
    <p className="dv-msg dv-msg--muted site-field-wide" id={`sc-${applicationId}`} role="status">
      <span>{t('sc.consent.recorded', { date })}</span>
    </p>
  );
}
