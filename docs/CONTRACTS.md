# eVisa service: squad contracts

Read this first. It is the shared agreement between squads. The commander owns this file; propose changes in
your final report instead of editing it.

## What we are building
A private agency site ("Discovery Visas" is a placeholder brand) that collects traveler details, takes payment,
and has a human agent file the eVisa application on the government portal by hand. Release 1 has no automation.
Full plan: `docs/plan.md`. Design source (HTML/CSS from the design file): `docs/design-source/`.
Planning proposals and critiques: `/mnt/project-files/evisa-service-plan/` (read-only reference).

## Ground rules (hard checks, not conventions)
1. Private service, never government: no government branding, the site says it is not a government site,
   it never issues visas, and the government decides.
2. Government fee and service fee are always two separate lines (database rows, receipts, emails, UI).
3. CAPTCHA, terms, sworn declarations, emailed links, one-time codes, review, final submit and payment on a
   government portal are done by a person. No code may automate them.
4. `Approved` / `Rejected` can only be written together with a recorded decision (reference, date, file).
5. Passport-grade data lives only in encrypted answers and private files. Never in logs, emails, URLs,
   browser storage, activity-log diffs or error messages.
6. Never contact a real government portal from code or tests. Tests use only the local mocks in
   `/mnt/project-files/*-mock/` on 127.0.0.1, with fake data. No real personal data anywhere in the repo.
7. Pending business decisions stay open: use the placeholders in `packages/core/src/policy.ts`, mark
   anything you assume in your squad's `docs/squads/<squad>/ASSUMPTIONS.md`.

## Repository layout and ownership
pnpm monorepo, TypeScript, ESM. Packages export TypeScript source directly (`main: src/index.ts`); apps use
Next.js `transpilePackages`. No build step for packages. Edit only what your squad owns.

| Path | Package | Owner squad | Purpose |
|---|---|---|---|
| `packages/countries` | `@evisa/countries` | Backend (config coder) | Zod schema (`src/schema.ts`, commander-owned, additive changes only), one config file per country, registry, public projection |
| `packages/core` | `@evisa/core` | Backend (core coder) | Pure domain logic, no I/O: statuses and transition guards, fee quote, deadlines, validation rules, checks, MRZ parsing, redaction, crypto helpers. `src/policy.ts` is commander-owned |
| `packages/db` | `@evisa/db` | Backend (core coder) | Drizzle schema, SQL migrations (constraints, triggers, grants), test-db helper, and the **service layer** both apps call |
| `packages/ui` | `@evisa/ui` | Traveler frontend (UI coder) | Design CSS + React components shared by both apps |
| `packages/payments` | `@evisa/payments` | Payments and compliance | Gateway interface, stub ILS redirect gateway, webhook verification, receipt model |
| `packages/emails` | `@evisa/emails` | Payments and compliance | The four emails, mailer interface, dev transport |
| `packages/legal` | `@evisa/legal` | Payments and compliance | Legal page drafts with placeholders, collection notice, sub-processor list |
| `packages/filler` | `@evisa/filler` | Form-filler | Assist-panel mapping, hand-off-safe target schema, contract tests against the local mocks |
| `apps/site` | `@evisa/site` | Traveler frontend | Next.js traveler site, port 3000 |
| `apps/backoffice` | `@evisa/backoffice` | Back office | Next.js agent back office, port 3001, own cookies, noindex |

Dependency direction (enforced in review): `countries` ← `core` ← `db` ← apps. `ui`, `payments`, `emails`,
`legal` depend on nothing internal except `countries`/`core` types where needed. `filler` depends on
`countries` and `core`. Nothing depends on an app.

## Conventions
- Node 22, pnpm 10, TypeScript ~5.9 strict, Vitest, Zod 4, Drizzle + `pg`, Next.js 16 App Router, React 19.
- Money: integer minor units (`amountMinor`) plus ISO currency. Never floats. Charge currency is ILS.
- Dates: ISO `YYYY-MM-DD` strings for calendar dates, `timestamptz` for instants. Time zone for business
  rules is `Asia/Jerusalem`.
