# Back office build progress

Owner: Back office squad coder. Scope: `apps/backoffice`, `packages/db/migrations/0200_backoffice_auth.sql`.
If you take over, read `apps/backoffice/README.md` (run and test), `ASSUMPTIONS.md` (choices and gaps), then
"Next" below.

## Done (all seven plan stages; typecheck, 25 unit tests, 7 e2e tests and the build pass)

1. **Shell**: layout, navigation, CSP with nonce (`proxy.ts`), idle guard, live region, 403/404/error pages.
2. **Sign-in**:
   - Password plus a mandatory authenticator code, enrolment with a QR code, recovery codes, lockout,
     30-minute idle and 8-hour absolute sessions.
   - Step-up code for admin actions.
   - CLI `invite` and `staff:reset-mfa`.
   - Account page: password link, new recovery codes, theme, shortcuts, sign out everywhere.
3. **Queue**: tiles, filters, search (no passport-shaped term in the URL), grouping by order, assign to me.
4. **Detail**:
   - `/orders/[orderNo]` redirects to the first undecided traveler.
   - Tabs: details and checks, documents with the logged viewer, activity.
   - Filing card with assign, release and reassign.
   - Dialogs: ready, override, reassign, view request.
5. **Submission** (tab, and the pop-out `/filings/[id]/assist`):
   - Filing strip for one-per-person orders.
   - By-hand ticks with first-person statements, and undo.
   - Government fee form, reference.
   - "Mark as submitted" with the still-needed list and the service's refusals; report a form change.
   - Assist panel from `buildAssistSheet`: copy and advance, pages, files, mailbox from the sheet, warnings, "Filing k of n".
6. **Dialogs and admin pages**:
   - Request info, with a server preview.
   - Record decision: browser SHA-256 compared with the stored file, then open the file and confirm.
   - Refund form (admin; review, then record).
   - Countries list and detail, with the Live/Draft switch and handling of form reports.
7. **Tests**: Vitest (`tests/`) and Playwright (`e2e/`, run by `e2e/run.ts`), as described in the README.

Backend review changes applied (packages/db README "Changes after review"):
- `devCountries(versionedCountries)` as the resolver.
- New refusal codes mapped (`checks_stale`, `config_version_unavailable`, `database_error`, `file_integrity_failed`).
- Decision date range message.
- The app runs as the application role (the e2e suite proves the auth flows under it).

Filler changes applied: sheet mailbox and its `problem`, `split`, `filing`, `AssistSheetError` codes.

## Done: fixes for `docs/reviews/backoffice.md` (fixer pass, 2026-11-29)


Plan (packages/db is NOT edited in this pass; the db squad's new calls are wired in where they fit):
- [x] B1/N6 step-up, enrolment and new-recovery-code attempts counted (`lib/lockout.ts` on db `reserveAttempt`, key `bo:code:<userId>`), lock after 5, every session deleted
- [x] S1 TOTP step replay refused (`lib/totp-guard.ts`, `bo_auth."rateLimit"` key `totp:<userId>` holds the last accepted step)
- [x] S2 password attempt reserved atomically before the password is checked (db `reserveAttempt`, key `bo:pw:<email>`)
- [x] S3 unpaid orders: Db `staffReadsPaidOnly: true` + app guards (`isPaidPlace`, `orderScope`) before any logged read; pop-out uses `getFilingOrder`
- [x] S4 by-hand decided from the filing step row (`stepIsByHand`), never the client
- [x] S5 decision confirm needs a `document_open` access row by this staff member (`decisionFileOpenedBy`)
- [x] S6 proxy drops a non-URL-safe `?q=` with 303; reference matches stay out of the URL too
- [x] S7 no auto refresh on logged pages; server-side idle (row `expiresAt` = idle deadline, only server actions extend it)
- [x] S8 countries table 5 columns; S9 recovery codes need a fresh code + password, count shown; S10 toggle and j/k/n/p removed
- [x] N1 (viewer in a portal) N2 N5 N7 (partly) N9; countOpenOrders in the switch dialog; recordStaffAdminEvent
- [x] unit tests (`tests/auth-limits.test.ts`, proxy test in `tests/views.test.ts`)
- [x] e2e tests for the above (`e2e/03-attacks.spec.ts`, additions to `02-flows`); full run 13 passed
- [x] docs: ASSUMPTIONS.md, README

Result: typecheck pass; `test` 4 files / 38 tests pass; `build` pass; `test:e2e` 13 passed (about 7 minutes).
Left from the review: N3 (sandboxed PDF iframe; unsure Chrome's viewer renders in a sandbox, not tested),
N4 (page titles), N8 (messages in client chunks), N10 (duplicate buttons), N11 (filing read after filing needs
an unlogged db read), N7 partly (`nextCopyRow`, `reportKindKeyOf` still test-only).

## In progress

Nothing.

## Next

- Wire the new db calls not used yet: `recordDecision(..., { reason })` (a reason box for refusals) and
  `discardDecisionDocument` on "Back" in the decision confirm step.
- Nits N3, N4, N8, N10, N11 (see above).

- Compare with the passport page on the details tab (DESIGN 5.4).
- Government fee receipt upload and "paid at" on the payment step.
- When the db package adds them: decision reason, discarding a pending decision document, an unlogged
  filing → order lookup for the pop-out.
- When plan decision 3 is settled: replace `BO_AGENCY_MAILBOX` with the real mailbox source.
- More e2e: request info round trip, override by an admin, reassign, recovery-code sign-in, idle sign-out.
