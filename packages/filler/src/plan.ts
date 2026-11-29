/**
 * planFilingSheets: split an order's travelers into filings, each ready for `buildAssistSheet`.
 *
 *   family (Morocco)   one file: the first traveler is the applicant, the others beneficiaries
 *   group  (Sri Lanka) one group of up to `maxGroup` members
 *   person (Vietnam)   one application, and so one sheet, per traveler
 *
 * When an order has more travelers than `maxGroup`, it is split into consecutive filings of at most
 * `maxGroup` and every resulting filing is marked `overflow`. For a family this means a second family
 * file with its own applicant: the agent has to decide who that is, so the panel should say it.
 *
 * Pure function. The database's `filings` rows stay the record of which traveler is in which filing; use
 * this where the whole order is at hand (previews, tests) or to check the rows against the config.
 */
import type { OfferedCountry } from '@evisa/countries';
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
  unit: FilingUnit;
  travelerRefs: string[];
  /** The order had more travelers than one filing takes and was split. */
  overflow: boolean;
  /** Pass to `buildAssistSheet(config, filingData)`. */
  filingData: FilingData;
}

export function planFilingSheets(config: Pick<OfferedCountry, 'portal'>, order: OrderData): PlannedFilingSheet[] {
  const { filingUnit: unit, maxGroup } = config.portal;
  const all = order.travelers;
  if (all.length === 0) return [];
  if (new Set(all.map((t) => t.ref)).size !== all.length) throw new Error('Two travelers of the order have the same ref');

  const size = unit === 'person' ? 1 : (maxGroup ?? all.length);
  const groups: OrderTraveler[][] = [];
  for (let i = 0; i < all.length; i += size) groups.push(all.slice(i, i + size));
  const overflow = unit !== 'person' && groups.length > 1;

  const roleOf = (index: number): TravelerRole =>
    unit === 'group' ? 'member' : unit === 'family' && index > 0 ? 'beneficiary' : 'applicant';

  return groups.map((group, position) => {
    const refs = group.map((t) => t.ref);
    return {
      position,
      unit,
      travelerRefs: refs,
      overflow,
      filingData: {
        trip: order.trip,
        travelers: group.map((t, index) => ({ ref: t.ref, role: roleOf(index), answers: t.answers })),
        documents: order.documents.filter((d) => refs.includes(d.travelerRef)),
        agencyMailbox: order.agencyMailbox,
      },
    };
  });
}