- IDs: UUID primary keys; public order number format `DV-` + 5 or more digits.
- Nationality: ISO alpha-3 (`ISR`). Destination: ISO alpha-2 (`LK`, `MA`, `VN`, `TZ`, `IN`).
- Styling: the design's own `dv-` classes and CSS variables. No Tailwind, no inline `style=` attributes in
  shipped components (a strict content security policy is a goal); turn the design's inline styles into
  named layout classes.
- English only at launch, but all traveler-facing strings go through one messages module per app so Hebrew
  can be added, and layout uses logical properties.
- Tests live next to code as `*.test.ts`. Each package has `typecheck` and `test` scripts.
- Database for tests: never share a database between test files. Use `createTestDatabase()` from
  `@evisa/db/testing` (creates a uniquely named database from migrations, drops it afterwards).
  Local Postgres 16 is running: `postgres://evisa:evisa@127.0.0.1:5432/evisa_dev`; admin URL for creating
  test databases: `postgres://evisa:evisa@127.0.0.1:5432/postgres`.
- Dependencies: most are pre-installed at the root or in your package. To add one, run
  `flock /tmp/evisa-pnpm.lock pnpm --filter <your-package> add <dep>` from the repo root (other squads
  install concurrently; the lock prevents lockfile corruption). Do not upgrade shared dependencies.
- Git: do not commit, branch or stash. The commander commits. Do not touch files outside your ownership;
  if you need a change elsewhere, write it in your final report.
- No real secrets. `.env.example` lists the variables; dev keys come from `scripts/dev-keys.mjs`.

## Status model
Application statuses (eight, since migration 0011): `draft`, `paid`, `needs_fixes`, `filing`, `submitted`,
`in_process`, `approved`, `rejected`. The queue lists only paid orders, and by default only the requests that
wait for a person: CAPTCHA waiting, government payment waiting, needs attention.

| Command | From → to | Who, and refused unless |
|---|---|---|
| `markPaid` | draft → paid | system, at payment |
| `markReady` | paid → filing | system when the checks pass (`auto-ready`), or staff; latest check run has no failure without an override |
| `requestInfo` | paid, filing, submitted or in_process → needs_fixes | system when a failed check maps to a field or document the traveler can fix, or staff; creates a fix request |
| `travelerResolved` | needs_fixes → paid | every requested item was replaced; checks re-run and decide again |
| `recheck` | filing → paid | answers changed after the checks |
| `markSubmitted` | filing → submitted | staff or the filing run; every tracked step done (CAPTCHA and payment ticked by a person in a staff session; consent and mailbox steps completed by the system with a recorded basis); government reference present |
| `acknowledge` | submitted → in_process | mailbox watcher (basis `mailbox:<Message-ID>`) or staff |
| `recordDecision` | submitted or in_process → approved or rejected | staff, or the watcher for an approval email with the visa attached and one traveler waiting; decision row written in the same transaction |

Anything the automation cannot do becomes an `attention_flags` row ("Needs attention"): a run that stopped, a
failed check the traveler cannot fix, a government correction, a refusal or family approval email, an email that
matches nothing, no news after the government's stated time. A worker closes it with a short note. Government
emails are applied once each (`mailbox_events`, keyed by Message-ID).

Open flags of every kind also show on the back office's notification bell until the staff member reads them
(`attention_reads`, one row per flag and staff member, insert-only; `listUnreadAttention`, `markAttentionRead`).
Read is not resolved: it changes nothing for other staff, and the flag keeps its queue task until it is closed.

One function, `transition()` in `@evisa/db`, is the only code that writes `applications.status`. The database
also refuses `approved`/`rejected` without a decision and `submitted` without a government reference.

Actor on every service call: `{ kind: 'traveler' | 'staff' | 'system', id: string, role?: 'agent' | 'admin', mfaVerifiedAt?: Date }`.

## Tables (names are fixed)
`users`, `staff`, `orders`, `applications`, `filings`, `filing_steps`, `documents`, `check_runs`,
`check_results`, `info_requests`, `decisions`, `order_lines`, `price_snapshots`, `payments`, `refunds`,
`gov_fee_payments`, `activity_log`, `access_log`, `consents`, `country_state`, `outbox`, `email_log`.
Assignment and the filing deadline live on the order. Filing unit comes from the country config:
family (Morocco) and group (Sri Lanka) make one filing per order; person (Vietnam) makes one per traveler.
`activity_log`, `access_log` and `decisions` are insert-only (grants plus a trigger).

