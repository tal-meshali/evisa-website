# @evisa/backoffice

The staff app: a queue of paid applications, the detail page per traveler, the submission panel with the
form sheet an agent copies onto the government portal **by hand**, request info, record decision, refunds
and the read-only countries page. Port 3001. Design: `docs/squads/back-office/DESIGN.md`. Choices and gaps:
`docs/squads/back-office/ASSUMPTIONS.md`. Status: `docs/squads/back-office/PROGRESS.md`.

Nothing in this app talks to a government portal. The portal link opens in a new tab for a person; CAPTCHA,
terms, declarations, OTP, final submit and payment are ticked by the signed-in person who did them.

## Run it

```sh
node scripts/dev-keys.mjs                       # once: dev keys in the root .env
pnpm --filter @evisa/db migrate                 # includes migrations/0200_backoffice_auth.sql (schema bo_auth)
pnpm --filter @evisa/db seed                    # fake orders; staff rows admin@staff.test, agent@staff.test
pnpm --filter @evisa/backoffice invite --email admin@staff.test --role admin   # prints a one-time link
NODE_ENV=development pnpm --filter @evisa/backoffice dev                      # http://localhost:3001
```

Open the invite link, set a password, sign in, scan the QR code (or type the key) into an authenticator app,
save the recovery codes. Every later sign-in asks for the password and a current code.

Staff commands (there is no staff screen in release 1):

```sh
pnpm --filter @evisa/backoffice invite --email <email> --role agent|admin [--name "Display name"]
pnpm --filter @evisa/backoffice staff:reset-mfa --email <email>    # lost phone and no recovery codes
```

## Settings (root `.env`)

| Variable | Meaning |
|---|---|
| `DATABASE_URL` | Application role (`evisa_app_dev` in development). The app never needs the owner. |
| `BACKOFFICE_URL` | Base URL of this app, used in invite links and file links. Default `http://localhost:3001`. |
| `BO_AUTH_SECRET` | Secret of the sign-in library. Required in production. |
| `BO_AGENCY_MAILBOX` | The agency mailbox typed on government forms (plan decision 3 is open). Empty = mailbox steps are blocked with "Ask the admin". |
| `GOV_FEE_CARD_LABELS` | Labels of the company cards for government fees, separated by `\|`. Never card numbers. |
| `BO_PORTAL_URL_OVERRIDE` | Development only: replaces the official portal link (for the localhost mock portals). |
| `BO_COUNTRIES_AS_IS` | `1` serves the country configs unverified outside production (tests of the Live refusal). |
| `FILE_STORE_DIR`, `MAIL_OUTBOX_DIR`, keys | Same as the traveler site (see `packages/db/README.md`). Relative directories are relative to the repo root (before, the back office used `packages/db`); move old data once with `mv packages/db/.data/* .data/` from the repo root. |

## Background jobs (start with the server)

`instrumentation.ts` starts two loops when the server process starts (`next dev` and `next start`, before the
first request), so they run with nobody signed in; only the CAPTCHA (and the government payment) need a person:

- the automatic Morocco filer (`lib/browser-filing`, `ensureAutoFiler`): a paid and ready filing starts filing
  on its own. `BO_BROWSER_FILING=off|mock|live` (default off), `BO_BROWSER_FILING_AUTO=0` turns the automatic
  start off. Each filing is started automatically once, ever (recorded in the database). Live
  runs go one at a time, because they share the agency mailbox and the portal's emails do not say which request
  they are for; the next ready filing starts when the run has ended. Starting a live run again continues the
  filing's portal request when its number is known (the last run's, or the saved reference), without a CAPTCHA;
  a new request is a separate button. While nobody has said they solved the CAPTCHA, the number is in memory
  only: after a server restart, save it as the reference first.
- the mailbox status watcher (`lib/status-watcher`, `ensureStatusWatcher`): `BO_STATUS_WATCHER=off` turns it off;
  it also needs `BO_AGENCY_MAILBOX` and a readable mailbox.

Both run once per process and log one `[startup]` line with their modes. They run as the system actors, never
with a staff session.

## Notifications

