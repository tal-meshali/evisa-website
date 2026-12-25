/**
 * planFilingSheets: split an order's travelers into filings, each ready for `buildAssistSheet`.
 *
 * The SPLIT is `@evisa/core`'s `planFilings` (core is the source of truth; a test compares both). This
 * file only adds the roles and the per-filing data:
 *
 *   family (Morocco)   consecutive files of up to `maxGroup` (Morocco: 10): in each the first traveler is the
 *                      applicant, the others beneficiaries
 *   group  (Sri Lanka) consecutive groups of up to `maxGroup` members
 *   person (Vietnam)   one application, and so one sheet, per traveler
 *
 * Every filing carries `split` (its position and the number of
 * filings), which `buildAssistSheet` turns into the sheet's `filing` block and a warning.
 *
 * Pure function. The database's `filings` rows stay the record of which traveler is in which filing; use
 * this where the whole order is at hand (previews, tests) or to check the rows against the config.
 */
import type { OfferedCountry } from '@evisa/countries';
import { planFilings } from '@evisa/core';
import type { Answers, FilingData, FilingDocument, FilingUnit, TravelerRole } from './assist-sheet';

export interface OrderTraveler {
  ref: string;
  answers: Answers;
}

export interface OrderData {
  trip: Answers;
  /** Every traveler of the order, lead first. */
  travelers: readonly OrderTraveler[];
  documents: readonly FilingDocument[];
  agencyMailbox: string | null;
}

export interface PlannedFilingSheet {
  /** From 0, in the order the filings should be made. */
  position: number;
  /** Number of filings of the order. */
  count: number;
  unit: FilingUnit;
  travelerRefs: string[];
  /** A family or group order had more travelers than one filing takes and was split. Never set for person filings. */
  overflow: boolean;
  /** Pass to `buildAssistSheet(config, filingData)`. */
  filingData: FilingData;
}

const roleOf = (unit: FilingUnit, index: number): TravelerRole =>
  unit === 'group' ? 'member' : unit === 'family' && index > 0 ? 'beneficiary' : 'applicant';

export function planFilingSheets(config: Pick<OfferedCountry, 'portal'>, order: OrderData): PlannedFilingSheet[] {
  const unit = config.portal.filingUnit;
  const all = order.travelers;
  if (all.length === 0) return [];
  if (new Set(all.map((t) => t.ref)).size !== all.length) throw new Error('Two travelers of the order have the same ref');
  const byRef = new Map(all.map((t) => [t.ref, t]));

  const planned = planFilings(config, all.map((t) => t.ref));
  const count = planned.length;
  const overflow = unit !== 'person' && count > 1;

  return planned.map((p) => {
    const refs = [...p.travelerRefs];
    return {
      position: p.position,
      count,
      unit,
      travelerRefs: refs,
      overflow,
      filingData: {
        trip: order.trip,
        travelers: refs.map((ref, index) => ({ ref, role: roleOf(unit, index), answers: (byRef.get(ref) as OrderTraveler).answers })),
        documents: order.documents.filter((d) => refs.includes(d.travelerRef)),
        agencyMailbox: order.agencyMailbox,
        ...(count > 1 ? { split: { position: p.position, count } } : {}),
      },
    };
  });
}
