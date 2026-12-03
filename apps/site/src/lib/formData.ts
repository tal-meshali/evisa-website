/** Reads config-driven answers out of a posted form (the no-JavaScript path and step one). Server and tests. */
import type { Answers, AnswerValue } from '@evisa/core';
import type { PublicField } from '@evisa/countries/public';
import { joinDateParts } from '@/components/DatePartsFields';

const text = (form: FormData, name: string): string => {
  const v = form.get(name);
  return typeof v === 'string' ? v.trim() : '';
};

/** A posted date: its three parts, or YYYY-MM-DD in one value. `incomplete` is true when only some parts came. */
export function readDate(form: FormData, name: string): { iso: string | null; problem: 'incomplete' | 'invalid' | 'yearDigits' | null } {
  // The three parts win: without JavaScript the single hidden value is whatever the page was rendered with.
  const r = joinDateParts({ day: text(form, `${name}.day`), month: text(form, `${name}.month`), year: text(form, `${name}.year`) });
  if (r.state === 'ok') return { iso: r.iso, problem: null };
  const whole = text(form, name);
  if (r.state === 'empty') return { iso: /^\d{4}-\d{2}-\d{2}$/.test(whole) && form.get(`${name}.day`) === null ? whole : null, problem: null };
  return { iso: null, problem: r.state };
}

export function readAnswers(fields: readonly PublicField[], form: FormData): { answers: Answers; dateProblems: Record<string, 'incomplete' | 'invalid' | 'yearDigits'> } {
  const answers: Answers = {};
  const dateProblems: Record<string, 'incomplete' | 'invalid' | 'yearDigits'> = {};
  for (const field of fields) {
    let value: AnswerValue = null;
    if (field.type === 'date') {
      const r = readDate(form, field.key);
      value = r.iso;
      if (r.problem) dateProblems[field.key] = r.problem;
    } else if (field.type === 'boolean') {
      const raw = text(form, field.key);
      value = raw === 'true' ? true : raw === 'false' ? false : null;
    } else if (field.type === 'number') {
      const raw = text(form, field.key);
      value = raw === '' ? null : /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw;
    } else {
      const raw = text(form, field.key);
      value = raw === '' ? null : raw;
    }
    answers[field.key] = value;
  }
  return { answers, dateProblems };
}
