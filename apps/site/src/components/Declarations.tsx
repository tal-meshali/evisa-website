import { Checkbox, Heading, Text } from '@evisa/ui';
import type { Declaration } from '@evisa/countries';
import { t } from '@/messages';
import { LEGAL_LINKS, Rich } from './Rich';

/**
 * The declarations of the order's country config (DESIGN 3.5): each statement has its own box, nothing is
 * pre-ticked, there is no "select all". The text is the config's, shown as plain text.
 */
export function Declarations({ declarations, adjective, missing }: { declarations: readonly Declaration[]; adjective: string; missing: boolean }) {
  const group = (source: 'service' | 'government') => declarations.filter((d) => d.source === source);
  const box = (d: Declaration) => (
    <div key={d.key} className="site-decl">
      <input type="hidden" name={`declv.${d.key}`} value={d.version} />
      <Checkbox name={`decl.${d.key}`} id={`decl-${d.key}`} required aria-describedby={missing ? `decl-${d.key}-msg` : undefined}>
        {d.text.en}
      </Checkbox>
      {missing ? (
        <p className="dv-msg dv-msg--error" id={`decl-${d.key}-msg`}>
          <span>{t('review.decl.required')}</span>
        </p>
      ) : null}
    </div>
  );
  const government = group('government');
  return (
    <section className="dv-stack" aria-labelledby="decl-title">
      <Heading level={2} id="decl-title">
        {t('review.decl.title')}
      </Heading>
      <Heading level={3}>{t('review.decl.service.title')}</Heading>
      {group('service').map(box)}
      {government.length > 0 ? (
        <>
          <Heading level={3}>{t('review.decl.gov.title', { adjective })}</Heading>
          <Text size="sm" muted>
            {t('review.decl.gov.intro', { adjective })}
          </Text>
          {government.map(box)}
        </>
      ) : null}
      <Text size="sm">
        <Rich k="review.decl.links" tags={LEGAL_LINKS} />
      </Text>
    </section>
  );
}
