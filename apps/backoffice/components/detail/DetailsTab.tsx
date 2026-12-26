import Link from 'next/link';
import type { ReactNode } from 'react';
import { KeyValueList, Notice, type KeyValueItem } from '@evisa/ui';
import { effectiveAnswers } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { runChecksAction } from '@/app/(app)/orders/actions';
import { checkText, formatAnswer, summarize, worstFirst } from '@/lib/detail-view';
import { kindLabel, placeFields, type DetailCtx } from '@/lib/detail-context';
import { formatInstant } from '@/lib/format';
import type { CheckResultView } from '@/lib/services';
import { t, type MessageKey } from '@/messages/en';
import { ActionForm, SubmitButton } from '../forms';
import { Hidden } from './Hidden';

type Field = OfferedCountry['fields'][number];

const RULE_NAMES: Record<string, MessageKey> = {
  applyWindow: 'check.ruleName.applyWindow', documentPresent: 'check.ruleName.documentPresent', documentRequired: 'check.ruleName.documentRequired',
  passportValidity: 'check.ruleName.passportValidity', mrzMatch: 'check.ruleName.mrzMatch',
};
/** Rule ids are code names; the agent reads words. An unknown rule keeps its id. */
const ruleName = (rule: string): string => (RULE_NAMES[rule] ? t(RULE_NAMES[rule]!) : t('check.rule', { rule }));
/** Order-level values a check can name that are not country-config fields. */
const FIELD_NAMES: Record<string, MessageKey> = { arrivalDate: 'filing.arrival' };

/**
 * Details and checks (DESIGN.md 5.3). Cards built from the country config's fields, never hard-coded. Each
 * row shows the value and the worst result of the latest check run for that field. Sensitive values are
 * shown in full here because the agent compares them with the scan; the page view is logged by the service.
 */
