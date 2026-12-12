# AGENTS.md

Guide for AI agents and new developers working in this repository. Read it before you change anything.
Shared contracts between parts of the code are in `docs/CONTRACTS.md`; each package and app has its own
`README.md` with its API, settings and tests. Where this file and an older doc disagree, this file and the code
win (see "Docs that are out of date" below).

## What this project is

A private Israeli agency service that gets eVisas and travel authorisations for travelers (Israeli passports
first). "Discovery Visas" is a placeholder brand. The product promise is **quick, automatic and reliable, with as
few back-office humans as possible**:

1. **Customer site** (`apps/site`): the traveler picks a country, fills every detail and document the
   government asks for (passport scan prefill by MRZ OCR in the browser), confirms the details, and pays our
   service fee plus the government fee (two separate lines, charged in ILS).
2. **Automatic checks and filing**: after payment the checks decide on their own. A pass marks the request ready
   and the back office starts **automatic portal filing** (`packages/portal-runner`) in a visible browser. A
   fixable failure sends the traveler a fix request. Anything else becomes a "Needs attention" task.
3. **Back office** (`apps/backoffice`): a task queue, not a work list. By default it shows only requests that wait
   for a person: **CAPTCHA waiting**, **government payment waiting**, and **needs attention**. Everything else
   runs without staff.
4. **Status watcher** (`apps/backoffice/lib/status-watcher`): reads the agency mailbox on a schedule and moves
   filed requests on from the government's emails (in process, approved with the visa attached). Anything it
   cannot apply with certainty becomes a task.

The service never claims to be the government, never issues visas, and always says the government decides.

### Countries

Country configs live in `packages/countries/src/configs/` (`lk.ts`, `ma.ts`, `vn.ts`, `tz.ts`, `in.ts`, with old
versions in `history/`). Launch order: Sri Lanka and Morocco, then Vietnam; Tanzania and India are "coming soon".
**Morocco is the only country with automatic filing today.** Azerbaijan has been researched (portal map, emails,
Cloudflare check) but has no config yet.

## Hard rules

These are Tal's decisions. Do not work around them, and do not plan features that break them.

