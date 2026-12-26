/**
 * "Use another traveler's answer" on the Travelers step: which answers may be copied from another traveler of
 * the same order, and what there is to offer. Client-safe and pure.
 *
 * REUSABLE is the one list. It names keys, not countries: a config that asks the email or the stay address per
 * traveler gets the box without a change here (today every country asks those two once, on the Trip step).
 * An entry of several fields is copied whole, empty optional parts included, so two addresses never mix.
 * A country that asks only for the country of residence gets no address box: one list to pick from is enough.
 * Religion and health answers are never offered, whatever this list says.
 */
import { isFieldActive, type Answers, type AnswerValue, type RuleContext } from '@evisa/core';
import type { PublicField } from '@evisa/countries/public';
import { validateFields } from './issues';
import { asksHomeAddress } from './sections';

export type ReuseId = 'mobile' | 'email' | 'home' | 'stay';

export const REUSABLE: readonly { id: ReuseId; match: (key: string) => boolean }[] = [
  { id: 'mobile', match: (k) => k === 'mobile' },
  { id: 'email', match: (k) => k === 'email' },
  { id: 'home', match: (k) => k === 'homeAddress' || k.startsWith('home.') },
  // trip.addressInMorocco, addressInVietnam, hotel, hotel.name, stay.city ...
  { id: 'stay', match: (k) => /^(trip\.)?(addressIn[A-Z]|(hotel|stay)(\.|$))/.test(k) },
];

/** One distinct answer (or address) of other travelers. */
export interface ReuseOption {
  /** Travelers who gave it, in order. */
  names: string[];
  /** Every field of the group; null where the other traveler left an optional field empty. */
  values: Record<string, AnswerValue>;
}
export interface ReuseGroup {
  id: ReuseId;
  keys: string[];
  options: ReuseOption[];
}

const blank = (v: AnswerValue | undefined) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
export const sameValues = (keys: readonly string[], a: Answers, b: Answers) => keys.every((k) => (blank(a[k]) ? null : a[k]) === (blank(b[k]) ? null : b[k]));

/** What the other travelers' answers offer for one traveler's form. Groups with nothing to offer are left out. */
export function reuseGroups(allFields: readonly PublicField[], others: readonly { name: string; answers: Answers }[], ruleCtx: (answers: Answers) => RuleContext): ReuseGroup[] {
  const fields = allFields.filter((f) => f.level === 'traveler' && !f.specialCategory);
  return REUSABLE.flatMap(({ id, match }) => {
    const group = fields.filter((f) => match(f.key));
    if (id === 'home' && !asksHomeAddress(group)) return [];
    const keys = group.map((f) => f.key);
    const options: ReuseOption[] = [];
    for (const other of others) {
      const ctx = ruleCtx(other.answers);
      const values = Object.fromEntries(group.map((f) => [f.key, !isFieldActive(f as never, ctx) || blank(other.answers[f.key]) ? null : other.answers[f.key]!]));
      // Only a filled, valid and complete answer is worth copying: half an address would clear the rest.
      if (keys.every((k) => values[k] === null) || validateFields(allFields, group, ctx).length > 0) continue;
      const known = options.find((o) => sameValues(keys, o.values, values));
      if (known) known.names.push(other.name);
      else options.push({ names: [other.name], values });
    }
    return options.length ? [{ id, keys, options }] : [];
  });
}
