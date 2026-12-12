/**
 * Pure helpers of the detail page: check results in words, the worst result per field, answer formatting,
 * and activity entries in words. No I/O, so they are unit-tested directly.
 * Nothing here ever puts an answer value into a message other than the value cell itself.
 */
import { formatIsoDate, formatMoney } from './format';
import { t, type MessageKey } from '../messages/en';

export interface CheckLike {
  id: string; fieldKey: string | null; documentId: string | null; rule: string; result: 'pass' | 'fail' | 'unverified';
  detail: string; override: { by: string; reason: string; at: Date } | null;
}

const dateIn = (detail: string, after: string): string => {
  const m = new RegExp(`${after}:(\\d{4}-\\d{2}-\\d{2})`).exec(detail);
  return m ? formatIsoDate(m[1]!, { year: true }) : '';
};

/** The service stores codes (`differs_from_passport`), never values. This turns a code into the label the agent reads. */
export function checkText(c: Pick<CheckLike, 'rule' | 'result' | 'detail'>): string {
  const d = c.detail;
  if (d === 'matches_passport') return t('compare.match');
  if (d === 'differs_from_passport') return t('compare.mismatch');
  if (d === 'typed_by_traveler') return t('check.unverified');
  if (d === 'mrz_unreadable') return t('check.mrzUnreadable');
  if (d === 'missing') return t('docs.missing');
  if (d === 'uploaded_not_reviewed') return t('docs.notAuto');
  if (d === 'ok') return t('check.ok');
  if (d === 'required') return t('check.required');
  if (d.startsWith('valid_until_required:')) return t('check.validUntil', { date: dateIn(d, 'valid_until_required') });
  if (d.startsWith('expires_too_soon')) return t('check.expiresTooSoon', { date: dateIn(d, 'required_until') });
  if (d.startsWith('exit_date_missing')) return t('check.exitMissing');
  if (d.startsWith('open:')) return t('check.window.open');
  if (d.startsWith('too_early:')) return t('check.window.early', { date: dateIn(d, 'earliest') });
  if (c.rule === 'applyWindow') return t('check.window.late', { date: dateIn(d, 'last_safe') });
  if (c.result === 'pass') return t('check.pass');
  if (c.result === 'unverified') return t('check.unverified');
  return t('check.ruleFailed', { rule: c.rule });
}

const rank = (c: CheckLike): number => (c.result === 'fail' ? (c.override ? 1 : 0) : c.result === 'unverified' ? 2 : 3);

/** Several results for one field: the worst is shown (fail, overridden fail, unverified, pass) and the rest counted. */
export function worstFirst<T extends CheckLike>(results: readonly T[]): T[] {
  return [...results].sort((a, b) => rank(a) - rank(b));
}

export function summarize(results: readonly CheckLike[]): { passed: number; failed: number; unverified: number } {
  return {
    passed: results.filter((r) => r.result === 'pass').length,
    failed: results.filter((r) => r.result === 'fail').length,
    unverified: results.filter((r) => r.result === 'unverified').length,
  };
}

export interface FieldLike {
  key: string; type: string; sensitive?: boolean; options?: ReadonlyArray<{ value: string; label: { en: string } }>;
}

/** An answer as the agent reads it. `data` = show in mono (passport numbers, codes). */
export function formatAnswer(field: FieldLike, value: unknown): { text: string; data: boolean; empty: boolean } {
  if (value === null || value === undefined || value === '') return { text: t('details.notGiven'), data: false, empty: true };
  if (field.type === 'boolean') return { text: t(value ? 'check.yes' : 'check.no'), data: false, empty: false };
  if (field.type === 'date' && typeof value === 'string') return { text: formatIsoDate(value, { year: true }), data: false, empty: false };
  if (field.type === 'select') return { text: field.options?.find((o) => o.value === value)?.label.en ?? String(value), data: false, empty: false };
  const data = field.type === 'country' || field.type === 'phone' || /number|mrz/i.test(field.key);
  return { text: String(value), data, empty: false };
}

// ---------------------------------------------------------------- activity entries in words

export interface ActivityLike {
  source: 'activity' | 'access'; action: string; actorKind: 'traveler' | 'staff' | 'system'; actorName: string | null;
  fromStatus: string | null; toStatus: string | null; fields: string[]; meta: Record<string, unknown>;
}
export interface ActivityWords { title: string; detail: string | null; state: 'done' | 'action' }

const STATUS_KEYS = new Set(['draft', 'paid', 'needs_fixes', 'filing', 'submitted', 'in_process', 'approved', 'rejected']);
const statusWord = (s: string | null): string => (s && STATUS_KEYS.has(s) ? t(`status.${s}` as MessageKey) : (s ?? ''));
const num = (v: unknown): number => (typeof v === 'number' ? v : 0);
const text = (v: unknown): string => (typeof v === 'string' ? v : '');

/**
 * Entry text from the event type and field NAMES only (DESIGN 5.7). `labelOf` turns a field key or step key
 * into its label from the country config; unknown keys are shown as they are (they are config keys, not data).
 */
