# @evisa/filler

The library behind the back office's assist panel, and the safety schema for any future automation.

Release 1 has **no automation on a government portal in this package**: an agent files by hand, and this package
tells the panel what to show. Automatic filing (Morocco) lives in `@evisa/portal-runner`, started from the back
office's submission panel. There is no browser driver, no runner, no saved browser profile and no live target here.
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
**`EVISA_MOCKS_DIR` is trusted input**: the tests run whatever `server.py` sits in that folder, so point
it only at a copy of the mocks you trust.

Every test request goes through `test/mock-only/loopback-http.ts`, which refuses (before a socket is
opened) any host but 127.0.0.1 / localhost, every confirm, submit, payment, callback or decision path of
the mocks, and any JSON body that ticks a `declaration`.

## Public API

```ts
import {
  buildAssistSheet, listEntries, AssistSheetError,      // assist panel
  planFilingSheets,                                     // split an order into filings (core's planFilings + roles)
  applyTransform, TRANSFORM_NAMES,                      // the ten named transforms
  parseTarget, Target, assertNoForbiddenAutomation,     // target schema and static guard
  checkTargetAgainstConfig, mappingFindings, targetOverrides,
  isPublicDnsName, isLoopbackHost,
  type AssistSheet, type FilingData, type OrderData,
} from '@evisa/filler';
import { listTargets, getMockTarget } from '@evisa/filler/targets'; // localhost mock targets (LK, MA, VN)
```

The package exports exactly two entry points: `@evisa/filler` and `@evisa/filler/targets`. Nothing else
in `src` (tests, single files) is importable from outside.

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
`badOverride`, `travelerEmailMapped`). Messages never contain answers.

`filingData.split` (`{ position, count }`, optional) is set by `planFilingSheets` when the order was
split into several filings; pass it through.

**The traveler's own email is never on the sheet, by construction**: an override of the field `email`
(or of any trip-level email field) throws `badOverride`; a config that maps it throws
`travelerEmailMapped`; an `agencyMailbox` equal to any traveler's email is refused
(`mailbox.address: null`, `missing: true`, `problem: 'sameAsTravelerEmail'`, plus a warning).

Output (`AssistSheet`):

| Part | What it is |
|---|---|
| `pages[]` | Portal pages in portal order (`portal.pages`), only those that hold a field. `repeat` is `once` or `perTraveler`; `stepKey` is the portal step the page belongs to |
| `pages[].sections[]` | One per traveler on a repeated page, in filing order. `traveler` (`ref`, `role`, `index`, `displayName`) says whose it is. On a once-only page it is the lead traveler when the page needs a person's values, otherwise `null`. For a per-person filing it is always the traveler |
| `…entries[]` | In `official.order`. `key`, `officialName`, `value` (already in the portal's format), `transform`, `empty`, `required`, `sensitive`, `type`, `level`; `optionText` for selects and mapped choices; `again: true` where the portal asks for the same value a second time (`official.also`); `problem` when our value could not be put in the portal's format (then `value` is empty: do not guess) |
| `files[]` | Per traveler, one row per document the portal takes (`sentToGovernment`): `kind`, `label`, `fileName`, `documentId`, `missing`, `format`, `maxBytes`, `photo` |
| `steps[]` | The config's portal steps in order: `key`, `label`, `kind`, `byHand`, plus `pages` (sheet pages filled in this step), `usesMailbox`, `usesFiles`. Use them to interleave "now do this by hand" |
| `mailbox` | `address` (trimmed, small letters), `missing`, `portalEmailsIt`, `stepKeys`, `problem?: 'sameAsTravelerEmail'` |
| `filing` | `position`, `count`, `split`, `leadRef`, `applicantRef` (null for a group): where this filing sits in its order and who its applicant is |
| `travelers[]` | `ref`, `role`, `index`, `displayName`, `sensitive: true` (the name is passport data) |
| `warnings[]` | Text for the agent or admin; never contains a value. Problem warnings start with `traveler N, `; a split order gets "filing k of n" and, for a lone group member, a hint to check for an individual application |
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

Splits all travelers of an order into filings and returns for each
`{ position, count, unit, travelerRefs, overflow, filingData }`; `filingData` goes straight into
`buildAssistSheet`. **The split is `@evisa/core`'s `planFilings`** (core is the source of truth; a test
compares both for every offered config and 1 to 25 travelers). This function adds roles and per-filing data.

| Unit | Result |
|---|---|
| `family` (Morocco) | One filing: first traveler `applicant`, the rest `beneficiary`. A family larger than `maxGroup` (10 for Morocco since config v7, as many as an order takes) throws `AssistSheetError('tooManyTravelers')`: splitting a family is an open decision |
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
| `e164` | `+` and digits | `+972 55-555-0110` → `+972555550110`; `00972…` too; `+972 (0)55…` → `+97255…` |
| `digitsOnly` | a whole number already written in digits | `1500` → `1500`; `1500.50`, `1,500`, `-200`, `1e3` are `notDigits` |
| `map` | the portal's option text; booleans use keys `"true"` / `"false"` | `ISR` → `ISRAEL`, `false` → `No` |

