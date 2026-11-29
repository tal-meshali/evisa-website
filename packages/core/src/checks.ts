/**
 * Check functions. Shared by the browser preview and the server run stored in check_runs / check_results.
 * Every function returns `CheckResult[]`; `detail` holds codes and dates derived from rules, never an answer value.
 */
import type { OfferedCountry } from '@evisa/countries';
import { parseMrzTd3, type MrzTd3 } from './mrz';
import { compileValidator, isEmpty, isFieldActive, type RuleContext } from './rules';
import { checkApplyWindow, checkPassportValidity, isIsoDate } from './timing';
import { WELL_KNOWN_KEYS, type Answers, type CheckResult, type IsoDate } from './types';

export interface CheckDocument {
  id: string;
  kind: string;
}

export interface ApplicationCheckInput {
  config: OfferedCountry;
  travelerAnswers: Answers;
  tripAnswers?: Answers;
  today: IsoDate;
  arrivalDate?: IsoDate | null;
  exitDate?: IsoDate | null;
  /** Current (not superseded) documents of this traveler. */
  documents?: readonly CheckDocument[];
}

const norm = (s: unknown): string => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Fields a passport MRZ can confirm, with how to read them from the MRZ. */
const MRZ_FIELDS: ReadonlyArray<{ key: string; from: (m: MrzTd3) => string | null; compare?: 'name' }> = [
  { key: WELL_KNOWN_KEYS.surname, from: (m) => m.surname, compare: 'name' },
  { key: WELL_KNOWN_KEYS.givenNames, from: (m) => m.givenNames, compare: 'name' },
  { key: WELL_KNOWN_KEYS.passportNumber, from: (m) => m.passportNumber },
  { key: WELL_KNOWN_KEYS.dateOfBirth, from: (m) => m.dateOfBirth },
  { key: WELL_KNOWN_KEYS.passportExpiry, from: (m) => m.expiryDate },
  { key: WELL_KNOWN_KEYS.nationality, from: (m) => m.nationality },
];

/**
 * Compare typed answers with the passport's machine-readable zone.
 * No MRZ (or an MRZ whose check digits fail) → `unverified` ("typed by traveler"), not a failure.
 */
export function checkMrzAgainstAnswers(answers: Answers, mrzLines: string | null | undefined, opts: { currentYear?: number } = {}): CheckResult[] {
  const present = MRZ_FIELDS.filter((f) => !isEmpty(answers[f.key]));
  const parsed = mrzLines ? parseMrzTd3(mrzLines, opts) : null;
  if (!parsed || !parsed.ok || !parsed.mrz.valid) {
    const detail = !mrzLines ? 'typed_by_traveler' : 'mrz_unreadable';
    return present.map((f) => ({ fieldKey: f.key, rule: 'mrzMatch', result: 'unverified', detail }));
  }
  const mrz = parsed.mrz;
  return present.map((f) => {
    const expected = f.from(mrz);
    const typed = answers[f.key];
    // The MRZ truncates long names, so a typed name may be longer than the MRZ's.
    const same =
      expected !== null &&
      (f.compare === 'name' ? norm(typed) === norm(expected) || (norm(expected).length >= 20 && norm(typed).startsWith(norm(expected))) : norm(typed) === norm(expected));
    return { fieldKey: f.key, rule: 'mrzMatch', result: same ? 'pass' : 'fail', detail: same ? 'matches_passport' : 'differs_from_passport' } as CheckResult;
  });
}

/** Required documents present? One result per document spec (field key `document.<kind>`) and one per present document. */
export function checkDocuments(config: Pick<OfferedCountry, 'documents'>, documents: readonly CheckDocument[]): CheckResult[] {
  const out: CheckResult[] = [];
  for (const spec of config.documents) {
    const have = documents.filter((d) => d.kind === spec.kind);
    if (have.length === 0) {
      if (spec.required) out.push({ fieldKey: `document.${spec.kind}`, rule: 'documentRequired', result: 'fail', detail: 'missing' });
      continue;
    }
    // Content (photo quality, legibility) is confirmed by the agent; presence is all code can assert.
    for (const d of have) out.push({ documentId: d.id, rule: 'documentPresent', result: 'unverified', detail: 'uploaded_not_reviewed' });
  }
  return out;
}

/**
 * The full server check run for one traveler: field rules, required fields, passport validity,
 * apply window, MRZ comparison and documents.
 */
export function runApplicationChecks(input: ApplicationCheckInput): CheckResult[] {
  const { config, travelerAnswers, today } = input;
  const tripAnswers = input.tripAnswers ?? {};
  const ctx: RuleContext = { today, arrivalDate: input.arrivalDate, exitDate: input.exitDate, answers: travelerAnswers, tripAnswers };
  const validator = compileValidator(config.fields);
  const out: CheckResult[] = [];

  for (const field of config.fields) {
    const fieldCtx: RuleContext = field.level === 'trip' ? { ...ctx, answers: tripAnswers, tripAnswers } : ctx;
    if (!isFieldActive(field, fieldCtx)) continue;
    const value = field.level === 'trip' ? tripAnswers[field.key] : travelerAnswers[field.key];
    const issues = validator.validateField(field.key, value, fieldCtx);
    if (issues.length === 0) {
      if (!isEmpty(value)) out.push({ fieldKey: field.key, rule: 'fieldRules', result: 'pass', detail: 'ok' });
      continue;
    }
    for (const i of issues)
      out.push({ fieldKey: field.key, rule: i.rule, result: i.rule === 'unknownRule' ? 'unverified' : 'fail', detail: i.code });
  }

  const expiry = travelerAnswers[WELL_KNOWN_KEYS.passportExpiry];
  if (isIsoDate(expiry) && input.arrivalDate) {
    const v = checkPassportValidity(config.timing, { passportExpiry: expiry, arrivalDate: input.arrivalDate, exitDate: input.exitDate });
    out.push({
      fieldKey: WELL_KNOWN_KEYS.passportExpiry,
      rule: 'passportValidity',
      result: v.ok ? 'pass' : v.reason === 'exit_date_missing' ? 'unverified' : 'fail',
      detail: v.ok ? `valid_until_required:${v.requiredUntil}` : `${v.reason}:required_until:${v.requiredUntil}`,
    });
  }

  if (input.arrivalDate) {
    const w = checkApplyWindow(config.timing, input.arrivalDate, today);
    out.push({
      fieldKey: 'arrivalDate',
      rule: 'applyWindow',
      // Too early is not the traveler's mistake: the agent waits for the window to open.
      result: w.state === 'open' ? 'pass' : w.state === 'too_early' ? 'unverified' : 'fail',
      detail: `${w.state}:earliest:${w.earliestApplyDate}:last_safe:${w.lastSafeApplyDate}`,
    });
  }

  const mrz = travelerAnswers[WELL_KNOWN_KEYS.passportMrz];
  out.push(...checkMrzAgainstAnswers(travelerAnswers, typeof mrz === 'string' ? mrz : null, { currentYear: Number(today.slice(0, 4)) }));
  out.push(...checkDocuments(config, input.documents ?? []));
  return out;
}

/** Results that block "mark ready": failures (overrides are applied by the service layer). */
export const failures = (results: readonly CheckResult[]): CheckResult[] => results.filter((r) => r.result === 'fail');
