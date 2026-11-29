/**
 * Portal page order.
 *
 * The country schema orders fields inside a page (`official.order`) but does not order the pages, and it
 * does not say whether a page is filled once per filing or once per traveler. Until the schema carries
 * that (`portal.pages`, an additive change requested from the Backend squad), it is written here, per
 * country, from the same local sources the configs name (`docs/squads/backend/COUNTRIES-ASSUMPTIONS.md`).
 * Like the configs, none of it was confirmed by a watched real filing.
 *
 * A test fails when a config maps a field to a page that is missing here.
 */
import type { OfferedCountry } from '@evisa/countries';

export interface PageLayout {
  /** Exactly the `official.page` text the config uses. */
  name: string;
  /** once = filled one time per filing; perTraveler = the portal shows it again for each traveler. */
  repeat: 'once' | 'perTraveler';
  /** The portal step (config `portal.steps[].key`) during which the agent meets this page. */
  stepKey?: string;
}

export const PAGE_LAYOUTS: Readonly<Record<string, readonly PageLayout[]>> = {
  // Sri Lanka: one long form per applicant, then a pop-up question per applicant.
  LK: [
    { name: 'Application form (one page per applicant)', repeat: 'perTraveler', stepKey: 'fillApplicants' },
    { name: 'COVID-19 vaccination question (pop-up after Next)', repeat: 'perTraveler', stepKey: 'covidQuestion' },
  ],
  // Morocco: home-page check once (with the applicant's values), then the person pages, then the trip.
  MA: [
    { name: 'Home page: "Do I need a visa?" check', repeat: 'once', stepKey: 'eligibilityCheck' },
    { name: 'Personal information', repeat: 'perTraveler', stepKey: 'personalInformation' },
    { name: 'Personal information: passport', repeat: 'perTraveler', stepKey: 'personalInformation' },
    { name: 'Further information: trip', repeat: 'once', stepKey: 'furtherInformation' },
  ],
  // Vietnam: one application per person; section order as read from the live label keys.
  VN: [
    { name: 'Personal information', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Requested information', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Passport', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Contact', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Occupation', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Trip', repeat: 'once', stepKey: 'fillForm' },
    { name: 'Trip expenses', repeat: 'once', stepKey: 'fillForm' },
  ],
};

export interface ResolvedLayout {
  pages: PageLayout[];
  /** Pages the config uses that the layout does not know; they are placed last, in config order. */
  unknownPages: string[];
}

/** The pages a config actually maps fields to, in portal order. */
export function resolvePageLayout(
  config: Pick<OfferedCountry, 'code' | 'fields'>,
  layout: readonly PageLayout[] | undefined = PAGE_LAYOUTS[config.code],
): ResolvedLayout {
  const used: string[] = [];
  const hasTravelerField = new Map<string, boolean>();
  for (const f of config.fields) {
    if (!f.official) continue;
    if (!used.includes(f.official.page)) used.push(f.official.page);
    if (f.level === 'traveler') hasTravelerField.set(f.official.page, true);
  }
  const known = (layout ?? []).filter((p) => used.includes(p.name));
  const unknownPages = used.filter((name) => !known.some((p) => p.name === name));
  const pages: PageLayout[] = [
    ...known.map((p) => ({ ...p })),
    // Fallback for a page nobody described: it repeats when it holds anything asked per traveler.
    ...unknownPages.map((name): PageLayout => ({ name, repeat: hasTravelerField.get(name) ? 'perTraveler' : 'once' })),
  ];
  return { pages, unknownPages };
}
