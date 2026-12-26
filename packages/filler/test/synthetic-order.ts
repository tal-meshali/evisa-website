/**
 * TEST DATA ONLY. Generates a synthetic order from a country config: every value is fake and shaped the
 * way the local mocks demand (passports "ZZ" + 7 digits, emails ending in ".test"). No real person.
 */
import type { Field, OfferedCountry } from '@evisa/countries';
import type { AnswerValue, FilingDocument, OrderData } from '../src/index';

const GIVEN = ['Alex', 'Jordan', 'River', 'Casey', 'Morgan', 'Robin', 'Sasha', 'Taylor', 'Quinn', 'Avery', 'Blake', 'Drew'];
const EXT = { jpeg: 'jpg', png: 'png', pdf: 'pdf' } as const;

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate(d);
}

const hasRule = (f: Field, name: string) => f.rules.find((r) => r.name === name);

function valueFor(f: Field, i: number, today: string, sofar: Record<string, AnswerValue>): AnswerValue {
  switch (f.key) {
    case 'surname':
      return 'Tester';
    case 'givenNames':
      return GIVEN[i % GIVEN.length] as string;
    case 'passport.number':
      return `ZZ${String(1234501 + i * 11)}`;
    case 'email':
      return 'traveler.fake@example.test';
    case 'occupation':
      return 'Tester';
  }
  switch (f.type) {
    case 'date': {
      const after = hasRule(f, 'afterField')?.params?.['field'] as string | undefined;
      const notBefore = hasRule(f, 'notBeforeField')?.params?.['field'] as string | undefined;
      if (hasRule(f, 'notFuture') && !after) return `${1980 + i}-03-1${i % 10}`; // date of birth
      if (hasRule(f, 'notFuture')) return addDays(today, -730); // issued two years ago
      if (after) return addDays(today, 2920); // expires in eight years
      if (notBefore) return addDays(String(sofar[notBefore]), 7);
      return addDays(today, 30); // arrival
    }
    case 'select':
      return f.options?.[0]?.value ?? '';
    case 'country':
      return 'ISR';
    case 'phone':
      return `+972 55-555-01${String(10 + i)}`;
    case 'email':
      return 'someone.fake@example.test';
    case 'boolean': {
      const allowed = hasRule(f, 'oneOf')?.params?.['values'] as unknown[] | undefined;
      return allowed ? (allowed[0] as boolean) : true;
    }
    case 'number':
      return 1500;
    default: {
      const max = (hasRule(f, 'maxLength')?.params?.['max'] as number | undefined) ?? 60;
      const word = f.key.split('.').pop() as string;
      return `Fake ${word} ${i + 1}`.slice(0, max);
    }
  }
}

/** Fixed "today" for unit tests, so a failure reproduces on any day. */
export const FIXED_TODAY = new Date('2026-11-29T00:00:00Z');

export interface SyntheticOptions {
  travelers: number;
  /** Leave optional fields empty. */
  skipOptional?: boolean;
  /**
   * Defaults to FIXED_TODAY. Contract tests pass the real date on purpose: the mocks check arrival and
   * expiry dates against their own clock. They print the date they used with their findings.
   */
  today?: Date;
}

export function syntheticOrder(config: OfferedCountry, opts: SyntheticOptions): OrderData {
  const today = isoDate(opts.today ?? FIXED_TODAY);
  // A value we fill in ourselves is no answer of the traveler's.
  const wanted = (f: Field) => !f.derived && (f.required || !opts.skipOptional);
  const trip: Record<string, AnswerValue> = {};
  for (const f of config.fields) if (f.level === 'trip' && wanted(f)) trip[f.key] = valueFor(f, 0, today, trip);
  const travelers = Array.from({ length: opts.travelers }, (_, i) => {
    const answers: Record<string, AnswerValue> = {};
    for (const f of config.fields) if (f.level === 'traveler' && wanted(f)) answers[f.key] = valueFor(f, i, today, answers);
    return { ref: `traveler-${i + 1}`, answers };
  });
  const documents: FilingDocument[] = travelers.flatMap((t, i) =>
    config.documents
      .filter((d) => d.sentToGovernment)
      .map((d) => ({
        travelerRef: t.ref,
        kind: d.kind,
        fileName: `DV-00000-${d.kind}-${i + 1}.${EXT[d.convertTo ?? 'jpeg']}`,
        documentId: `doc-${d.kind}-${i + 1}`,
      })),
  );
  return { trip, travelers, documents, agencyMailbox: 'Filing-DV00000@agency.example.test' };
}
