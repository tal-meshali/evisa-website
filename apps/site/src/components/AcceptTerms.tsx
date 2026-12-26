import { Checkbox, Heading, Icon, Text } from '@evisa/ui';
import type { Declaration } from '@evisa/countries';
import { useMessages } from '#use-messages';
import { LEGAL_LINKS, Rich } from './Rich';
import { TermsLink } from './TermsLink.client';

export type AcceptTermsProblem = 'missing' | 'changed' | null;
const BOX_ID = 'accept-terms';

/**
 * One box for everything the traveler has to accept before paying (Tal, 2026-12-26): that the details are correct,
 * our own declarations and the government's statements. The link in its label opens the full list; without
 * JavaScript the list stands under the box. The box is never pre-ticked. The pay step still records each statement
 * on its own, with the version and wording listed here, and the details confirmation for `revision` (it refuses if
 * the answers changed since).
 */
export function AcceptTerms({ declarations, revision, problem }: { declarations: readonly Declaration[]; revision: number; problem: AcceptTermsProblem }) {
  const { loc, t } = useMessages();
  const service = declarations.filter((d) => d.source === 'service');
  const government = declarations.filter((d) => d.source === 'government');
  const list = (items: readonly { key: string; text: string }[]) => (
    <ul className="dv-list-plain dv-stack dv-gap-3">
      {items.map((d) => (
        <li key={d.key} className="site-statement" data-statement={d.key}>
          <Icon name="check" />
          <span>{d.text}</span>
        </li>
      ))}
    </ul>
  );
  const text = (d: Declaration) => ({ key: d.key, text: loc(d.text) });
  const statements = (
    <div className="dv-stack dv-gap-5">
      <Text>{t('review.terms.intro')}</Text>
      <section className="dv-stack dv-gap-3">
        <Heading level={3}>{t('review.terms.yours')}</Heading>
        {list([{ key: 'detailsAccurate', text: t('review.details.confirm') }, ...service.map(text)])}
      </section>
      {government.length > 0 ? (
        <section className="dv-stack dv-gap-3">
          <Heading level={3}>{t('review.terms.gov')}</Heading>
          <Text size="sm" muted>
            {t('review.terms.gov.intro')}
          </Text>
          {list(government.map(text))}
        </section>
      ) : null}
      <Text size="sm">
        <Rich k="review.decl.links" tags={LEGAL_LINKS} />
      </Text>
    </div>
  );
  return (
    <div className="site-decl">
      <input type="hidden" name="detailsRevision" value={revision} />
      {declarations.map((d) => (
        <input key={d.key} type="hidden" name={`declv.${d.key}`} value={d.version} />
      ))}
      <Checkbox name="acceptTerms" id={BOX_ID} required aria-describedby={problem ? `${BOX_ID}-hint ${BOX_ID}-msg` : `${BOX_ID}-hint`}>
        <Rich
          k="review.terms.label"
          tags={{
            open: (label) => (
              <TermsLink boxId={BOX_ID} labels={{ open: label, title: t('review.terms.title'), accept: t('review.terms.accept'), close: t('review.terms.close') }}>
                {statements}
              </TermsLink>
            ),
          }}
        />
      </Checkbox>
      <Text size="sm" muted id={`${BOX_ID}-hint`} className="site-option-hint">
        {t('review.terms.hint')}
      </Text>
      {problem ? (
        <p className="dv-msg dv-msg--error" id={`${BOX_ID}-msg`}>
          <span>{t(problem === 'changed' ? 'review.details.changed' : 'review.terms.required')}</span>
        </p>
      ) : null}
      <noscript>{statements}</noscript>
    </div>
  );
}
