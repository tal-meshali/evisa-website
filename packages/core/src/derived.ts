/**
 * Values we fill in instead of asking the traveler (`Field.derived` in the country config). Pure.
 * A saved answer always wins, so an order keeps what its traveler typed or changed on the review page.
 */
import type { Field } from '@evisa/countries';
import { ageOn, isIsoDate } from './timing';
import type { AnswerValue } from './types';

/** The two occupations we file with (Tal, 2026-12-26). They are the labels of the Morocco profession list. */
export const OCCUPATIONS = ['Employee', 'Unemployed'] as const;
export type Occupation = (typeof OCCUPATIONS)[number];
const ADULT_AGE = 18;

/** Employee from 18 on the arrival date, Unemployed under 18. Null while either date is not known. */
export function occupationByAge(dateOfBirth: unknown, arrivalDate: unknown): Occupation | null {
  if (!isIsoDate(dateOfBirth) || !isIsoDate(arrivalDate)) return null;
  return ageOn(dateOfBirth, arrivalDate) >= ADULT_AGE ? 'Employee' : 'Unemployed';
}

type Answers = Readonly<Record<string, AnswerValue | undefined>>;
const isBlank = (v: unknown): boolean => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');

/** The answers of one level with our own values added where the traveler gave none. */
export function effectiveAnswers<A extends Answers>(
  fields: readonly Pick<Field, 'key' | 'level' | 'derived'>[],
  level: Field['level'],
  answers: A,
  ctx: { arrivalDate: string | null; dateOfBirth?: unknown },
): A {
  const added: Record<string, AnswerValue> = {};
  for (const f of fields) {
    if (!f.derived || f.level !== level || !isBlank(answers[f.key])) continue;
    const value = f.derived.kind === 'constant' ? f.derived.value : occupationByAge(ctx.dateOfBirth ?? answers['dateOfBirth'], ctx.arrivalDate);
    if (value !== null) added[f.key] = value;
  }
  return Object.keys(added).length > 0 ? { ...answers, ...added } : answers;
}
