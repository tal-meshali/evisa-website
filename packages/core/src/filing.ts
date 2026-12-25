/**
 * Filing planner. The government-side unit comes from the config:
 *  family (Morocco): the whole order, in filings of up to `maxGroup` consecutive travelers; the first of each
 *                    is its applicant. Without `maxGroup` (Morocco configs before v7): one filing;
 *  group (Sri Lanka): one filing per group of up to `maxGroup` travelers;
 *  person (Vietnam): one filing per traveler.
 * Each filing gets its own copy of the portal step checklist.
 */
import type { OfferedCountry, StepKind } from '@evisa/countries';

/**
 * Most travelers one order can hold. Ours, not a portal's: what a portal takes in one request is the config's
 * `portal.maxGroup`, and a larger order is filed as several requests.
 */
export const MAX_ORDER_TRAVELERS = 50;

/** The number of travelers asked for, or 1 when it is not one an order can hold. */
export const orderTravelerCount = (n: number): number => (Number.isInteger(n) && n >= 1 && n <= MAX_ORDER_TRAVELERS ? n : 1);

export interface PlannedStep {
  position: number;
  key: string;
  /** English label, copied so a later config change never alters a filing in flight. */
  label: string;
  kind: StepKind;
  byHand: boolean;
}

export interface PlannedFiling {
  position: number;
  unit: OfferedCountry['portal']['filingUnit'];
  /** Traveler refs in order; the first is the filing's lead (applicant). */
  travelerRefs: string[];
  steps: PlannedStep[];
}

export function planSteps(config: Pick<OfferedCountry, 'portal'>): PlannedStep[] {
  return config.portal.steps.map((s, position) => ({
    position,
    key: s.key,
    label: s.label.en,
    kind: s.kind,
    byHand: s.byHand,
  }));
}

export function planFilings(config: Pick<OfferedCountry, 'portal'>, travelerRefs: readonly string[]): PlannedFiling[] {
  if (travelerRefs.length === 0) return [];
  const unit = config.portal.filingUnit;
  const max = unit === 'person' ? 1 : (config.portal.maxGroup ?? travelerRefs.length);
  const groups: string[][] = [];
  for (let i = 0; i < travelerRefs.length; i += max) groups.push(travelerRefs.slice(i, i + max));
  return groups.map((refs, position) => ({ position, unit, travelerRefs: refs, steps: planSteps(config) }));
}
