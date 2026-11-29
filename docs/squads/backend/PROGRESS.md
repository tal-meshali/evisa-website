# Backend review fixes: progress

Owner: Backend core coder (second agent; took over from a coder cut off mid-task).
Review: `docs/reviews/backend.md`. Decisions: commander's brief (fix B1-B4, S1-S11, cheap nits; regression test per finding).

## Status: DONE (all four commands pass; db suite runs as the app role)
- `pnpm --filter @evisa/core typecheck` pass; `test` 8 files, 133 tests pass.
- `pnpm --filter @evisa/db typecheck` pass; `test` 4 files, 100 tests pass (schema 28, services 34, realConfigs 9, review 29).

## State found at takeover
Previous coder (snapshot commit d9d489b) had written most source fixes: core (S7 redaction, N2, `returnToDraft`,
`checks_stale`, invalid mfa date), `0004_review.sql` (B1 order_lines delete guard + default privileges, B2/S9
status guard, S2 unmatched payments, B4 gov_reference_hmac, S9 answers guard), `toServiceError`/`guarded` (B4),
versioned `CountryResolver` + `configFor` (B3), mfa max age (S10), service changes for B2, S1-S8, S11, N3-N8, N11.
Tests had not been updated; the db suite did not load.

## Done by this agent
- `testing.ts`: db handle connects as login role `evisa_app_test` (member of evisa_app); `owner` pool,
  `ownerConnectionString`, `appRole`; staff actors' `mfaVerifiedAt` reads the test clock.
- `ensureRuntimeRole` retries on the cross-database role race; `migrateFromEnv()`; seed runs as the owner
  (`DATABASE_ADMIN_URL`) with `devCountries(versionedCountries)`.
- schema.test under the app role + B1/S9 tests; services.test updated for stricter rules; new `review.test.ts`.
- Backstop: `markSubmitted` refuses `checks_stale {applicationId}` if any traveler's run is not current.
- Reference search: a term holding passport-shaped data matches references by keyed hash only.
- N10 storage keys; index exports (`versionedCountries`, `toServiceError`, `DEFAULT_MFA_MAX_AGE_MS`,
  `STAFF_DOCUMENT_KINDS`, `ensureRuntimeRole`, `adminUrlFromEnv`).
- evisa_dev: 0004 applied with the migrate script, role `evisa_app_dev` created, seed re-run (no-op). Smoke test OK.
- Docs: db README "Changes after review" + section updates; core README; DESIGN (S9 wording, N12); ASSUMPTIONS (N9, N1, B3, S8, S10).

## Declined / left open
- N1 (answers version in AAD): needs re-encryption of existing rows; recorded in ASSUMPTIONS.
- `evisa_app` keeps UPDATE on `staff` (updateStaff needs it).
- S9 long-term SECURITY DEFINER status writer: not done; cheap trigger hardening done.
- S8 "purged without notice" for open applications: left as a question for Tal.
