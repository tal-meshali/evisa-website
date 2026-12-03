/**
 * Portal pages: order, and what the config cannot say yet.
 *
 * ORDER comes from the config: `portal.pages` lists the portal's pages in the portal's own order. When a
 * config has no `portal.pages`, pages keep the order in which the config's fields first name them.
 *
 * Two facts are not in the country schema: whether a page is filled once per filing or again for each
 * traveler, and during which portal step the agent meets it. They are written here, per country and page
 * name, from the same local sources the configs name (`docs/squads/backend/COUNTRIES-ASSUMPTIONS.md`).
 * Like the configs, none of it was confirmed by a watched real filing. A page this table does not know
 * still appears: it repeats per traveler when a per-traveler field has its main mapping there.
 *
 * A test fails when an offered config names a page with fields that is missing here.
 */

export interface PageTraits {
  /** once = filled one time per filing; perTraveler = the portal shows it again for each traveler. */
  repeat: 'once' | 'perTraveler';
  /** The portal step (config `portal.steps[].key`) during which the agent meets this page. */
  stepKey?: string;
}

export interface PageLayout extends PageTraits {
  /** Exactly the `official.page` text the config uses. */
  name: string;
}

export const PAGE_TRAITS: Readonly<Record<string, Readonly<Record<string, PageTraits>>>> = {
  // Sri Lanka: one long form per applicant, then a pop-up question per applicant.
  LK: {
    'Application form (one page per applicant)': { repeat: 'perTraveler', stepKey: 'fillApplicants' },
    'COVID-19 vaccination question (pop-up after Next)': { repeat: 'perTraveler', stepKey: 'covidQuestion' },
  },
  // Morocco: the home-page check and the Eligibility step are done once, with the applicant's values.
  MA: {
    'Home page: "Do I need a visa?" check': { repeat: 'once', stepKey: 'eligibilityCheck' },
    'Eligibility (first step of the form)': { repeat: 'once', stepKey: 'confirmEligibility' },
    'Personal information': { repeat: 'perTraveler', stepKey: 'personalInformation' },
    'Personal information: passport': { repeat: 'perTraveler', stepKey: 'personalInformation' },
    'Further information: trip': { repeat: 'once', stepKey: 'furtherInformation' },
  },
  // Vietnam: one application per person, so nothing repeats inside a filing.
  VN: {
    'Personal information': { repeat: 'once', stepKey: 'fillForm' },
    'Requested information': { repeat: 'once', stepKey: 'fillForm' },
    Passport: { repeat: 'once', stepKey: 'fillForm' },
    Contact: { repeat: 'once', stepKey: 'fillForm' },
    Occupation: { repeat: 'once', stepKey: 'fillForm' },
    Trip: { repeat: 'once', stepKey: 'fillForm' },
    'Trip expenses': { repeat: 'once', stepKey: 'fillForm' },
  },
};

/** The part of a config the page order needs. An `OfferedCountry` fits. */
export interface LayoutSource {
  code: string;
  portal?: { pages?: readonly string[] | undefined };
  fields: ReadonlyArray<{
    level: 'traveler' | 'trip';
    official?: { page: string; also?: ReadonlyArray<{ page: string }> | undefined } | undefined;
  }>;
}

export interface ResolvedLayout {
  /** Pages that hold at least one field, in portal order. */
  pages: PageLayout[];
  /** Pages with fields that `PAGE_TRAITS` does not describe (their repeat mode was inferred). */
  undescribedPages: string[];
  /** Pages with fields that `portal.pages` does not list (placed last). Empty when the config has no list. */
  unlistedPages: string[];
}

/** The pages a config maps fields to, in portal order, with their traits. */
export function resolvePageLayout(
  config: LayoutSource,
  traits: Readonly<Record<string, PageTraits>> = PAGE_TRAITS[config.code] ?? {},
): ResolvedLayout {
  const used: string[] = [];
  const mainTravelerField = new Set<string>();
  const use = (page: string) => {
    if (!used.includes(page)) used.push(page);
  };
  for (const f of config.fields) {
    if (!f.official) continue;
    use(f.official.page);
    if (f.level === 'traveler') mainTravelerField.add(f.official.page);
    for (const a of f.official.also ?? []) use(a.page);
  }
  const listed = config.portal?.pages;
  const unlistedPages = listed ? used.filter((p) => !listed.includes(p)) : [];
  const ordered = listed ? [...listed.filter((p) => used.includes(p)), ...unlistedPages] : used;
  const undescribedPages = ordered.filter((p) => !traits[p]);
  const pages = ordered.map(
    (name): PageLayout => ({ name, ...(traits[name] ?? { repeat: mainTravelerField.has(name) ? 'perTraveler' : 'once' }) }),
  );
  return { pages, undescribedPages, unlistedPages };
}