export function activityWords(e: ActivityLike, labelOf: (key: string) => string): ActivityWords {
  const who = e.actorName ?? (e.actorKind === 'system' ? t('activity.actor.system') : e.actorKind === 'traveler' ? t('activity.traveler') : t('activity.someone'));
  const fields = e.fields.map(labelOf).join(', ');
  const m = e.meta;
  const done = (title: string, detail: string | null = null): ActivityWords => ({ title, detail, state: 'done' });
  const action = (title: string, detail: string | null = null): ActivityWords => ({ title, detail, state: 'action' });
  switch (e.action) {
    case 'access.detail_view': return done(t('activity.opened', { name: who }));
    case 'access.assist_view': return done(t('activity.access.assist', { name: who }));
    case 'access.document_open': return done(t('activity.docOpened', { kind: t('docs.kind.other'), name: who }));
    case 'access.portal_upload': return done(t('activity.access.portalUpload', { name: who }));
    case 'access.passport_search': return done(t('activity.access.passportSearch', { name: who }));
    case 'access.decision_download': case 'decision.downloaded': return done(t('activity.access.decisionDownload'));
    case 'order.created': return done(t('activity.orderCreated'));
    case 'order.assigned': return done(m.assignedTo ? t('activity.assigned', { name: text(m.assignedToName) || t('activity.someone') }) : t('activity.released', { name: who }));
    case 'order.paid':
      return done(t('activity.paid', { total: formatMoney(num(m.totalMinor), 'ILS') }),
        t('activity.paid.short', { gov: formatMoney(num(m.governmentFeeMinor), 'ILS'), service: formatMoney(num(m.serviceFeeMinor), 'ILS') }));
    case 'checks.run': return (num(m.failures) > 0 ? action : done)(t('activity.checks.short', { results: num(m.results), failed: num(m.failures) }));
    case 'check.overridden': case 'checks.overridden': return action(t('activity.override', { label: fields || text(m.rule) }));
    case 'answers.saved': case 'trip_answers.saved': case 'order.trip_updated': return done(t('activity.answersSaved', { fields }));
    case 'document.registered': return done(t('activity.documentAdded', { kind: fields }));
    case 'consents.recorded': return done(t('activity.consents'));
    case 'consent.special_category': return done(t('activity.sensitiveConsent'), fields ? t('activity.fields', { fields }) : null);
    case 'info.requested': return action(t('activity.infoRequested', { items: fields }));
    case 'info.resolved': return done(t('activity.infoResolved', { items: fields || t('docs.kind.other') }));
    case 'filing.step_ticked': return done(t(m.byHand ? 'activity.stepTickedByHand' : 'activity.stepTicked', { label: labelOf(text(m.stepKey)) }));
    case 'filing.step_undone': return action(t('activity.stepUndone', { label: labelOf(text(m.stepKey)) }));
    case 'filing.gov_fee_recorded': return done(t('activity.govFee', { amount: formatMoney(num(m.amountMinor), text(m.currency) || 'USD') }));
    case 'filing.reference_set': return done(t('activity.reference'));
    case 'filing.submitted': return done(t('activity.submitted'));
    case 'decision.recorded': return done(t('activity.decision', { outcome: statusWord(text(m.outcome)) }));
    case 'filing.resubmitted': return done(t('activity.resubmitted'));
    case 'filing.in_process': return done(t('activity.inProcess'));
    case 'filing.auto_run_started': return done(t('activity.autoRun'));
    case 'filing.live_view_opened': return done(t('activity.liveOpened', { name: who }));
    case 'filing.live_view_closed': return done(t('activity.liveClosed', { name: who }));
    case 'application.auto_ready': return done(t('activity.autoReadyMove'));
    case 'application.auto_fix_request': return action(t('activity.autoFix', { items: fields }));
    case 'mailbox.government_email': return done(t('activity.govEmail', { kind: text(m.kind) }));
    case 'attention.raised': return action(t('activity.attention.raised', { kind: t(`attention.kind.${text(m.kind)}` as MessageKey) }));
    case 'attention.resolved': return done(t('activity.attention.resolved', { kind: t(`attention.kind.${text(m.kind)}` as MessageKey), name: who }));
    case 'form.change_reported': return action(t('activity.formReport'));
    case 'form.report_resolved': return done(t('activity.reportResolved'));
    case 'refund.recorded': return action(t('activity.refund', { line: text(m.kind) === 'government_fee' ? t('refund.line.gov') : t('refund.line.service'), amount: formatMoney(num(m.amountMinor), 'ILS') }));
    default:
      if (e.toStatus) return (e.toStatus === 'needs_fixes' ? action : done)(t('activity.statusChange', { from: statusWord(e.fromStatus), to: statusWord(e.toStatus) }));
      return done(t('activity.unknown', { action: e.action }), fields ? t('activity.fields', { fields }) : null);
  }
}
