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
| Filing split | `src/plan.ts` | `planFilingSheets(config, order)` |
| Page traits | `src/page-layout.ts` | Order from `portal.pages`; "repeats per traveler" and the step of each page for LK, MA, VN |
| Target schema | `src/target-schema.ts` | Zod schema of a data-only target map; hand-off rules |
| Static guard | `src/forbidden.ts` | `assertNoForbiddenAutomation(target)` |
| Target and config | `src/target-check.ts` | Consistency check and the list of mapping differences |
| Mock targets | `src/targets/*.ts` | LK, MA, VN targets for the localhost mocks only |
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
4. **A value that cannot be transformed is never shown.** An option with no entry in the map, a date that is
   not a real ISO date, a phone number without a country code: the entry gets `problem` and an empty
   `value`. The agent cannot copy a wrong value; the panel shows the row as "Missing" with a report button.
5. **The traveler's email is not on the sheet.** The caller passes `agencyMailbox`; the sheet returns it in
   `mailbox` with the steps that need it. A test checks the traveler's own address appears nowhere in the
   output.
6. **Strict input.** Wrong roles, more travelers than the portal takes, or more than one traveler on a
   per-person filing throw `AssistSheetError` with a code. The panel's designed error state covers it. The
   split itself is `planFilingSheets`' job.
7. **No dependency on `@evisa/core` in code.** Core was being written in parallel. `planFilingSheets`
   overlaps with core's `planFilings` and differs in one case (see ASSUMPTIONS, item 4).
8. **Target schema: a hand-off step is a different shape, not a flag.** Automated steps (`fill`, `upload`,
   `navigate`) and hand-off steps are two strict object types. A hand-off has `key`, `kind`, `instruction`,
   and an optional `movedOn`. Any other key (`selector`, `click`, `value`, `script`, `fields`, `advance` ...)
   is a schema error. `movedOn` itself carries no selector: it says "the next automated step's `ready`
   element appeared", "the path changed" or "the agent says so". A runner can therefore only watch.
9. **Other schema rules.** A target needs a `finalSubmit` hand-off; nothing is filled or uploaded after it;
   `startUrl` must be on `allowedHosts`; a `mock` target may only name loopback hosts; a `live` target may
   not name one and needs the dates the terms were read and a real filing was watched. This package
   registers no live target, and a test asserts every registered host is loopback.
10. **Static guard is deliberately blunt.** It reads every string in every automated step and refuses words
    that look like a CAPTCHA, one-time code, card, declaration or terms control, a payment control, or the
    final submit. It errs towards refusing: a refused control is done by hand, which is always allowed.
11. **Targets may override the format, the config may not be bent to the mock.** The mocks' APIs take ISO
    dates and codes where the live forms take `dd/MM/yyyy` and option texts. A target field can carry an
    `override`; `buildAssistSheet(…, { overrides })` applies it and marks the entry `overridden`. Every
    override is reported as a finding by `mappingFindings()`.
12. **Contract tests stop before the person's steps where the mock allows it.** Where a mock cannot go on
    without a CAPTCHA answer, an emailed link, or ticked terms or conditions, the code that stands in for
    the person is in `test/mock-only/human-stand-in.ts`, refuses any host that is not loopback, and is not
    importable from `src`. Vietnam's mock has one call for everything including the declaration and the
    submit; the test sends it with the declaration unticked, so the mock validates every field and refuses
    to file.

## Not built (on purpose)
No Playwright runner, no saved browser profile, no live target, no helper app, no job tokens. Selectors in
the mock targets are copied from the existing fillers' confirmed mock targets and are not exercised here.