## Cross-squad interfaces
- **Country config**: `import { getCountry, listCountries, publicProjection } from '@evisa/countries'`.
  Types come from `packages/countries/src/schema.ts`. The public projection strips `portal` and
  `official` mappings before anything reaches a browser.
- **Service layer** (`@evisa/db`): plain async functions taking `(db, actor, input)`, used by both apps from
  server code only. Its index must document every function. Expected surface: order draft create/resume,
  save answer with optimistic version, run checks, quote, mark paid from a payment event, queue query,
  assign, request info, resolve info, filing steps tick, set government reference, `transition()`,
  record decision, document register and signed link issue (logs to `access_log`), country state switch,
  consent record, retention purge.
- **Payments**: `@evisa/payments` exports a `PaymentGateway` interface (`createCharge` returning a redirect
  URL, `verifyWebhook` returning a typed event) and a `StubGateway`. It does not import `@evisa/db`; it
  emits `payment.succeeded { orderPublicNo, providerRef, currency: 'ILS', lines: [{ kind: 'government_fee' | 'service_fee', travelerRef, amountMinor }] }`.
  The apps wire the event into the service layer.
- **Emails**: `@evisa/emails` exports `renderEmail(kind, payload)` for `payment_received`, `action_needed`,
  `filed`, `decision_ready`, and a `Mailer` interface with a file/console dev transport. Payload types
  contain no passport fields; a test fails if a passport number or date of birth shape appears in any render.
- **Files**: `FileStore` interface in `@evisa/core` (`put`, `get`, `delete`, `signedUrl`); local-disk dev
  implementation in `@evisa/db`. Links are valid 60 seconds and every issue to staff is logged.
- **Assist panel**: `@evisa/filler` exports `buildAssistSheet(config, filingData)` returning the official
  form's fields in portal order, grouped by page, each value already transformed to the portal's format.

## Definition of done for a squad
- `pnpm --filter <package> typecheck` and `test` pass; report the exact commands and results.
- A `README.md` in each package you own: what it does, public API, how to run.
- `docs/squads/<squad>/DESIGN.md` (decisions you made and why) and `ASSUMPTIONS.md` (everything assumed,
  placeholders used, and anything that needs Tal).
- Final report to the commander: what was built, what was not, test results, requests to other squads.


## Submission steps the traveler's consent covers (Tal, 2026-12-03)

Only the CAPTCHA and the government payment are done and ticked by a person. `@evisa/core` `step-automation.ts`
gives every filing step a mode:

| Mode | Kinds | Completed by |
|---|---|---|
| `person` | `captcha`, `payment` (and any step an older order's consent does not cover) | a staff member's tick; the payment through `recordGovFeePayment` |
| `consent` | `terms`, `declaration`, `review`, `finalSubmit` | the system, once every traveler of the filing is ready, when the order has `submitToGovernment` v2+ (and, for declarations, every government declaration at its version); basis `consent:key@v,…` |
| `mailbox` | `emailLink`, `otp` (before the payment) | the system, when the back office reads the portal's email in the agency mailbox and the order has `agencyMailbox` v2+; basis `mailbox:<Message-ID>`, one message per step, ever |
| `withPayment` | `otp` after the payment (the bank's code) | with the payment, by the person who records it |
| `reference` | a by-hand `navigate` step ("copy the reference") | saving the reference |
| `guide` | `fill`, `upload`, other `navigate` | nothing: guided by the assist sheet, not tracked |

The consent wording that authorises this is edition 2 of the service declarations (`packages/countries/src/service-declarations.ts`,
LK v6, MA v5, VN v5). Orders paid under older wording keep `by_hand` on the uncovered steps. The mailbox is read from
`BO_AGENCY_MAILBOX_IMAP_*` (IMAP, read-only) or, in development only, `BO_AGENCY_MAILBOX_DIR` (a folder of .eml files);
neither set means a person ticks the mailbox steps. A link is used only on the portal's own host; codes and links are
never stored. The filler package's guard is unchanged: release 1 still has no browser automation on a portal.