- **CAPTCHA and government payment are always done by a person.** Never bypass, solve, relay or send a CAPTCHA
  to a solver service, never copy it to another page, never use stealth or browser-disguise tooling to pass a
  bot check (Cloudflare or other). The runner shows a banner and waits; a worker solves it in the same browser
  (at the filing machine, or through the back office's phone live view of that browser).
- **Everything else in filing is automatic.** Portal terms, sworn statements, declarations, review and final
  submit are covered by the traveler's checkout consent (`submitToGovernment` edition 2). Emailed links and
  one-time codes are read from the agency mailbox (`agencyMailbox` edition 2). Do not reintroduce staff ticks
  for them, or a "staff marks ready" / "staff checks the passport" step. The customer is responsible for their
  passport data.
- **Government fee and service fee are always two separate lines** (rows, receipts, emails, UI). Money is integer
  minor units plus ISO currency, never floats.
- **`Approved` / `Rejected` only with a recorded decision** (reference, date, file). `transition()` in
  `@evisa/db` is the only code that writes `applications.status`; the database enforces the same.
- **Passport-grade data** lives only in encrypted answers and encrypted files. Never in logs, emails, URLs,
  browser storage, activity-log diffs, error messages, screenshots committed to git, or docs.
- **No real personal data in the repo**: no real names, passport details, phone numbers, real travel dates,
  application numbers, passwords or app passwords. Secrets live only in the untracked `.env`.
- **Tests never touch a real government portal.** They use the local mock portals on 127.0.0.1 with fake data
  (ZZ passports, `.test` emails). The live driver refuses fake-looking data, and live runs are refused unless
  `NODE_ENV=production` or `BO_BROWSER_FILING_LIVE_OK=1`. A real run is only ever a supervised one that Tal asked for.
- Private service only: no government branding anywhere.

## Development workflow (Tal's rules)

- **One branch per feature, from `main`.** Each new code section or feature gets its own branch and its own PR
  into `main`.
- **Never stack a PR on another open PR's branch.** A PR merged into a branch that is itself merged later never
  reaches `main` (this happened once). If work depends on an unmerged branch, wait for it to land, or say the
  merge order clearly in the PR.
- **Implemented by a subagent, reviewed by the lead.** The lead agent writes the brief, a subagent implements on
  the feature branch, and the lead reviews the diff and runs the tests before the PR is opened. Keep two or three
  subagents at a time at most.
- **Ask all questions up front** in one list, each with a default, then implement on the defaults.
- PR bodies follow the repository's usual attribution rules. Report test commands and results in the PR.
- Squad docs: a squad or long-running agent keeps `docs/squads/<squad>/PROGRESS.md` (done / in progress / next)
  so a replacement agent can continue after a cut-off, plus `DESIGN.md` and `ASSUMPTIONS.md`.

## Repository layout

pnpm monorepo, TypeScript (ESM, strict). Packages export TypeScript source directly (`main: src/index.ts`); the
apps compile them with Next.js `transpilePackages`. There is no build step for packages.

| Path | Package | Purpose |
|---|---|---|
| `packages/countries` | `@evisa/countries` | Zod schema (`src/schema.ts`), one config per country, registry, public projection (strips portal mappings before anything reaches a browser), service declarations (consent wording and editions) |
| `packages/core` | `@evisa/core` | Pure domain logic, no I/O: statuses and guards, fee quote and pricing, deadlines, validation, checks, MRZ parsing, redaction, crypto helpers, step automation modes. `src/policy.ts` holds placeholders for open business decisions |
| `packages/db` | `@evisa/db` | Drizzle schema, SQL migrations (`migrations/`, constraints, triggers, grants), test-database helper, and the **service layer** both apps call (`(db, actor, input)` functions) |
| `packages/ui` | `@evisa/ui` | The design's `dv-` CSS and shared React components |
| `packages/payments` | `@evisa/payments` | Gateway interface, stub ILS redirect gateway, webhook verification |
| `packages/emails` | `@evisa/emails` | Customer emails, mailer interface, dev file transport |
| `packages/legal` | `@evisa/legal` | Legal page drafts with placeholders, collection notice, sub-processors |
| `packages/filler` | `@evisa/filler` | Assist sheet: the official form's fields in portal order, values in the portal's format (fallback for a person) |
| `packages/portal-runner` | `@evisa/portal-runner` | Playwright runner that files on a portal: `maMockDriver` (local mock, whole flow) and `maLiveDriver` (acces-maroc.ma); form-change detection stops the run on any page that does not match |
| `apps/site` | `@evisa/site` | Next.js 16 traveler site, port 3000 |
| `apps/backoffice` | `@evisa/backoffice` | Next.js 16 staff app, port 3001: queue, request pages, automatic filing (`lib/browser-filing`), agency mailbox reader (`lib/agency-mailbox`), status watcher, pricing, countries, refunds |
| `scripts/` | | `dev-keys.mjs` (random dev keys), `check-boundaries.mjs` (dependency direction) |
| `docs/` | | `CONTRACTS.md`, squad specs (`squads/`), reviews (`reviews/`), design source, old plan |

Dependency direction: `countries` ← `core` ← `db` ← apps. `portal-runner` does not import `@evisa/db`; the back
office wires it in. Nothing depends on an app. Check with `pnpm lint:boundaries`.

The local mock portals (Morocco, Sri Lanka, Vietnam and others) are **not in this repo**. They live in the
project's shared files (`/mnt/project-files/*-mock/`, Python servers). `EVISA_MOCKS_DIR` points tests elsewhere;
tests that need a missing mock skip.

## Order flow and statuses

Eight application statuses (migration `0011_automatic_flow.sql`): `draft`, `paid`, `needs_fixes`, `filing`,
`submitted`, `in_process`, `approved`, `rejected`. Commands and who may run them are in `docs/CONTRACTS.md`,
section "Status model". In short:

```
draft --pay--> paid --checks pass (auto-ready)--> filing --runner + person (CAPTCHA, gov payment)--> submitted
                 \--fixable failure--> needs_fixes --traveler fixes--> paid (checks again)
submitted --mailbox "in process"--> in_process --approval email with visa / staff--> approved | rejected
```

- After payment the system marks a passing traveler ready (actor `auto-ready`, `AUTO_READY_AFTER_CHECKS`).
- The back office starts the filing run on its own, once per filing (system actor `browser-filing`), so a restart
  never files twice. The run waits on the CAPTCHA, the worker solves it, the run fills the rest and lands on the
  government payment page. Recording the government payment marks the request Submitted when nothing is missing.
- The browser opens **on the machine that runs the back office** (the filing station; today Tal's Mac).
- Government emails are applied once each (`mailbox_events`, keyed by Message-ID). The Morocco approval email
  format is known (`PORTAL_EMAIL_FORMATS` in `apps/backoffice/lib/status-watcher/classify.ts`); a family's visas
  are matched by the per-traveler reference suffix, in the order travelers were added.
- Anything automation cannot do is an `attention_flags` row that a worker closes with a note.

## Running locally

Needs Node 22+, pnpm 10, PostgreSQL 16, and Chromium for Playwright.

```sh
pnpm install

# Postgres (a fresh container or machine)
service postgresql start            # or: pg_ctlcluster 16 main start
sudo -u postgres psql -c "CREATE ROLE evisa LOGIN SUPERUSER PASSWORD 'evisa'"
sudo -u postgres createdb -O evisa evisa_dev

# Environment: repo-root .env from the example, plus random dev keys
cp .env.example .env
node scripts/dev-keys.mjs           # prints the key lines; paste them over the empty ones in .env

# Database
pnpm --filter @evisa/db migrate     # as DATABASE_ADMIN_URL; also creates the app role evisa_app_dev in dev
pnpm --filter @evisa/db seed        # fake orders and staff only; safe to run twice

# Apps
NODE_ENV=development pnpm dev:site          # http://localhost:3000
pnpm --filter @evisa/backoffice invite --email admin@staff.test --role admin   # prints a one-time link
NODE_ENV=development pnpm dev:backoffice    # http://localhost:3001
```

- Traveler sign-in codes and customer emails go to `.data/outbox/*.eml` in development.
- Relative data dirs (`FILE_STORE_DIR`, `MAIL_OUTBOX_DIR`, `PAYMENT_STUB_STORE_DIR`) resolve against the repo root.
- The apps connect as the application role (`DATABASE_URL`), never the owner. Migrations and seed use
  `DATABASE_ADMIN_URL`.
- Automatic filing is off by default (`BO_BROWSER_FILING=off`). For local work use `mock` with
  `BO_PORTAL_URL_OVERRIDE` pointing at the Morocco mock on 127.0.0.1. `BO_BROWSER_FILING_SUBMIT=0` is a dry run.
- The agency mailbox: `BO_AGENCY_MAILBOX_IMAP_*` (read-only IMAP) in production, or `BO_AGENCY_MAILBOX_DIR` (a
  folder of `.eml` files) in development. Neither set means mailbox steps fall back to a person.
- Every variable is described in `.env.example` and the app READMEs.

## Tests

```sh
pnpm typecheck                                   # all packages and apps
pnpm test                                        # Vitest everywhere; db tests need Postgres
pnpm lint:boundaries
pnpm --filter @evisa/site test:e2e               # Playwright, port 3000 free, about 4 minutes
pnpm --filter @evisa/backoffice test:e2e         # Playwright, port 3001 free, about 10 minutes
pnpm --filter @evisa/portal-runner test          # needs python3 and the Morocco mock, else the mock tests skip
```

- Never share a database between test files: use `createTestDatabase()` from `@evisa/db/testing` (creates a
  uniquely named database from the migrations and drops it afterwards).
- Each e2e runner creates its own database, seeds it, starts `next dev` and tears everything down. The back
  office runner also starts the Morocco mock on 127.0.0.1:8292 when it exists (spec `02bb-browser-filing`).
- Run Playwright with `--trace off` unless you need a trace.
- A dev server watches the workspace packages: editing `packages/*` during an e2e run can rebuild it mid-test.
- After a failure, re-run only the failing tests while you fix them (`pnpm test:e2e -g "<name>"`).
- `apps/backoffice/AGENTS.md` carries the Next.js notice: this Next.js version differs from older training data,
  so read `node_modules/next/dist/docs/` before writing Next.js code.

## Conventions

- Node 22, pnpm 10, TypeScript ~5.9 strict, Vitest, Zod 4, Drizzle + `pg`, Next.js 16 App Router, React 19,
  Playwright for e2e and the portal runner.
- Dates: ISO `YYYY-MM-DD` for calendar dates, `timestamptz` for instants; business time zone `Asia/Jerusalem`.
- IDs are UUIDs; public order number `DV-` plus five or more digits. Nationality ISO alpha-3 (`ISR`),
  destination ISO alpha-2 (`LK`, `MA`, `VN`, `TZ`, `IN`).
- Styling: the design's `dv-` (site) and `bo-` (back office) classes and CSS variables. No Tailwind, no inline
  `style=` (strict CSP with nonces).
- All user-facing copy goes through each app's messages module (`messages/en.ts`), using logical CSS
  properties, so Hebrew can be added. English only for now.
- Tests sit next to the code as `*.test.ts`; every package has `typecheck` and `test` scripts.
- Server code only talks to the database through the service layer; in the back office `lib/services.ts` is the
  only importer of `@evisa/db`. Every server action checks the session again.
- Country configs are versioned: an order keeps the config version it was paid under. Bump the version (and keep
  the old one in `configs/history/`) when you change fields, declarations or rules. A country cannot go Live until
  its fields are verified by one watched real filing.
- A new migration gets the next number in `packages/db/migrations/`; never edit an applied one.
- Add dependencies from the repo root with `pnpm --filter <package> add <dep>`; do not upgrade shared ones casually.
- Commits describe the change in plain words. Never commit `.env`, `.data/`, `.next*` folders, screenshots or
  traces of real runs.

## Docs that are out of date

- `docs/plan.md` is the first plan (filing by hand, no automation). The automatic-first design replaced it; the
  current plan lives outside the repo, and this file summarises it.
- `docs/CONTRACTS.md` "What we are building" and ground rule 3 still say a person does terms, declarations,
  emailed links, codes and submit. The section "Submission steps the traveler's consent covers" at the end of
  the same file supersedes them: only CAPTCHA and government payment are done by a person.
- `packages/legal` still says a person checks each application; it needs lawyer wording and a version bump.
- Some app READMEs still describe the by-hand submission panel as the main path.

## What is built

- Traveler site: apply flow for LK/MA/VN from configs, passport MRZ prefill, documents, details confirmation,
  stub payment, My trips, fix requests, decision download, email code plus Google/Apple sign-in (hidden until the
  provider apps exist), public pricing with per-country fees and modifiers (urgent track, child age bands, group).
- Back office: staff sign-in with password and authenticator, task queue ("Needs a person" by default,
  `?view=all` for everything), request pages, attention panel, pricing page, countries Live/Draft switch,
  refunds, assist sheet pop-out.
- Automatic Morocco filing: auto-ready after checks, auto-start once per filing, filer and watcher starting with
  the back office server, CAPTCHA hand-off, consent and mailbox steps done by the system, the live driver through
  Further information, attachments and the file page (never submits yet), Morocco's "passport valid more than 90
  days after exit" rule (config v6).
- Being merged into `main` on 2026-12-12 (check `git log main` before relying on them): CAPTCHA push alert to
  staff phones (ntfy-compatible, `BO_ALERT_NTFY_URL`, `BO_ALERT_LINK_BASE`), a phone live view of the filing
  browser for the CAPTCHA, the "Validate & pay" person step, live family members (switched off until confirmed),
  session-expiry resume, and portal error stops (`portalRefused`, `portalUnavailable`).
- Status watcher with the real Morocco approval email format and family suffix matching.

## Future development plan

Roughly in priority order. Check with Tal before starting a large item; he may have changed the order.

1. **Finish Morocco live filing.** Confirm the pages not yet seen live (family members, Express choice, review,
   validate) at one supervised real filing, then extend `src/morocco/live.ts` and `test/live-fixture.html`, and
   switch the family-members step on once confirmed.
2. **Production flow on the filing station.** Run the back office with the real agency mailbox over IMAP and
   phone alerts, so an order runs from payment to "payment
   waiting" without anyone opening the back office first.
3. **Learn every portal's emails.** Record senders and subjects for received / in process / correction /
   refusal emails per country from real filings, fill `BO_STATUS_WATCHER_SENDERS` and the patterns in
   `classify.ts`. Morocco only has the approval format so far.
4. **Scheduled status-page checks** for portals that send no result email (Vietnam), as a job next to the
   mailbox watcher. Pages that need an image CAPTCHA each time stay on email.
5. **Automatic filing for Sri Lanka, then Vietnam**: a mock driver first (whole flow against the local mock),
   then a live driver confirmed page by page in supervised runs, with the same form-change detection and the
   same person-only CAPTCHA and payment.
6. **Azerbaijan**: country config from the mapped portal. Its Cloudflare check only passes in a regular browser,
   so it needs a worker's regular browser to start; do not try to get past it in automation.
7. **Real payment gateway** (an Israeli gateway, redirect page, ILS, two fee lines) replacing the stub, plus VAT
   handling from the accountant.
8. **Legal and launch business decisions** still open in `packages/core/src/policy.ts`: legal entity, lawyer
   wording for consent and legal pages (bump the consent edition when it changes), retention periods, brand and
   domain, hosting region, refund on refusal.
9. **Hosting and operations**: managed Postgres, encrypted object storage for files (replacing the local disk
   store), KMS-backed keys, a scheduler for `/api/jobs/*`, monitoring of stopped runs and stale requests.
10. **Hebrew** for the traveler site (messages modules and logical CSS are ready), then more nationalities.
11. **Auto-resubmit after fixes** where a portal allows corrections, and refreshing the docs listed above.
