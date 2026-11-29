# Form-filler squad: assumptions, findings, open items

Package: `packages/filler`. Everything below was decided or observed while building it. Nothing was read
from a website; the only network traffic was to the local mocks on 127.0.0.1 during tests.

## Assumptions made

1. **Answers are keyed by the config's field key**, flat: `{'passport.number': 'ZZ1234567'}`. Trip-level
   fields (`level: 'trip'`, which includes `phone` and `email`) are read from `filingData.trip`, the
   others from each traveler's `answers`. Calendar dates are ISO `YYYY-MM-DD` (CONTRACTS conventions).
2. **Page facts the schema lacks** (`src/page-layout.ts`): which pages repeat per traveler and which
   portal step a page belongs to. Taken from the config's own step labels and
   `COUNTRIES-ASSUMPTIONS.md`; unverified like the configs.
   - Sri Lanka: both pages repeat per member. Whether the group form really shows the long form once per
     person, and the COVID-19 question once per person, has not been seen.
   - Morocco: the home-page check and the Eligibility step are filled once with the applicant's values;
     Personal information and its passport block are listed per person (applicant, then each beneficiary);
     the trip block once. How the live portal adds family members is unverified, so beneficiaries get the
     same field list as the applicant.
   - Vietnam: nothing repeats; one sheet per traveler.
3. **Lead traveler** = first traveler of the filing. Family: first is `applicant`, others `beneficiary`.
   Group: all `member`. Person: `applicant`.
4. **Overflow.** `planFilingSheets` splits by `portal.maxGroup` for group and for family filings. Core's
   `planFilings` splits only groups. Today no family config has `maxGroup` (Morocco's was removed), so the
   two agree; if a family limit is set later, core and this package must be aligned, and someone has to
   decide who the applicant of a second family file is.
5. **e164** needs a country code in our value (`+…` or `00…`). A national number is not guessed into an
   international one: the entry is flagged `noCountryCode` and shows no value. The traveler form should
   therefore store phones with a country code.
6. **digitsOnly** on a decimal number is flagged, not rounded (Vietnam "intended expenses" is a whole
   number of dollars by assumption).
7. **Mailbox steps are recognised by the words "agency mailbox" in the step label**, because the schema
   has no per-step flag. All three configs word it that way today.
8. **`displayName`** is given names + surname as answered. It is passport data like the rest of the sheet.
9. **Mock targets' selectors** are copied from the existing fillers' confirmed `targets/mock.js`. They are
   not exercised in this release (no runner, no browser). The mocks' JSON field names in `api` are
   exercised by the contract tests.
10. **Static guard word list** is ours (CAPTCHA, one-time code, card, declaration and terms, payment,
    final submit). It errs towards refusing. "ID card" is let through as an identity document.
11. Placeholders from `packages/core/src/policy.ts`: none used.

## Contract tests: what "the person" does on the mocks

The mocks do not let a test reach the field pages without some hand steps. These are performed on the
mock only, in `test/mock-only/human-stand-in.ts`, which refuses any host but 127.0.0.1 / localhost:

| Mock | Hand step done by the stand-in | How | Where the test stops |
|---|---|---|---|
| Sri Lanka | terms | `termsAccepted: true` in the mock's "open draft" call (no helper exists) | before `/confirm` (declaration + submit). Draft stays `draft`, no reference, no email |
| Morocco | CAPTCHA | `GET /_mock/captcha/{id}` (documented helper) | |
| Morocco | emailed link | `GET /_mock/outbox` (documented helper), then the link | |
| Morocco | travel conditions | the mock's normal endpoint, all true (no helper exists; the applicant page is refused without it) | before `/submit`. Stays `draft`, no application number |
| Vietnam | CAPTCHA | `MOCK_CAPTCHA_BYPASS` (documented env) | the form is sent with the declaration **unticked**: the mock checks every field and answers 422 for the declaration only. No application is created, no email |

Two of these (Sri Lanka terms, Morocco travel conditions) use the mock's ordinary endpoint, not a test
helper, because the mock has no helper for them. Flagged here for the commander.

## Findings: config mappings against the mocks

Nothing in `packages/countries` was changed. The mocks model a simpler public flow; the configs follow the
live forms. So most differences are expected, and each is carried as an `override` in the mock target and
listed by `mappingFindings()` (printed by the contract tests).

**All three**
- Format: the mocks' APIs take ISO dates (`YYYY-MM-DD`) and codes (`F`/`M`, `ISR`, `ordinary`, `tourism`,
  `sightseeing`, port ids). The configs give the live format (`MM-DD-YYYY` or `DD/MM/YYYY`) and option
  texts (`Female`, `ISRAEL`, `ORDINARY PASSPORT`, `TOURIST`, airport names). Each test shows the mock
  refuses the live-format value.
