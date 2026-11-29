/**
 * Named validation rules used by country config `fields[].rules`, compiled into one validator that runs
 * the same way in the browser and on the server. No Node imports, no I/O.
 *
 * Parameters are read leniently: the main parameter of a rule may be given under its documented name or
 * as `value`.
 */
import type { Field, LocalizedText, Rule } from '@evisa/countries';
import { addDays, ageOn, isIsoDate } from './timing';
import type { Answers, AnswerValue, IsoDate } from './types';

export interface RuleContext {
  /** Today's date in Asia/Jerusalem (`YYYY-MM-DD`). Supplied by the caller so the result is reproducible. */
  today: IsoDate;
  arrivalDate?: IsoDate | null;
  exitDate?: IsoDate | null;
  /** All answers of the same traveler (for cross-field rules and `when`). */
  answers: Answers;
  /** Trip-level answers, consulted when a referenced field is not in `answers`. */
  tripAnswers?: Answers;
}

/** Returns null when the value passes, otherwise a short machine code (no values inside). */
export type RuleFn = (value: AnswerValue, params: Record<string, unknown>, ctx: RuleContext) => string | null;

const str = (v: AnswerValue): string => (typeof v === 'string' ? v : v === null ? '' : String(v));
const num = (params: Record<string, unknown>, ...names: string[]): number | undefined => {
  for (const n of [...names, 'value']) {
    const v = params[n];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  }
  return undefined;
};
const refDate = (params: Record<string, unknown>, ctx: RuleContext): IsoDate | null => {
  const on = params.on;
  if (on === 'arrival') return ctx.arrivalDate ?? null;
  if (on === 'exit') return ctx.exitDate ?? null;
  return ctx.today;
};
const lookup = (ctx: RuleContext, key: unknown): AnswerValue => {
  if (typeof key !== 'string') return null;
  const v = ctx.answers[key];
  if (v !== undefined && v !== null) return v;
  if (key === 'arrivalDate' && ctx.arrivalDate) return ctx.arrivalDate;
  if (key === 'exitDate' && ctx.exitDate) return ctx.exitDate;
  return ctx.tripAnswers?.[key] ?? null;
};

