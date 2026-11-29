/**
 * What the fix page may send to the browser (review S3, DESIGN 8.12): the answers of the requested fields,
 * plus the answers a requested field's condition or rule reads (`when.field`, `params.field`), and nothing
 * else. The passport number and the date of birth are never sent: when one of them is itself requested, it
 * starts empty and the traveler types the corrected value.
 */
import type { Answers } from '@evisa/core';

/** Never sent to the browser outside the Travelers step, even when requested. */
export const NEVER_SENT_KEYS: ReadonlySet<string> = new Set(['passport.number', 'dateOfBirth']);

interface FieldLike {
  key: string;
  when?: { field: string } | undefined;
  rules?: { params?: Record<string, unknown> | undefined }[] | undefined;
}

export function fixAnswerKeys(requested: readonly FieldLike[]): Set<string> {
  const keys = new Set<string>();
  for (const f of requested) {
    keys.add(f.key);
    if (f.when?.field) keys.add(f.when.field);
    for (const r of f.rules ?? []) if (typeof r.params?.field === 'string') keys.add(r.params.field);
  }
  return keys;
}

export function fixAnswers(answers: Answers, requested: readonly FieldLike[]): Answers {
  const out: Answers = {};
  for (const key of fixAnswerKeys(requested)) {
    if (NEVER_SENT_KEYS.has(key)) {
      if (requested.some((f) => f.key === key)) out[key] = null;
      continue;
    }
    if (key in answers) out[key] = answers[key]!;
  }
  return out;
}

/** The traveler-level fields an info request asks for, from the order's config. */
export function requestedFixFields<F extends FieldLike & { level: string }>(config: { fields: readonly F[] }, items: readonly { type: string; key: string }[]): F[] {
  return config.fields.filter((f) => f.level === 'traveler' && items.some((i) => i.type === 'field' && i.key === f.key));
}
