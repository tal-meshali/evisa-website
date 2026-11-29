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

## In progress

Nothing.

## Next

- Compare with the passport page on the details tab (DESIGN 5.4).
- Government fee receipt upload and "paid at" on the payment step.
- When the db package adds them: decision reason, discarding a pending decision document, an unlogged
  filing → order lookup for the pop-out.
- When plan decision 3 is settled: replace `BO_AGENCY_MAILBOX` with the real mailbox source.
- More e2e: request info round trip, override by an admin, reassign, recovery-code sign-in, idle sign-out.