const LATIN_TEXT = /^[\x20-\x7E]*$/;
const LATIN_NAME = /^[A-Za-z][A-Za-z '\-.]*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ()\-]{5,18}[0-9]$/;

export const RULES: Readonly<Record<string, RuleFn>> = {
  /** ASCII printable characters only (no Hebrew, no accented letters). */
  latinOnly: (v) => (LATIN_TEXT.test(str(v)) ? null : 'not_latin'),
  /** Latin letters, space, hyphen, apostrophe and full stop; must start with a letter. As printed in a passport. */
  latinName: (v) => (LATIN_NAME.test(str(v)) ? null : 'not_latin_name'),
  /** params: { max } */
  maxLength: (v, p) => { const n = num(p, 'max', 'length'); return n === undefined || [...str(v)].length <= n ? null : 'too_long'; },
  /** params: { min } */
  minLength: (v, p) => { const n = num(p, 'min', 'length'); return n === undefined || [...str(v).trim()].length >= n ? null : 'too_short'; },
  /** params: { length } */
  exactLength: (v, p) => { const n = num(p, 'length'); return n === undefined || [...str(v)].length === n ? null : 'wrong_length'; },
  /** params: { regex, flags? } (alias: pattern). The whole value must match. */
  pattern: (v, p) => {
    const src = typeof p.regex === 'string' ? p.regex : typeof p.pattern === 'string' ? p.pattern : typeof p.value === 'string' ? p.value : null;
    if (src === null) return null;
    const re = new RegExp(`^(?:${src.replace(/^\^/, '').replace(/\$$/, '')})$`, typeof p.flags === 'string' ? p.flags : '');
    return re.test(str(v)) ? null : 'pattern_mismatch';
  },
  digitsOnly: (v) => (/^\d+$/.test(str(v)) ? null : 'not_digits'),
  noDigits: (v) => (/\d/.test(str(v)) ? 'has_digits' : null),
  upperCase: (v) => (str(v) === str(v).toUpperCase() ? null : 'not_upper_case'),
  /** params: { values: string[] } */
  oneOf: (v, p) => (Array.isArray(p.values) && !p.values.map(String).includes(str(v)) ? 'not_allowed' : null),
  email: (v) => (EMAIL.test(str(v)) ? null : 'not_email'),
  /** International phone number: optional +, 7 to 20 digits with spaces, brackets or hyphens. */
  phone: (v) => (PHONE.test(str(v)) ? null : 'not_phone'),
  /** Passport number as printed: 6 to 9 Latin letters or digits. */
  passportNumber: (v) => (/^[A-Za-z0-9]{6,9}$/.test(str(v)) ? null : 'not_passport_number'),
  isoDate: (v) => (isIsoDate(str(v)) ? null : 'not_a_date'),
  /** Date is today or earlier. */
  notFuture: (v, _p, ctx) => (!isIsoDate(str(v)) ? 'not_a_date' : str(v) <= ctx.today ? null : 'in_future'),
  /** Date is today or later. */
  notPast: (v, _p, ctx) => (!isIsoDate(str(v)) ? 'not_a_date' : str(v) >= ctx.today ? null : 'in_past'),
  /** params: { years, on?: 'today' | 'arrival' | 'exit' }. The value is a date of birth. */
  minAgeYears: (v, p, ctx) => {
    const years = num(p, 'years', 'min'); const on = refDate(p, ctx);
    if (!isIsoDate(str(v))) return 'not_a_date';
    if (years === undefined || !on) return null;
    return ageOn(str(v), on) >= years ? null : 'too_young';
  },
  /** params: { years, on? } */
  maxAgeYears: (v, p, ctx) => {
    const years = num(p, 'years', 'max'); const on = refDate(p, ctx);
    if (!isIsoDate(str(v))) return 'not_a_date';
    if (years === undefined || !on) return null;
    return ageOn(str(v), on) <= years ? null : 'too_old';
  },
  /** params: { field }. This date is strictly after the other field's date. */
  afterField: (v, p, ctx) => { const o = lookup(ctx, p.field); return !o || !isIsoDate(str(v)) || !isIsoDate(str(o)) || str(v) > str(o) ? null : 'not_after_field'; },
  /** params: { field }. This date is the same as or after the other field's date. */
  notBeforeField: (v, p, ctx) => { const o = lookup(ctx, p.field); return !o || !isIsoDate(str(v)) || !isIsoDate(str(o)) || str(v) >= str(o) ? null : 'before_field'; },
  /** params: { field }. This date is strictly before the other field's date. */
  beforeField: (v, p, ctx) => { const o = lookup(ctx, p.field); return !o || !isIsoDate(str(v)) || !isIsoDate(str(o)) || str(v) < str(o) ? null : 'not_before_field'; },
  /** params: { days, on?: 'today' | 'arrival' | 'exit' }. Date is at least `days` days after the reference date. */
  minDaysAfter: (v, p, ctx) => {
    const days = num(p, 'days'); const on = refDate(p, ctx);
    if (!isIsoDate(str(v))) return 'not_a_date';
    if (days === undefined || !on) return null;
    return str(v) >= addDays(on, days) ? null : 'too_soon';
  },
  /** params: { days, on? }. Date is at most `days` days after the reference date. */
  maxDaysAfter: (v, p, ctx) => {
    const days = num(p, 'days'); const on = refDate(p, ctx);
    if (!isIsoDate(str(v))) return 'not_a_date';
    if (days === undefined || !on) return null;
    return str(v) <= addDays(on, days) ? null : 'too_late';
  },
  /** params: { min } */
  min: (v, p) => { const n = num(p, 'min'); return n === undefined || (Number.isFinite(Number(v)) && Number(v) >= n) ? null : 'too_small'; },
  /** params: { max } */
  max: (v, p) => { const n = num(p, 'max'); return n === undefined || (Number.isFinite(Number(v)) && Number(v) <= n) ? null : 'too_large'; },
  /** For boolean fields that must be ticked. */
  mustBeTrue: (v) => (v === true ? null : 'must_be_true'),
  /** params: { field }. Value differs from another field (e.g. emergency contact phone vs own phone). */
  differentFrom: (v, p, ctx) => { const o = lookup(ctx, p.field); return o !== null && str(o).trim().toLowerCase() === str(v).trim().toLowerCase() ? 'same_as_field' : null; },
};

export const RULE_NAMES: readonly string[] = Object.freeze(Object.keys(RULES));

export interface ValidationIssue {
  fieldKey: string;
  /** Rule name; `required`, `type` and `unknownRule` are built in. */
  rule: string;
  /** Machine code for the failure (never contains the value). */
  code: string;
  /** The rule's own message from the config, when it has one. */
  message?: LocalizedText;
}

type FieldLike = Pick<Field, 'key' | 'type' | 'required' | 'level'> & Partial<Pick<Field, 'when' | 'options' | 'rules'>>;

export const isEmpty = (v: AnswerValue | undefined): boolean => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/** Is the field asked at all, given its `when` condition? */
export function isFieldActive(field: Pick<FieldLike, 'when'>, ctx: Pick<RuleContext, 'answers' | 'tripAnswers'>): boolean {
  if (!field.when) return true;
  const other = ctx.answers[field.when.field] ?? ctx.tripAnswers?.[field.when.field] ?? null;
  return other === field.when.equals;
}

function typeIssue(field: FieldLike, v: AnswerValue): string | null {
  switch (field.type) {
    case 'boolean':
      return typeof v === 'boolean' ? null : 'not_boolean';
    case 'number':
      return typeof v === 'number' ? (Number.isFinite(v) ? null : 'not_number') : /^-?\d+(\.\d+)?$/.test(str(v)) ? null : 'not_number';
    case 'date':
      return isIsoDate(v) ? null : 'not_a_date';
    case 'email':
      return RULES.email!(v, {}, { today: '', answers: {} });
    case 'phone':
      return RULES.phone!(v, {}, { today: '', answers: {} });
    case 'latinText':
      return typeof v === 'string' && LATIN_TEXT.test(v) ? null : 'not_latin';
    case 'country':
      return typeof v === 'string' && /^[A-Z]{2,3}$/.test(v) ? null : 'not_country_code';
    case 'select':
      return typeof v === 'string' && (field.options ?? []).some((o) => o.value === v) ? null : 'not_an_option';
    default:
      return typeof v === 'string' ? null : 'not_text';
  }
}

export function validateField(field: FieldLike, value: AnswerValue | undefined, ctx: RuleContext): ValidationIssue[] {
  if (!isFieldActive(field, ctx)) return [];
  if (isEmpty(value)) return field.required ? [{ fieldKey: field.key, rule: 'required', code: 'required' }] : [];
  const v = value as AnswerValue;
  const t = typeIssue(field, v);
  if (t) return [{ fieldKey: field.key, rule: 'type', code: t }];
  const issues: ValidationIssue[] = [];
  for (const rule of field.rules ?? []) {
    const fn = RULES[rule.name];
    if (!fn) {
      issues.push({ fieldKey: field.key, rule: 'unknownRule', code: `unknown_rule:${rule.name}` });
      continue;
    }
    const code = fn(v, rule.params ?? {}, ctx);
    if (code) issues.push({ fieldKey: field.key, rule: rule.name, code, ...(rule.message ? { message: rule.message } : {}) });
  }
  return issues;
}

export interface Validator {
  /** Field keys this validator knows, in config order. */
  readonly keys: readonly string[];
  has(key: string): boolean;
  field(key: string): FieldLike | undefined;
  /** Validate one value (used while typing and on save). Unknown key → one `unknownField` issue. */
  validateField(key: string, value: AnswerValue | undefined, ctx: RuleContext): ValidationIssue[];
  /** Validate every field of the given level. */
  validate(ctx: RuleContext, level?: 'traveler' | 'trip'): ValidationIssue[];
}

/** Compile a config's fields into one validator. Throws when `strict` and a rule name is not implemented. */
export function compileValidator(fields: readonly FieldLike[], opts: { strict?: boolean } = {}): Validator {
  if (opts.strict) {
    const unknown = unknownRules(fields);
    if (unknown.length) throw new Error(`Unknown validation rule(s): ${unknown.join(', ')}`);
  }
  const byKey = new Map(fields.map((f) => [f.key, f]));
  return {
    keys: fields.map((f) => f.key),
    has: (key) => byKey.has(key),
    field: (key) => byKey.get(key),
    validateField(key, value, ctx) {
      const f = byKey.get(key);
      return f ? validateField(f, value, ctx) : [{ fieldKey: key, rule: 'unknownField', code: 'unknown_field' }];
    },
    validate(ctx, level = 'traveler') {
      const source = level === 'trip' ? (ctx.tripAnswers ?? ctx.answers) : ctx.answers;
      return fields.filter((f) => f.level === level).flatMap((f) => validateField(f, source[f.key], ctx));
    },
  };
}

/** Rule names used by the fields that @evisa/core does not implement. Country config tests should assert this is empty. */
export function unknownRules(fields: ReadonlyArray<{ rules?: Rule[] }>): string[] {
  const out = new Set<string>();
  for (const f of fields) for (const r of f.rules ?? []) if (!RULES[r.name]) out.add(r.name);
  return [...out];
}
