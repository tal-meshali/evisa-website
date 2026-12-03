# Form-filler squad: design for `packages/filler`

Release 1 has no automation on a government portal. An agent files by hand and the back office shows an
assist panel. This package is the library behind that panel, plus the safety schema that any later
automation must pass. Nothing here opens a browser or a network connection; the only code that talks to
anything is under `test/`, and it talks to the local mocks on 127.0.0.1.

## What is in the package

| Part | File | Purpose |
|---|---|---|
| Transforms | `src/transforms.ts` | The ten named transforms of the country schema, as pure functions |
| Assist sheet | `src/assist-sheet.ts` | `buildAssistSheet(config, filingData, opts)` |
| Filing split | `src/plan.ts` | `planFilingSheets(config, order)`: core's `planFilings` plus roles |
| Page traits | `src/page-layout.ts` | Order from `portal.pages`; "repeats per traveler" and the step of each page for LK, MA, VN |
| Target schema | `src/target-schema.ts` | Zod schema of a data-only target map; hand-off rules |
| Word guard | `src/forbidden.ts` | `assertNoForbiddenAutomation(target)`: second, best-effort net |
| Target and config | `src/target-check.ts` | Structural consistency check (hard errors) and the list of mapping differences |
| Hosts | `src/loopback.ts` | Loopback check for mocks, `isPublicDnsName` for live targets |
| Mock targets | `src/targets/*.ts` | LK, MA, VN targets for the localhost mocks only; own entry `@evisa/filler/targets` |
| Contract tests | `test/contract/*.test.ts` | Config → sheet → target → local mock over HTTP |
| Mock-only helpers | `test/mock-only/*` | Starts a mock, loopback-only HTTP client, stand-in for the person |

## Decisions

1. **The sheet is built from the config alone.** `official {page, name, order, transform, map}` in
   `@evisa/countries` is the single source for what the agent types. Targets (selectors) are a separate,
   later concern and never feed the assist panel in production.
2. **Page order comes from the config; two page facts live here for now.** `portal.pages` gives the
   order (without it, pages keep the order of first mention). The schema does not say whether a page is
   filled once or again per traveler, nor which portal step it belongs to. `src/page-layout.ts` holds both
   for the three offered countries. A test fails when a config maps a field to a page that table does not
   describe. An undescribed page is still shown (with a warning, repeat mode guessed) so a new country never
   produces an empty panel. Request to Backend: carry both facts in the schema (additive).
   `official.also` (the portal asks for the same value again) becomes an extra entry flagged `again`.
