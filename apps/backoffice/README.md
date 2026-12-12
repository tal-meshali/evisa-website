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
| `BO_ALERT_NTFY_URL` | ntfy-compatible URL for the CAPTCHA push (empty = logged only). |
| `BO_ALERT_LINK_BASE` | Base of the push's link to the phone page, e.g. `http://192.168.1.20:3001`. Default `BACKOFFICE_URL`. |
| `FILE_STORE_DIR`, `MAIL_OUTBOX_DIR`, keys | Same as the traveler site (see `packages/db/README.md`). |

## Solve the CAPTCHA from a phone

When an automatic filing waits on the CAPTCHA, the push (`BO_ALERT_NTFY_URL`) links to `/filings/<id>/captcha`
(also "Solve from phone" on the submission panel and in the queue's "Filing browsers waiting" notice). The filing
browser stays on the filing computer: the phone page shows a live picture of the run's page and sends the
person's taps (clicks) and scrolls back. The person solves the CAPTCHA and taps the portal's Enter; the run
goes on by itself. Nothing solves, reads or changes the CAPTCHA; there is no typing, key or navigation input.

- Opening the page's stream takes the CAPTCHA when nobody holds it (same rules as "Solve the CAPTCHA", fresh
  authenticator code included); another worker's CAPTCHA is refused ("taken by ...").
- Pictures are sent only while the run is `running` and waits on the CAPTCHA, to the worker who holds it. The
  run ends the stream the moment the CAPTCHA wait ends, and every frame is checked before it is sent: the
  pages after the CAPTCHA hold passport data and are never streamed. Frames are not stored or logged.
- "Live CAPTCHA view opened / closed by ..." is written to the filing's activity log.
- Routes: `GET /api/filings/<id>/live` (text/event-stream) and `POST /api/filings/<id>/live/input`, staff session
  with a verified code, same origin only (Origin / Sec-Fetch-Site, JSON only), 10 inputs per second at most.
  Code: `lib/browser-filing/live-core.ts` (rules, feed, stream), `live.ts` (session, claim, log).

**Same Wi-Fi.** The phone must reach this computer:

1. Find the computer's LAN address (macOS: `ipconfig getifaddr en0`), e.g. `192.168.1.20`.
2. Root `.env`: `BO_ALERT_LINK_BASE=http://192.168.1.20:3001`. Keep `BACKOFFICE_URL=http://localhost:3001`.
   Restart the back office (the dev server reads the list of allowed hostnames at start).
3. `next dev -p 3001` (the `dev` script) listens on every interface already. `next start` does too (default
   `0.0.0.0`); pass `-H 0.0.0.0` to be explicit, or `-H 192.168.1.20` to listen on the LAN only. Allow incoming
   connections for node if the macOS firewall asks.
4. On the phone, open the push (or `http://192.168.1.20:3001/sign-in`) and sign in there with the password and
   an authenticator code: the phone has its own session.

Sign-in on a LAN address works while `BACKOFFICE_URL` is `http://...`: the `bo_` cookies are then not `Secure`,
carry no `Domain` (they belong to the host that set them), and the sign-in actions check the request's own host,
not `BACKOFFICE_URL`. When `BACKOFFICE_URL` is `https://...`, every cookie is `Secure` (`__Secure-` names) and a
plain-http LAN address cannot sign in: use the https address instead (do not turn `Secure` off). Links in invites
and password resets still use `BACKOFFICE_URL`.

**Outside the office** (documentation only, nothing in this repo sets it up): do not open the port to the
internet. Use a private tunnel that signs people in before they reach the back office, such as Tailscale (the
phone on the same tailnet, `BO_ALERT_LINK_BASE=http://<machine>.<tailnet>.ts.net:3001` or Tailscale Serve with
https) or Cloudflare Tunnel with Cloudflare Access. With an https tunnel address, set `BACKOFFICE_URL` to that
address for that set-up, and make sure the tunnel passes the original `Host` (the input route checks that
`Origin` matches the request host or `BACKOFFICE_URL`).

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

Unit tests (`tests/`): `live-captcha.test.ts` (the live view's gate, input rules, rate limit, same-origin check, the feed with a fake page), `live-captcha.integration.test.ts` (a headless Chromium page on a local fixture: frames, a tap that ticks a fake checkbox, the stream ending when the wait ends; skipped without Chromium), `captcha-alert.test.ts` (the push and its link base), `views.test.ts` (deadline cell, search classifier, the proxy dropping a passport-shaped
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
- `app/(app)/orders/actions.ts`: every staff server action; each one checks the session again.
- `messages/en.ts`: all copy. `app/backoffice.css`: the `bo-` classes. No inline `style=` (strict CSP).
