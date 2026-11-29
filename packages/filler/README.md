# @evisa/filler

The library behind the back office's assist panel, and the safety schema for any future automation.

Release 1 has **no automation on a government portal**: an agent files by hand, and this package tells the
panel what to show. There is no browser driver, no runner, no saved browser profile and no live target here.
`src` does no I/O at all (a test checks its imports). The only code that opens a connection is under
`test/`, and it can only reach the local mocks on 127.0.0.1.

## Run

```bash
pnpm --filter @evisa/filler typecheck
pnpm --filter @evisa/filler test          # unit tests + contract tests against the local mocks
```

The contract tests start each mock (`/mnt/project-files/{srilanka-eta,morocco-evisa,vietnam-evisa}-mock/server.py`)
with `python3` on a free port of 127.0.0.1, in safe mode, and stop it afterwards. They **skip with a
message** when `python3` or a mock folder is missing. `EVISA_MOCKS_DIR=/other/path` points them elsewhere.

## Public API

```ts
import {
  buildAssistSheet, listEntries, AssistSheetError,      // assist panel
  planFilingSheets,                                     // split an order into filings
  applyTransform, TRANSFORM_NAMES,                      // the ten named transforms
  parseTarget, Target, assertNoForbiddenAutomation,     // target schema and static guard
  listTargets, getMockTarget,                           // localhost mock targets (LK, MA, VN)
  checkTargetAgainstConfig, mappingFindings, targetOverrides,
  type AssistSheet, type FilingData, type OrderData,
} from '@evisa/filler';
```

### `buildAssistSheet(config, filingData, opts?)`

> **Server only, and log the access.** The sheet holds passport numbers, dates of birth and addresses in
> clear text (`containsPassportData: true`). Build and render it in server code, write an `access_log`
> row for every build (`assist_view`), and never log, cache, email or store the sheet or a value from it.

Pure function: no I/O, no clock. Input is one filing:

```ts
const sheet = buildAssistSheet(getOffered('MA'), {
  trip: { 'trip.arrivalDate': '2026-12-29', 'trip.purpose': 'tourism', email: '…', /* by field key */ },
  travelers: [                                           // in filing order; the first is the lead
    { ref: 'app-1', role: 'applicant',   answers: { surname: 'Tester', 'passport.number': 'ZZ1234501', /* … */ } },
    { ref: 'app-2', role: 'beneficiary', answers: { /* … */ } },
  ],
  documents: [{ travelerRef: 'app-1', kind: 'photo', fileName: 'DV-00000-photo-1.jpg', documentId: '…' }],
  agencyMailbox: 'filing-dv00000@agency.example.test',   // the traveler's own email is never used
});
```

Roles: family = `applicant` first, then `beneficiary`; group = all `member`; person = one `applicant`.
A filing that does not fit the config's unit throws `AssistSheetError` (`code`: `noTravelers`,
`personNeedsOneTraveler`, `tooManyTravelers`, `badRoles`, `duplicateTraveler`, `notOffered`,
`badOverride`). Messages never contain answers.

Output (`AssistSheet`):

