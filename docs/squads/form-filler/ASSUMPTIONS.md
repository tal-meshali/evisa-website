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
     the trip block once. The live portal asks every family member for the same pages as the applicant (its
     script, read 2026-12-25), so beneficiaries get the same field list.
   - Vietnam: nothing repeats; one sheet per traveler.
3. **Lead traveler** = first traveler of the filing. Family: first is `applicant`, others `beneficiary`.
   Group: all `member`. Person: `applicant`.
4. **Overflow.** The split is core's `planFilings` (groups split by `maxGroup`; families never split). A
   family larger than `maxGroup` makes `planFilingSheets` throw: who the applicant of a second family file
   would be is an **open decision (needs Tal)**. Morocco has `maxGroup: 10` since config v7
   (the portal's own limit, from its script) and an order takes at most 10 travelers, so nothing throws; the
   Morocco mock takes at most 6 people per file.
   A one-member group left by a split gets a warning to check whether the portal wants an individual
   application; whether Sri Lanka's group form accepts one member is unverified.
5. **e164** needs a country code in our value (`+…` or `00…`). A national number is not guessed into an
   international one (`noCountryCode`). The country code's length comes from the E.164 code table (1 and 7
   are one digit, a fixed list two digits, all others three). A `0` right after the country code is a
   problem unless written `(0)`: in Israel and the UK it is a trunk prefix, but in Italy, San Marino and
   Côte d'Ivoire it is part of the number, so it is never guessed. An Italian landline therefore shows as
   a problem; the agent asks. Extensions and alternatives (`/1`, `ext`) are refused.
6. **digitsOnly** accepts only a whole number written with digits (`^\d+$`) or a non-negative safe
   integer. Thousands separators (`1,500`, `1 500`) are refused too: in some locales `1,500` is one and a
   half. Vietnam's "intended expenses" is a whole number of dollars by assumption.
7. **Mailbox steps are recognised by the words "agency mailbox" in the step label**, because the schema
   has no per-step flag. All three configs word it that way today.
8. **`displayName`** is given names + surname as answered. It is passport data like the rest of the sheet
   and carries `sensitive: true`.
8a. **The traveler's own email** is the field `email` and any trip-level field of type `email`. A
   traveler-level email field (an emergency contact's address, say) could legitimately be on a form and is
   not blocked. The mailbox is compared with every email-typed answer of the filing.
8b. **`upper`** uses JavaScript's full Unicode upper case: `Straße` becomes `STRASSE`, `Zoë` stays `ZOË`.
   Whether each portal accepts `ß`-expansion and accented capitals is unverified (review N7); passports'
   own Latin transcription (the MRZ name) is the safer source and is a question for Backend.
9. **Mock targets' selectors** are copied from the existing fillers' confirmed `targets/mock.js`. They are
   not exercised in this release (no runner, no browser). The mocks' JSON field names in `api` are
   exercised by the contract tests.
10. **Word guard** (best effort, second layer). Stems are ours, for English, French and Vietnamese; any
    other script is refused as unreadable. Narrow exceptions so ordinary fields pass: "ID card" (identity
    document), `confirmEmail`-style re-enter boxes, `postal/country/zip code`, `expiry` next to passport or
    document words, French `pays` (country), `validFrom`/`validTo`, the `autocomplete` attribute name.
    The real protection is structural (DESIGN decision 9) plus a person's review of any live target.
10a. **Structural rules and the mock targets.** To meet "the person moves the page on into every
    hand-off", the mock targets lost a few automated actions: VN `openApply` (startUrl is that page), the
    `advance` of LK `contact`, MA `attachments`, VN `uploads` and `trip`, and MA `enterEmail`'s API call
    (the mock's email call carries the CAPTCHA answer). The contract tests never used those.
10b. **Live hosts.** `isPublicDnsName` makes no DNS lookup: a public-looking name can still resolve to a
    private address. Before any runner exists it must also resolve and refuse private addresses at
    connect time (not built: there is no runner).
11. Placeholders from `packages/core/src/policy.ts`: none used.

12. **Test dates.** Unit tests use a fixed today (2026-11-29). Contract tests use the real date, because
    the mocks check arrival and expiry dates against their own clock; the date is printed with the
    findings (review N8, partly).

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
- The mock takes at most 5 companions (6 people); the config and the live portal take 10, so a family
  of 7 to 10 cannot be tried on the mock.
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
  New since the review: show `sheet.mailbox` (with `problem: 'sameAsTravelerEmail'` as a blocking
  "mailbox missing") rather than the raw environment value; show `sheet.filing` ("filing k of n",
  applicant) and `sheet.warnings`; pass `split` through when building `FilingData` from a split order;
  handle `AssistSheetError` codes `travelerEmailMapped` and (from `planFilingSheets`) `tooManyTravelers`.
  The mock targets moved to `@evisa/filler/targets`.
- **Backend (countries / traveler form)**: store phones as `+<country code><national number without the
  trunk 0>` and number answers as numbers (review S1, S2), so transforms rarely see refused shapes.
- **CONTRACTS.md**: the signature is `buildAssistSheet(config, filingData, opts?)`; `planFilingSheets`
  exists too.
- **Needs Tal**: who is the applicant of a second family file if a family limit is ever set (assumption 4). Decision 3 (agency mailbox) is assumed, as in the configs. Before any
  automation: terms read and one watched real filing per country, then a live target reviewed against
  this schema.
- **Not verified by anything here**: the live forms. The contract tests prove the sheet satisfies the
  mocks through the target map; they say nothing about a real portal.
