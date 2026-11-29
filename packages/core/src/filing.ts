/**
 * Filing planner. The government-side unit comes from the config:
 *  family (Morocco): one filing for the whole order;
 *  group (Sri Lanka): one filing per group of up to `maxGroup` travelers;
 *  person (Vietnam): one filing per traveler.
 * Each filing gets its own copy of the portal step checklist.
 */
import type { OfferedCountry, StepKind } from '@evisa/countries';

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
  let groups: string[][];
  if (unit === 'person') groups = travelerRefs.map((r) => [r]);
  else if (unit === 'group') {
    const max = config.portal.maxGroup ?? travelerRefs.length;
    groups = [];
    for (let i = 0; i < travelerRefs.length; i += max) groups.push(travelerRefs.slice(i, i + max));
  } else groups = [[...travelerRefs]];
  return groups.map((refs, position) => ({ position, unit, travelerRefs: refs, steps: planSteps(config) }));
}
