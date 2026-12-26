/**
 * Validation issue -> the sentence shown under a field (DESIGN 4.5). The rules themselves are data in the
 * country config and run in @evisa/core, identically in the browser and on the server; this file only
 * chooses the words. Client-safe.
 */
import { compileValidator, isFieldActive, type Answers, type AnswerValue, type RuleContext, type ValidationIssue } from '@evisa/core';
import type { PublicField } from '@evisa/countries/public';
import { hasMessage, type Messages, type Params } from '@/messages';
import { RESERVED_KEYS } from './sections';

const CHOOSE_TYPES = new Set(['select', 'date', 'country', 'boolean']);
const CLAUSE_START = /^(where|when|how|who|what|which|why)\b/i;

/** The config label without a trailing "(optional)": the renderer adds its own (review S10). */
export function fieldLabel(m: Messages, field: Pick<PublicField, 'label'>): string {
  return m.loc(field.label).replace(/\s*\(optional\)\s*$/i, '');
}
const lower = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);

export function issueMessage(m: Messages, issue: ValidationIssue, field: PublicField, allFields: readonly PublicField[], extra: Params = {}): string {
  const { t, loc } = m;
  if (issue.message?.en) return loc(issue.message);
  const label = lower(fieldLabel(m, field));
  if (issue.rule === 'required') {
    const override = `rule.required@${field.key}`;
    if (hasMessage(override)) return t(override, { label });
    // A label written as a question or a clause ("Where you will stay") does not read after "Enter the".
    if (/\?\s*$/.test(label)) return t('rule.required.question');
    if (CLAUSE_START.test(label)) return t('rule.required.clause', { label });
    return t(CHOOSE_TYPES.has(field.type) ? 'rule.required.choose' : 'rule.required', { label });
  }
  if (issue.rule === 'type') {
    if (field.type === 'email') return t('rule.email');
    if (field.type === 'phone') return t('rule.phone');
    if (field.type === 'date') return t('form.date.invalid');
    if (field.type === 'latinText') return t('rule.latinOnly');
    return t('rule.fallback', { label });
  }
  const rule = field.rules?.find((r) => r.name === issue.rule);
  if (rule?.message?.en) return loc(rule.message);
  const key = `rule.${issue.rule}`;
  if (hasMessage(key)) {
    const params: Params = { label, ...extra };
    for (const [name, value] of Object.entries(rule?.params ?? {})) if (typeof value === 'string' || typeof value === 'number') params[name] = value;
    const otherKey = rule?.params?.field;
    if (typeof otherKey === 'string') params.other = lower(fieldLabel(m, allFields.find((f) => f.key === otherKey) ?? field));
    return t(key, params);
  }
  return t('rule.fallback', { label });
}

export interface FieldError {
  key: string;
  label: string;
  message: string;
}

/**
 * Validates the given fields of one level with core's validator and returns one message per field, in the
 * order of `fields`. Inactive (`when`) fields and the reserved keys produce nothing.
 */
export function validateFields(
  m: Messages,
  allFields: readonly PublicField[],
  fields: readonly PublicField[],
  ctx: RuleContext,
  extra: Params = {},
): FieldError[] {
  return failingFields(allFields, fields, ctx).map(({ field, issue }) => ({ key: field.key, label: fieldLabel(m, field), message: issueMessage(m, issue, field, allFields, extra) }));
}

/** The first issue of each shown field that fails, in the order of `fields`. */
function failingFields(allFields: readonly PublicField[], fields: readonly PublicField[], ctx: RuleContext): { field: PublicField; issue: ValidationIssue }[] {
  // The validator wants the schema's Field shape; the public projection only lacks `official`.
  const validator = compileValidator(allFields as never);
  const out: { field: PublicField; issue: ValidationIssue }[] = [];
  for (const field of fields) {
    if (RESERVED_KEYS.has(field.key) || !isFieldActive(field as never, ctx)) continue;
    const value = (field.level === 'trip' ? (ctx.tripAnswers ?? ctx.answers) : ctx.answers)[field.key] as AnswerValue | undefined;
    const issue = validator.validateField(field.key, value ?? null, ctx)[0];
    if (issue) out.push({ field, issue });
  }
  return out;
}

/** Number of visible fields of one traveler that are empty or failing: the "N fields left" count. */
export function fieldsLeft(allFields: readonly PublicField[], ctx: RuleContext): number {
  return failingFields(allFields, allFields.filter((f) => f.level === 'traveler'), ctx).length;
}

export function hasAnyAnswer(answers: Answers): boolean {
  return Object.entries(answers).some(([k, v]) => !RESERVED_KEYS.has(k) && v !== null && v !== '');
}

/** Dom id of a field's control: f-<applicationId or "trip">-<key with dots as dashes>. */
export function fieldId(scope: string, key: string): string {
  return `f-${scope}-${key.replace(/\./g, '-')}`;
}

/** Whether every shown field of the list passes its rules. */
export function fieldsPass(allFields: readonly PublicField[], fields: readonly PublicField[], ctx: RuleContext): boolean {
  return failingFields(allFields, fields, ctx).length === 0;
}