The bell at the top right of every page (not in the pop-out) lists the open "needs attention" flags that the
signed-in person has not read, newest first (`components/NotificationBell.tsx`, `lib/notifications.ts`). "Mark as
read" and following the request's link take a flag off that person's bell only; the flag stays open, and one that
belongs to a request is closed with "Dealt with" on the request page. The bell reads `GET /api/notifications` every
60 seconds while the page is visible, on focus and when opened. That is not a server action and not a page refresh
on purpose: it neither extends the 30-minute idle window nor writes access-log rows.

## Tests

```sh
pnpm --filter @evisa/backoffice typecheck
pnpm --filter @evisa/backoffice test        # Vitest; auth-limits.test.ts needs local Postgres (scratch database, dropped after)
pnpm --filter @evisa/backoffice test:e2e    # Playwright; port 3001 must be free; about 5 minutes
pnpm --filter @evisa/backoffice build
```

`test:e2e` runs `e2e/run.ts`: a fresh database from `createTestDatabase()` (application role), the db seed,
the two seeded staff invited through `scripts/invite.ts`, `next dev` on 3001 built into `.next-e2e`
(deleted first; git-ignored) with `BO_COUNTRIES_AS_IS=1`, then Playwright with `--trace off`. Codes come
from the enrolment key shown on the page (`e2e/helpers.ts` has an RFC 6238 generator). The specs share one
database and run in order: `01-auth` creates the accounts that `02-flows` and `03-attacks` sign in with.
`03-attacks` sends server actions directly (the `Next-Action` wire format, ids from the dev manifest) and
checks the database (`E2E_DATABASE_URL`, the scratch database's owner) for access-log rows and state.

Unit tests (`tests/`): `views.test.ts` (deadline cell, search classifier, the proxy dropping a passport-shaped
`?q=`, money, refusal messages), `mapping.test.ts` (service vocabulary, queue filters, assist rows, file
names), `messages.test.ts` (copy, no inline styles), `auth-limits.test.ts` (parallel password attempts,
step-up lockout, code reuse, the server-side idle window; against a scratch database).

Covered: invite, password, authenticator enrolment and sign-in; the Sri Lanka group order (DV-20002) and the
Vietnam one-per-person order (DV-20004) from Draft to Ready to Submitted to recorded decisions; "Mark as
submitted" refused without the ticks and without the reference; the pop-out; a passport-number search and
every URL of the flows checked for passport numbers; an agent gets the 403 page for refunds and no Live/Draft
switch; Live refused for an unverified config; a refund recorded; axe (WCAG 2.1 A/AA) on every screen at
1440 px. `03-attacks` and the additions to `02-flows`: unpaid orders answer 404 and write no access row, an
agent's direct POSTs of refund, Live/Draft switch, override and report resolution are refused, a later by-hand
step cannot be ticked ahead of the current one (whatever the form says about "by hand"), a caller without a staff
session cannot tick a step, and a decision confirmed without opening the file is refused by direct POST, a
passport number in `?q=` gets 303 before any search, a sign-in code works once, page loads do not extend the
idle window and an expired one sends to sign-in, new recovery codes need a fresh code, a step-up code works
once and five failures end every session, and the countries table fits at 1440.

The dev server watches the workspace packages. A sibling editing `packages/*` during a run can rebuild the
server mid-test ("Invalid Server Actions request"); run again when nobody is editing.

## Layout

- `lib/services.ts`: the only importer of `@evisa/db` (the adapter of DESIGN.md section 12).
- `lib/auth.ts`, `session.ts`, `lockout.ts`, `totp-guard.ts`, `enrolment.ts`, `staff-admin.ts`: sign-in (better-auth with
  the two-factor plugin, tables in schema `bo_auth`, cookies `bo_*`; the HTTP handler is not mounted).
- `lib/mapping.ts`, `deadline.ts`, `search.ts`, `refusals.ts`, `detail-view.ts`, `format.ts`: pure, unit-tested.
- `app/(auth)`: sign-in, code, recovery code, enrol, invite, password reset. `app/(app)`: queue, detail,
  refunds, countries, account. `app/(popout)/filings/[filingId]/assist`: the form sheet in its own window.
- `app/(app)/orders/actions.ts`: the staff server actions of the request pages; each one checks the session again.
- `messages/en.ts`: all copy. `app/backoffice.css`: the `bo-` classes. No inline `style=` (strict CSP).
