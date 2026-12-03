# Form-filler: progress on review fixes (docs/reviews/form-filler.md)

Handover log. Owner: form-filler coder (taking over). Update after each step.

## Plan (decided after reading everything)
- Mock targets must change: VN `openApply` navigate step removed (it sat right before a hand-off);
  `advance`/`next` removed from LK `contact`, MA `attachments`, VN `uploads` and `trip` (each is directly
  before a hand-off); MA `enterEmail` loses its `api` (the mock's email call carries the CAPTCHA).
  New `allowedApiPaths` list on every target.
- Selector grammar: action selectors (field, confirm, constant, file, advance) = one compound
  `tag?(#id|[attr="v"])+`; watch selectors (ready/next/error) may add `.class`, `:not(.x|[attr])`
  and up to 3 descendant compounds.
- `configStep` required on every automated step (schema), automatable kind + byHand false (config check).
- Constants: no `radio`. `checkbox` field only for a boolean config field (config check).
- Word guard: decode CSS escapes, NFKD, strip marks, map đ etc., substring stems + whole-token stems,
  non-Latin letters refused, new categories `review`, `positional`, `unreadable`.
- S6: split from `@evisa/core` `planFilings`; family larger than maxGroup throws; `FilingData.split`,
  sheet `filing` block + warning.
- N2: package exports narrowed to `.` and `./targets`; mock targets no longer re-exported from index.

## Done
- Read CONTRACTS, README, DESIGN, ASSUMPTIONS, review, all src and test.
- transforms.ts (S1, S2, N1) + tests passing.
- loopback.ts `isPublicDnsName` (S4); target-schema.ts structural rules (B1); forbidden.ts rewrite (B1);
  target-check.ts (B1 item 5, S5); mock targets updated; targets/index.ts checks config at load;
  package.json exports `.` + `./targets`, index no longer re-exports targets (N2).
- assist-sheet.ts (S3, N6, `filing` block, `mailbox.problem`); plan.ts uses core `planFilings` (S6).
  `src` typechecks; tests not yet updated.

- test/mock-only: `mockRequest` denylist + declaration-body refusal (S7), localhost -> 127.0.0.1 (N3),
  stand-in errors carry status and error code only (N5); unit tests use FIXED_TODAY, contract tests pass
  the real date explicitly and print it (N8).
- Tests updated and added for every finding. typecheck OK, 11 files / 269 tests pass (contract tests ran
  against the mocks), boundaries ok, back office typecheck still OK.

- Docs: README, DESIGN, ASSUMPTIONS updated.

- Final check: typecheck OK; 11 files / 269 tests pass (contract tests ran, not skipped); boundaries ok.
  Final report sent to the commander.

## In progress
- Nothing.

## Next
- Nothing left in scope. Declined: nothing. Partial: N8 (contract tests must use the real date for the
  mocks' clock; they print it). Not built: DNS-resolution check for live hosts (no runner exists).