3. **Grouped by page, then by traveler.** A page that repeats has one section per traveler in filing order.
   Trip-level fields that sit on a repeated page (Sri Lanka's arrival date) are repeated in every traveler's
   section, because the agent types them again for each person. A page that is filled once but holds
   traveler-level fields (Morocco's home-page check) takes them from the lead traveler and says so.
4. **A value that cannot be transformed is never shown.** An option with no entry in the map (or a blank
   option text), a date that is not a real ISO date, a phone number without a country code: the entry gets
   `problem` and an empty `value`. The agent cannot copy a wrong value; the panel shows the row as
   "Missing" with a report button. Transforms never strip or guess: `e164` drops a trunk zero only when it
   is written `(0)` and refuses any other `0` right after the country code (whether it is a trunk prefix
   differs by country); `digitsOnly` accepts `^\d+$` and non-negative safe integers only (review S1, S2).
5. **The traveler's email is not on the sheet, by construction.** The caller passes `agencyMailbox`; the
   sheet returns it in `mailbox` with the steps that need it. A config mapping of the traveler's email
   throws `travelerEmailMapped`, an override of it throws `badOverride`, and a mailbox equal to any
   traveler's email is refused with `mailbox.problem: 'sameAsTravelerEmail'` (review S3). A rule that
   rests on today's configs alone is not a rule.
6. **Strict input.** Wrong roles, more travelers than the portal takes, or more than one traveler on a
   per-person filing throw `AssistSheetError` with a code. The panel's designed error state covers it. The
   split itself is `planFilingSheets`' job.
7. **Core decides the split.** `planFilingSheets` takes the split from `@evisa/core`'s `planFilings` (core
   is the source of truth) and adds only roles and per-filing data; a test compares both for every offered
   config and 1 to 25 travelers. Core does not split a family; when a family exceeds `maxGroup` (none does
   today) `planFilingSheets` throws rather than invent a second applicant, until that is decided. Each
   filing carries `split { position, count }`, and the sheet's `filing` block says where the filing sits
   and who its applicant is; a split order gets a warning (review S6).
8. **Target schema: a hand-off step is a different shape, not a flag.** Automated steps (`fill`, `upload`,
   `navigate`) and hand-off steps are two strict object types. A hand-off has `key`, `kind`, `instruction`,
   and an optional `movedOn`. Any other key (`selector`, `click`, `value`, `script`, `fields`, `advance` ...)
   is a schema error. `movedOn` itself carries no selector: it says "the next automated step's `ready`
   element appeared", "the path changed" or "the agent says so". A runner can therefore only watch.
9. **Safety is structural; the word list is a second net (review B1, commander's decision).** A word
   list can never be complete, so the hard rules do not depend on what a control is called:
   - every automated step names a config portal step, which must be automatable (`fill`, `upload`,
     `navigate`) and not by hand: what a step may do comes from the reviewed config, not from its words;
   - a target needs a `finalSubmit` hand-off and nothing automated may follow it (no navigate to a
     payment page either);
   - the step right before a hand-off may not navigate or press `advance`: the person moves the page on
     into every hand-off, so a program can never press the button that opens, or is, a person's step;
   - `api.path` values come from an explicit per-target `allowedApiPaths` list a reviewer reads line by line;
   - selectors follow a strict grammar (ids, names and plain attribute values; no escapes, positions or
     substring operators), so every action selector names exactly one control by one plain word;
   - constants never tick or choose (`text`/`select` only); a checkbox only for a boolean config field;
   - a live target names public DNS names only, and must hand off every hand-kind step of its config, in
     order. A mock target may only name loopback hosts. This package registers no live target.
10. **The word guard is best effort, and says so.** It decodes CSS escapes, normalises Unicode (NFKD,
    accents stripped, `đ` folded), splits camelCase, collapses separators, and refuses stems for CAPTCHA,
    one-time code and emailed link, card, declaration and terms, payment, final submit and review in
    English, French and Vietnamese, positional selectors, and any other script as unreadable. It errs
    towards refusing: a refused control is done by hand, which is always allowed. It cannot know a
    portal's own words, so passing it proves nothing: **a live target also needs a person's review
    against the portal before any use.**
11. **Targets may override the format, the config may not be bent to the mock.** The mocks' APIs take ISO
    dates and codes where the live forms take `dd/MM/yyyy` and option texts. A target field can carry an
    `override`; `buildAssistSheet(…, { overrides })` applies it and marks the entry `overridden`. Every
    override is reported as a finding by `mappingFindings()`.
12. **Contract tests cannot submit, confirm or pay.** Every request goes through one loopback-only client
    that refuses the mocks' confirm, submit, payment, callback and decision paths, and any body that ticks a
    declaration, before a socket exists. Stopping before the final submit is no longer a matter of
    discipline (review S7).
13. **Contract tests stop before the person's steps where the mock allows it.** Where a mock cannot go on
    without a CAPTCHA answer, an emailed link, or ticked terms or conditions, the code that stands in for
    the person is in `test/mock-only/human-stand-in.ts`, refuses any host that is not loopback, and is not
    importable from `src`. Vietnam's mock has one call for everything including the declaration and the
    submit; the test sends it with the declaration unticked, so the mock validates every field and refuses
    to file.

14. **Narrow package surface.** `exports` names only `.` and `./targets`; the mock targets are not
    re-exported from the root, so the back office's bundle does not carry them (review N2).

## Not built (on purpose)
No Playwright runner, no saved browser profile, no live target, no helper app, no job tokens. Selectors in
the mock targets are copied from the existing fillers' confirmed mock targets and are not exercised here.