export function DetailsTab({ c }: { c: DetailCtx }) {
  const { d, config } = c;
  const results = d.checks?.results ?? [];
  const byField = new Map<string, CheckResultView[]>();
  for (const r of results) if (r.fieldKey) byField.set(r.fieldKey, [...(byField.get(r.fieldKey) ?? []), r]);
  const fieldKeys = new Set(config.fields.map((f) => f.key));
  const general = results.filter((r) => !r.fieldKey || !fieldKeys.has(r.fieldKey));
  const editable = d.status === 'paid' || d.status === 'filing';

  const failActions = (r: CheckResultView, f: { key: string; type: 'field' | 'document' }): ReactNode => (
    <span className="bo-kv-actions">
      {editable ? <Link className="dv-btn dv-btn--secondary dv-btn--sm" href={c.dialogHref('request-info', { item: `${f.type}:${f.key}` })}>{t('filing.requestInfo')}</Link> : null}
      {c.isAdmin
        ? <Link className="dv-btn dv-btn--ghost dv-btn--sm" href={c.dialogHref('override', { check: r.id })} data-testid="open-override">{t('check.override')}</Link>
        : <span className="bo-small bo-muted">{t('check.onlyAdmin')}</span>}
    </span>
  );

  const checkCell = (list: CheckResultView[] | undefined): { check: KeyValueItem['check']; extra: ReactNode; worst: CheckResultView | null } => {
    if (!list || list.length === 0) return { check: { result: 'none', text: t('check.none') }, extra: null, worst: null };
    const [worst, ...rest] = worstFirst(list);
    const more = rest.length ? (
      <details className="bo-more">
        <summary>{t('check.more', { n: rest.length })}</summary>
        <ul className="bo-list bo-small">{rest.map((r) => <li key={r.id}>{checkText(r)}</li>)}</ul>
      </details>
    ) : null;
    const w = worst!;
    if (w.result === 'fail' && w.override)
      return {
        worst: w, extra: null,
        check: {
          result: 'none',
          text: (
            <span className="bo-check">
              <span>{t('check.overridden.failed', { label: checkText(w) })}</span>
              <span className="bo-small">{t('check.overridden.by', { name: c.staffName(w.override.by), instant: formatInstant(w.override.at) })}</span>
              <span className="bo-small">{w.override.reason}</span>
              {more}
            </span>
          ),
        },
      };
    const text = <span className="bo-check"><span>{checkText(w)}</span>{more}</span>;
    if (w.result === 'fail') return { worst: w, extra: null, check: { result: 'fail', text } };
    if (w.result === 'pass') return { worst: w, extra: null, check: { result: 'pass', text } };
    return { worst: w, extra: null, check: { result: 'none', text } };
  };

  const rows = (fields: Field[], answers: Record<string, unknown>): KeyValueItem[] =>
    fields.map((f) => {
      const v = formatAnswer(f, answers[f.key]);
      const { check, worst } = checkCell(byField.get(f.key));
      const failing = worst && worst.result === 'fail' && !worst.override;
      return {
        key: f.key,
        label: f.label.en,
        value: v.empty ? <span className="bo-muted">{v.text}</span> : <span className={v.data ? 'dv-data bo-value' : 'bo-value'}>{v.text}</span>,
        detail: failing ? failActions(worst, { type: 'field', key: f.key }) : undefined,
        check,
      };
    });

  // What we file, including the values nobody was asked for (purpose, occupation from the age).
  const derivedCtx = { arrivalDate: d.order.arrivalDate };
  const answers = effectiveAnswers(config.fields, 'traveler', d.answers, derivedCtx);
  const tripAnswers = effectiveAnswers(config.fields, 'trip', d.tripAnswers, derivedCtx);
  const traveler = config.fields.filter((f) => f.level === 'traveler');
  const cards: Array<{ id: string; title: string; note?: string; items: KeyValueItem[] }> = [
    { id: 'identity', title: t('details.card.identity'), items: rows(traveler.filter((f) => f.scope === 'shared'), answers) },
    { id: 'country', title: t('details.card.more'), items: rows(traveler.filter((f) => f.scope === 'country'), answers) },
    { id: 'trip', title: t('details.card.trip'), note: t('details.trip.note'), items: rows(config.fields.filter((f) => f.level === 'trip'), tripAnswers) },
  ].filter((x) => x.items.length > 0);

  const sum = summarize(results);
  return (
    <div className="bo-stack bo-stack--lg">
      <div className="bo-card__head">
        <p className="bo-p bo-muted">
          {d.checks
            ? t('details.checksRun', { instant: formatInstant(d.checks.createdAt), passed: sum.passed, failed: sum.failed, unverified: sum.unverified })
            : t('details.noChecks')}
        </p>
        {d.order.paidAt ? (
          <ActionForm action={runChecksAction} className="bo-inline-form">
            <Hidden values={placeFields(c)} />
            <SubmitButton size="sm" variant="ghost">{t('details.runChecks')}</SubmitButton>
          </ActionForm>
        ) : null}
      </div>
      {d.status === 'needs_fixes' ? <Notice tone="warning">{t('details.editing')}</Notice> : null}
      {cards.map((card) => (
        <section key={card.id} className="bo-card" aria-labelledby={`card-${card.id}`}>
          <div className="bo-card__head">
            <h2 className="bo-h2" id={`card-${card.id}`}>{card.title}</h2>
            {card.note ? <span className="bo-small bo-muted">{card.note}</span> : null}
          </div>
          <KeyValueList items={card.items} />
        </section>
      ))}
      {general.length ? (
        <section className="bo-card" aria-labelledby="card-general">
          <h2 className="bo-h2" id="card-general">{t('check.general')}</h2>
          <KeyValueList
            items={worstFirst(general).map((r) => {
              const docKind = r.fieldKey?.startsWith('document.') ? r.fieldKey.slice('document.'.length) : null;
              const { check } = checkCell([r]);
              const subject = docKind ? kindLabel(docKind, config) : r.fieldKey ? (FIELD_NAMES[r.fieldKey] ? t(FIELD_NAMES[r.fieldKey]!) : r.fieldKey) : null;
              return {
                key: r.id,
                label: ruleName(r.rule),
                value: subject ? <span>{subject}</span> : <span className="bo-muted">–</span>,
                detail: r.result === 'fail' && !r.override ? failActions(r, docKind ? { type: 'document', key: docKind } : { type: 'field', key: r.fieldKey ?? '' }) : undefined,
                check,
              };
            })}
          />
        </section>
      ) : null}
    </div>
  );
}