| Part | What it is |
|---|---|
| `pages[]` | Portal pages in portal order (`portal.pages`), only those that hold a field. `repeat` is `once` or `perTraveler`; `stepKey` is the portal step the page belongs to |
| `pages[].sections[]` | One per traveler on a repeated page, in filing order. `traveler` (`ref`, `role`, `index`, `displayName`) says whose it is. On a once-only page it is the lead traveler when the page needs a person's values, otherwise `null`. For a per-person filing it is always the traveler |
| `…entries[]` | In `official.order`. `key`, `officialName`, `value` (already in the portal's format), `transform`, `empty`, `required`, `sensitive`, `type`, `level`; `optionText` for selects and mapped choices; `again: true` where the portal asks for the same value a second time (`official.also`); `problem` when our value could not be put in the portal's format (then `value` is empty: do not guess) |
| `files[]` | Per traveler, one row per document the portal takes (`sentToGovernment`): `kind`, `label`, `fileName`, `documentId`, `missing`, `format`, `maxBytes`, `photo` |
| `steps[]` | The config's portal steps in order: `key`, `label`, `kind`, `byHand`, plus `pages` (sheet pages filled in this step), `usesMailbox`, `usesFiles`. Use them to interleave "now do this by hand" |
| `mailbox` | `address` (trimmed, small letters), `missing`, `portalEmailsIt`, `stepKeys` |
| `warnings[]` | Text for the agent or admin; never contains a value |
| `countryCode`, `configVersion`, `filingUnit`, `officialUrl`, `fieldsVerified`, `verifiedAt`, `travelers` | Header data |

Row states for the panel: `empty && !required` = "Leave blank"; `empty && required` = "Missing";
`problem` = "Missing" with **Report form changed**.

Example (Morocco, applicant and one beneficiary, synthetic data, shortened):

```jsonc
{
  "countryCode": "MA", "configVersion": 1, "filingUnit": "family", "fieldsVerified": false,
  "travelers": [
    { "ref": "traveler-1", "role": "applicant",   "index": 0, "displayName": "Alex Tester" },
    { "ref": "traveler-2", "role": "beneficiary", "index": 1, "displayName": "Jordan Tester" }
  ],
  "pages": [
    { "name": "Home page: \"Do I need a visa?\" check", "repeat": "once", "stepKey": "eligibilityCheck",
      "sections": [{ "traveler": { "ref": "traveler-1", "role": "applicant", "index": 0, "displayName": "Alex Tester" },
        "entries": [
          { "key": "nationality", "officialName": "Nationality (first list)", "value": "ISRAEL", "transform": "map",
            "empty": false, "required": true, "sensitive": false, "type": "country", "level": "traveler", "optionText": "ISRAEL" }
          /* … */ ] }] },
    { "name": "Eligibility (first step of the form)", "repeat": "once", "stepKey": "confirmEligibility",
      "sections": [{ "traveler": { "ref": "traveler-1", "…": "…" },
        "entries": [
          { "key": "nationality", "officialName": "Nationality [nationaliteActuel]", "value": "ISRAEL", "transform": "map",
            "optionText": "ISRAEL", "again": true, "…": "…" } ] }] },
    { "name": "Personal information", "repeat": "perTraveler", "stepKey": "personalInformation",
      "sections": [
        { "traveler": { "ref": "traveler-1", "role": "applicant", "…": "…" },
          "entries": [
            { "key": "surname", "officialName": "Surname [nom]", "value": "TESTER", "transform": "upper", "empty": false, "…": "…" },
            { "key": "dateOfBirth", "officialName": "Date of birth [dateNaissance] (dd/MM/yyyy)", "value": "10/03/1980",
              "transform": "dateDMYSlash", "sensitive": true, "…": "…" } ] },
        { "traveler": { "ref": "traveler-2", "role": "beneficiary", "…": "…" }, "entries": [ /* same fields, Jordan's values */ ] }
      ] },
    { "name": "Further information: trip", "repeat": "once", "stepKey": "furtherInformation",
      "sections": [{ "traveler": null, "entries": [ /* arrival, exit, address */ ] }] }
  ],
  "files": [
    { "traveler": { "ref": "traveler-1", "…": "…" },
      "files": [
        { "kind": "photo", "label": "Face photo", "required": true, "fileName": "DV-00000-photo-1.jpg", "documentId": "doc-photo-1",
          "missing": false, "format": "jpeg", "maxBytes": 1048576, "photo": { "widthPx": 413, "heightPx": 531, "background": "plain white" } },
        { "kind": "passportPage", "fileName": "DV-00000-passportPage-1.pdf", "format": "pdf", "…": "…" } ] }
  ],
  "steps": [
    { "position": 0, "key": "eligibilityCheck", "kind": "fill", "byHand": false, "label": "On the home page fill …",
      "pages": ["Home page: \"Do I need a visa?\" check"], "usesMailbox": false, "usesFiles": false },
    { "position": 1, "key": "enterEmail", "kind": "fill", "byHand": false, "usesMailbox": true, "…": "…" },
    { "position": 2, "key": "acceptTerms", "kind": "terms", "byHand": true, "…": "…" }
    /* … captcha, emailLink, otp, …, review, finalSubmit, payment: all byHand */
  ],
  "mailbox": { "address": "filing-dv00000@agency.example.test", "missing": false, "portalEmailsIt": true, "stepKeys": ["enterEmail", "openEmailLink"] },
  "warnings": [],
  "containsPassportData": true
}
```

`opts.overrides` (per-field format replacements) exists for the contract tests, which need the mocks'
formats. Production callers leave it out. `opts.pageTraits` replaces the built-in page facts.

### `planFilingSheets(config, order)`

Splits all travelers of an order into filings by the config's unit and `maxGroup`, and returns for each
`{ position, unit, travelerRefs, overflow, filingData }`; `filingData` goes straight into
`buildAssistSheet`.

| Unit | Result |
|---|---|
| `family` (Morocco) | One filing: first traveler `applicant`, the rest `beneficiary` |
| `group` (Sri Lanka) | Groups of up to `maxGroup` (10) members; 12 travelers become 10 + 2, both `overflow: true` |
| `person` (Vietnam) | One filing per traveler, each with only that traveler's documents |

### Transforms

`applyTransform(name, value, map?)` returns `{ value, empty, problem? }`.

| Name | Result for our value | Example |
|---|---|---|
| `none` | trimmed text | `" 12 Example St "` → `12 Example St` |
| `upper` / `lower` | capital / small letters | `Tester` → `TESTER` |
| `dateDMY` | `DD-MM-YYYY` | `1988-04-09` → `09-04-1988` |
| `dateMDY` | `MM-DD-YYYY` (Sri Lanka) | → `04-09-1988` |
| `dateYMD` | `YYYY-MM-DD` | → `1988-04-09` |
| `dateDMYSlash` | `DD/MM/YYYY` (Morocco, Vietnam) | → `09/04/1988` |
| `e164` | `+` and digits | `+972 55-555-0110` → `+972555550110`; `00972…` too |
| `digitsOnly` | digits | `ID 123-456` → `123456` |
| `map` | the portal's option text; booleans use keys `"true"` / `"false"` | `ISR` → `ISRAEL`, `false` → `No` |

Problems (value withheld): `unmappedValue`, `invalidDate` (not a real ISO date), `noCountryCode`,
`invalidPhone`, `notDigits`. `null`, `undefined` and blank text are `empty`; `false` and `0` are not.

### Target schema (`src/target-schema.ts`) and static guard (`src/forbidden.ts`)

For a later release. A target is plain data describing one portal (today: one local mock).

- Automated steps (`fill`, `upload`, `navigate`) may carry selectors, the mock's API names, per-field
  format overrides and product-driven constants.
- Hand-off steps (`captcha`, `terms`, `declaration`, `emailLink`, `otp`, `review`, `finalSubmit`,
  `payment`) are a strict shape: `key`, `kind`, `instruction`, optional `configStep` and `movedOn`.
  **No selector, click, value or script fits in one**: any other key fails validation. `movedOn` only
  observes (`nextStepReady`, `pathChanged`, `agentConfirms`).
- A target without a `finalSubmit` hand-off fails. Nothing is filled or uploaded after it.
- `allowedHosts`: a `mock` target may name `127.0.0.1` and `localhost` only; a `live` target needs https,
  no loopback host, `termsCheckedAt` and `verifiedAt`.
- `assertNoForbiddenAutomation(target)` reads every string of every automated step and throws
  `ForbiddenAutomationError` for anything that looks like a CAPTCHA, one-time code, card field,
  declaration or terms box, payment control or the final submit. No allow-list.
- `checkTargetAgainstConfig(target, config)`: an automated target step may not point at a config step
  that is done by hand; fields, products and documents must exist. `mappingFindings(target, config)`
  lists where the target's formats and fields differ from the config.

`listTargets()` returns the three mock targets (`lk-mock`, `ma-mock`, `vn-mock`). They are validated and
guarded at import. **There is no live target**, and a test fails if a registered target names a host other
than `127.0.0.1` or `localhost`.

## Tests

| File | Covers |
|---|---|
| `src/transforms.test.ts` | every transform, problems, empties, parity with the schema's list |
| `src/assist-sheet.test.ts` | page order, entry order, per-traveler sections, the three units, empty flags, problems, mailbox, files, steps, purity, overrides |
| `src/plan.test.ts` | split for family, group, person; `maxGroup` overflow |
| `src/target-schema.test.ts` | every hand kind refuses selector / click / value / script and more; missing `finalSubmit`; hosts; live rules |
| `src/forbidden.test.ts` | the guard's word rules and findings |
| `src/targets/targets.test.ts` | loopback-only hosts, schema, guard, agreement with configs |
| `src/no-io.test.ts` | `src` imports no I/O module, no browser driver, nothing from `test/` |
| `test/contract/{lk,ma,vn}.contract.test.ts` | config → sheet → target → the local mock over HTTP |

Contract tests generate a synthetic order from the config (`test/synthetic-order.ts`: passports `ZZ` + 7
digits, `.test` emails, nationality `ISR`, which all three mocks accept), build the sheet in the mock
target's format, and send the mock only values that came from the sheet or a target constant. They assert
that every field the mock requires was supplied, read the stored draft back where the mock allows it, and
print the differences between config and mock. They stop before the declaration and the final submit.
`test/mock-only/human-stand-in.ts` does, on the mock only, the few hand steps a mock demands first; see
`docs/squads/form-filler/ASSUMPTIONS.md` for the list and the findings.

## Files

`src/transforms.ts`, `assist-sheet.ts`, `plan.ts`, `page-layout.ts`, `loopback.ts`, `target-schema.ts`,
`forbidden.ts`, `target-check.ts`, `targets/{lk,ma,vn}-mock.ts`, `targets/index.ts`.
Design: `docs/squads/form-filler/DESIGN.md`. Assumptions and findings: `docs/squads/form-filler/ASSUMPTIONS.md`.
