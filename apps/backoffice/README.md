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
| `FILE_STORE_DIR`, `MAIL_OUTBOX_DIR`, keys | Same as the traveler site (see `packages/db/README.md`). |

## Tests

```sh
pnpm --filter @evisa/backoffice typecheck
pnpm --filter @evisa/backoffice test        # Vitest: mapping, deadline, search, refusals, messages (25 tests)
pnpm --filter @evisa/backoffice test:e2e    # Playwright; port 3001 must be free; about 3 minutes
pnpm --filter @evisa/backoffice build
```

`test:e2e` runs `e2e/run.ts`: a fresh database from `createTestDatabase()` (application role), the db seed,
the two seeded staff invited through `scripts/invite.ts`, `next dev` on 3001 built into `.next-e2e`
(deleted first; git-ignored) with `BO_COUNTRIES_AS_IS=1`, then Playwright with `--trace off`. Codes come
from the enrolment key shown on the page (`e2e/helpers.ts` has an RFC 6238 generator). The specs share one
database and run in order: `01-auth` creates the accounts that `02-flows` signs in with.

Covered: invite, password, authenticator enrolment and sign-in; the Sri Lanka group order (DV-20002) and the
Vietnam one-per-person order (DV-20004) from Draft to Ready to Submitted to recorded decisions; "Mark as
submitted" refused without the ticks and without the reference; the pop-out; a passport-number search and
every URL of the flows checked for passport numbers; an agent gets the 403 page for refunds and no Live/Draft
switch; Live refused for an unverified config; a refund recorded; axe (WCAG 2.1 A/AA) on every screen at
1440 px.

The dev server watches the workspace packages. A sibling editing `packages/*` during a run can rebuild the
server mid-test ("Invalid Server Actions request"); run again when nobody is editing.

## Layout

- `lib/services.ts`: the only importer of `@evisa/db` (the adapter of DESIGN.md section 12).
- `lib/auth.ts`, `session.ts`, `lockout.ts`, `enrolment.ts`, `staff-admin.ts`: sign-in (better-auth with
  the two-factor plugin, tables in schema `bo_auth`, cookies `bo_*`; the HTTP handler is not mounted).
- `lib/mapping.ts`, `deadline.ts`, `search.ts`, `refusals.ts`, `detail-view.ts`, `format.ts`: pure, unit-tested.
- `app/(auth)`: sign-in, code, recovery code, enrol, invite, password reset. `app/(app)`: queue, detail,
  refunds, countries, account. `app/(popout)/filings/[filingId]/assist`: the form sheet in its own window.
- `app/(app)/orders/actions.ts`: every staff server action; each one checks the session again.
- `messages/en.ts`: all copy. `app/backoffice.css`: the `bo-` classes. No inline `style=` (strict CSP).