Problems (value withheld): `unmappedValue` (also for a blank option text), `invalidDate` (not a real ISO
date), `noCountryCode`, `invalidPhone` (bad characters such as `/1`, wrong length, or a `0` right after the
country code other than a literal `(0)`), `notDigits` (anything but `^\d+$`, or a number that is not a
non-negative safe integer; nothing is ever stripped). `null`, `undefined` and blank text are `empty`;
`false` and `0` are not.

### Target schema (`src/target-schema.ts`), config check (`src/target-check.ts`) and word guard (`src/forbidden.ts`)

For a later release. A target is plain data describing one portal (today: one local mock). Nothing runs
a target in release 1.

**Hard rules (structural; a target that breaks one does not parse or does not pass the config check):**

- Hand-off steps (`captcha`, `terms`, `declaration`, `emailLink`, `otp`, `review`, `finalSubmit`,
  `payment`) are a strict shape: `key`, `kind`, `instruction`, optional `configStep` and `movedOn`. No
  selector, click, value or script fits in one. `movedOn` only observes.
- A target needs a `finalSubmit` hand-off, and **no automated step of any kind may follow it**.
- **Every automated step names a `configStep`**, and `checkTargetAgainstConfig` requires that config step
  to exist, to be `byHand: false` and to be of an automatable kind (`fill`, `upload`, `navigate`).
- **The step right before a hand-off may not be a `navigate` step or carry `advance`**: the person moves
  the page on into every hand-off.
- **`api.path` must be on the target's `allowedApiPaths`** (no `..`, no `//`, path only).
- **Selector grammar.** Action selectors (field, confirm, constant, file, `advance`) are one element named
  by `#id` or `[attr="plain value"]`, optionally after a tag. Watch selectors (`ready`, `next`, `error`)
  may add classes, one `:not(.x)` / `:not([attr])` and up to three compounds. ASCII only; no CSS escapes,
  no `:nth-*` / `:last-*` / `:first-*` / `:has`, no `*= ^= $= ~= |=`, no `text=` / `xpath=` / `>>`.
- Constants are `text` or `select` only (never a radio or checkbox); a `checkbox` field is allowed only
  for a config field of type `boolean`.
- Hosts: a `mock` target may name `127.0.0.1` and `localhost` only. A `live` target needs https, public
  DNS names only (`isPublicDnsName`: no IP literal in any notation, no `localhost` / `*.localhost`, no
  special-use suffix such as `.local`, `.internal`, `.test`, no loopback-alias domain such as
  `localtest.me`, `nip.io`, `sslip.io`), `termsCheckedAt` and `verifiedAt`, and **every hand-kind step of
  its config must be modelled by a hand-off of the same kind, in config order** (for a mock, a missing one
  is only a `handStepNotInTarget` finding).

**Word guard (second, best-effort layer).** `assertNoForbiddenAutomation(target)` reads every string of
every automated step and the API allow-list, decodes CSS escapes, normalises (NFKD, accents stripped, `đ`
folded, camelCase split, separators collapsed) and refuses stems for CAPTCHA, one-time code and emailed
link, card, declaration and terms, payment, final submit and review, in English, French and Vietnamese;
positional selectors; and text in any other script (`unreadable`). **A word list can never be complete.**
Passing the guard proves nothing on its own: **any live target also needs a person's review before use**,
against the portal's own pages, whatever the schema and the guard say.

`checkTargetAgainstConfig(target, config)` returns the hard errors above plus: fields, products and
documents must exist. `mappingFindings(target, config)` lists where the target's formats and fields
differ from the config (reports only).

`listTargets()` (from `@evisa/filler/targets`) returns the three mock targets (`lk-mock`, `ma-mock`,
`vn-mock`). They are parsed, checked against their config and guarded at import. **There is no live
target**, and a test fails if a registered target names a host other than `127.0.0.1` or `localhost`.

## Tests

| File | Covers |
|---|---|
| `src/transforms.test.ts` | every transform, problems, empties, parity with the schema's list |
| `src/assist-sheet.test.ts` | page order, entry order, per-traveler sections, the three units, empty flags, problems, mailbox, files, steps, purity, overrides |
| `src/plan.test.ts` | split for family, group, person; group overflow; family overflow refused; equality with core's `planFilings`; the sheet's `filing` block |
| `src/target-schema.test.ts` | every hand kind refuses selector / click / value / script and more; missing `finalSubmit`; nothing after it; no navigate/advance before a hand-off; API allow-list; selector grammar; constants; hosts; live public-DNS rules |
| `src/forbidden.test.ts` | every word the review listed (English, French, Vietnamese, Sinhala, escapes, positions); harmless words; every B1 reproduction refused by the structural rules or the guard |
| `src/targets/targets.test.ts` | loopback-only hosts, schema, guard, agreement with configs; checkbox rule; live hand-off coverage; `isPublicDnsName` |
| `src/no-io.test.ts` | `src` imports no I/O module (static, side-effect, dynamic, `require`, any quotes), no browser driver, nothing from `test/`; package exports |
| `test/mock-only/loopback-http.test.ts` | the test client refuses submit / confirm / pay / decide paths, declaration bodies and non-loopback hosts |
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
Progress log for handovers: `docs/squads/form-filler/PROGRESS.md`.
Design: `docs/squads/form-filler/DESIGN.md`. Assumptions and findings: `docs/squads/form-filler/ASSUMPTIONS.md`.