- Field names differ and are bridged by the target (`givenNames` → `otherNames`, `sex` → `gender`,
  `trip.arrivalDate` → `intendedArrivalDate`, `passport.type` → `passportType` / `passport.kind`,
  `mobile` → `personal.phone`, `passportPage` → `passport_bio` / `passport`).
- The value that comes from the product (Sri Lanka ETA type, Morocco processing speed, Vietnam single or
  multiple entry) is not a field; targets carry it as a constant keyed by product code.

**Sri Lanka**
- The mock requires `homeAddress` (one line). The config collects it but gives it no official mapping
  (the live form takes the address in parts). The mock target supplies page and name for it.
- Config option `title: MASTER` is not accepted by the mock (`MR, MRS, MS, MISS, DR, MX`).
- Mapped in the config, no place in the mock: `mobile`, `home.*`, `trip.last14DaysCountry`,
  `trip.departureCity`, `trip.airline`, `trip.flightNumber`, the three visa questions, `covidVaccinated`,
  and the two re-enter boxes. These mappings cannot be proven here.
- The mock has a separate contact page (email twice, phone); the config puts the telephone on the
  applicant form. The mock has no CAPTCHA and no COVID-19 step.

**Morocco**
- The mock requires `passportIssuingAuthority` (free text). The config collects `passport.issuingAuthority`
  but no longer maps it; it maps `passport.issuingCountry`, which the mock does not have.
- `home.country` (country of residence) and the Eligibility step's repeated values have no place in the mock.
- The mock has 6 travel conditions; the config has 7 government declarations.
- The mock takes at most 5 companions (6 people); the config has no `maxGroup`, so nothing splits or
  warns for a larger family.
- The mock keeps one photo and one passport page per file; the config asks for both per person.
- The mock's page for a family member has four inputs, its API takes the full person.
- The mock has no General Terms box and no 6-digit emailed code; its bank page asks for a code.

**Vietnam**
- Mapped in the config, no place in the mock: `homeAddress`, `emergencyContact.*`, `company.*`,
  `trip.intendedExpensesUsd`.
- The mock's API has one call for the form, the declaration, the CAPTCHA and the submit.
- The mock also accepts PNG uploads and 2,097,152 bytes; the config says JPEG and 2,097,151.
- Port and province lists are identical in config and mock.

## Open items and requests

- **Backend (countries schema)**: add, additively, per page: "repeats per traveler" and the portal step it
  belongs to (today in `src/page-layout.ts`); and a per-step flag "types the agency mailbox" (today read
  from the label text).
- **Backend (core)**: see assumption 4. Also: `getFiling` should return `FilingData` as typed here (trip
  answers, travelers in filing order with role and answers by field key, prepared documents with
  `travelerRef`, `kind`, `fileName`, `documentId`, and `agencyMailbox`).
- **Back office**: the sheet type is `AssistSheet` in `src/assist-sheet.ts`. Rows with `problem` should be
  shown like "Missing" with **Report form changed**. Entries with `again: true` are the portal's re-enter
  boxes. `sheet.steps[].pages` and `usesMailbox` / `usesFiles` say where to interleave the by-hand markers,
  the mailbox address and the files card. The whole sheet is passport data: render on the server.
- **CONTRACTS.md**: the signature is `buildAssistSheet(config, filingData, opts?)`; `planFilingSheets`
  exists too.
- **Needs Tal**: nothing new. Decision 3 (agency mailbox) is assumed, as in the configs. Before any
  automation: terms read and one watched real filing per country, then a live target reviewed against
  this schema.
- **Not verified by anything here**: the live forms. The contract tests prove the sheet satisfies the
  mocks through the target map; they say nothing about a real portal.
