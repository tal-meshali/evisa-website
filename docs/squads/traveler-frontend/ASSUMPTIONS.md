# Traveler site: assumptions (`apps/site`)

Owner: Traveler frontend squad. Part A is section 9 of `DESIGN.md`, copied as the spec asks; the status
column says where each request stands now. Part B lists what the coders assumed while building.

## A. Requests and assumptions from the design (DESIGN section 9)

| # | Who | Request or assumption | Fallback built |
|---|---|---|---|
| 1 | Backend (`@evisa/db`) | The "Requested" calls in 1.5: country state read, document register and list, passport scan read, notice-shown record, mark paid from event, order detail for My trips (filings, decisions, paid lines), resolve info request, decision link | The fallback in the last column of that table |
| 2 | Backend (`@evisa/db`) | Confirm that `updateTrip` and the trip answers at `tripDateKeys(config)` stay in step, or tell us which one to write | The site writes both in one Server Action |
| 3 | Commander (schema, additive) | (a) `exemptions?: [{ nationality, note: LocalizedText }]` on an offered country so "you do not need this visa" can be stated from data; (b) an optional `group` on `Field` to replace the key-based section map in 4.1 | (a) `not_needed` is built and tested with a fixture but no launch config produces it; (b) the map in `sections.ts` |
| 4 | Config coder | FAQ answers worded as `faq.refusal.a` and `faq.data.a` (no promise of an emailed document, no "delete at any time" button); `placeOfBirth` and `occupation` are country-scope, so they render under "Only for {country}": confirm that is intended | Config text is shown as written |
| 5 | Backend or payments | A source of exchange rates (`FxRate[]`) with a named source and date | `lib/fx.ts` reads `FX_RATES_JSON`; fake rates in development; a launch blocker |
| 6 | Emails / outbox owner | Build `signInUrl`, `orderUrl`, `fixUrl` as in 3.7 | Links to `/sign-in` without `next` still work; the traveler lands on My trips |
| 7 | UI squad (`@evisa/ui`) | The six classes at the end of 7.1; a field wrapper that supports the group structure for date parts and radio groups; `UploadTile` states checking, uploading with progress, processing and failed (only empty, done and error are built); a footnote slot under `FeeSummary`; traveler-facing label overrides on `StatusBadge` (6.14) | Site-local CSS in `site.css`; the site wraps `UploadTile` and renders the in-between states itself with `dv-progress` and `dv-spinner`, setting `--value` through the CSSOM; `StatusBadge` label props |
| 8 | Backend | City search for the address enhancement | Plain Latin text field |
| 9 | All | Assumed: the auth library's user id is the `users.id` from `ensureUser`; an unreadable passport scan is discarded server-side; the traveler's own uploads are not shown back as images; unpaid drafts are deleted after `POLICY.retention.unpaidDraftDays`; the sign-in code lasts 10 minutes with 5 attempts | As stated |
| 10 | Site (new dependency) | `react-markdown` for the legal pages | None; it is needed |

---


Status at the end of the build (2026-11-29):

| # | Status |
|---|---|
| 1 | Delivered by `@evisa/db`: `getCountryState(s)`, `registerDocument`/`listOrderDocuments`, `recordCollectionNoticeShown`, `markPaidFromPaymentEvent`, `getMyOrder`, `listMyInfoRequests`, `resolveInfo`, `issueDecisionLink`, `getOrderCompleteness`. Still missing: reading a passport **image** (OCR). `recordPassportScan` takes MRZ text only, so the scan prefill (4.9) is not built: `PASSPORT_SCAN` behaves as off |
| 2 | `saveTripAnswers` copies the date keys into the order columns (db README); the site writes trip answers and, for the product, `updateTrip` |
| 3 | Open. `not_needed` is never produced; sections come from `src/lib/sections.ts` |
| 4 | Open; config text shown as written |
| 5 | Open, launch blocker. `src/lib/fx.ts` reads `FX_RATES_JSON`; outside production missing currencies fall back to rates labelled "FAKE development rate, not a real quote". In production there is no fallback: prices show `fees.unavailable` and nothing can be paid |
| 6 | Done in the site's own outbox worker (`src/lib/outbox.ts`): `orderUrl` = `/sign-in?next=/trips#DV-…`, `fixUrl` = `/sign-in?next=/trips/DV-…/fix/<id>`, `signInUrl` likewise |
| 7 | Delivered by `@evisa/ui` (all states, footnote slot, `labels` on `StatusBadge`, the six layout classes) |
| 8 | Open; plain Latin text field |
| 9 | As stated, except: the auth library has its own user table (`site_auth.user`); the site maps the verified email to `users.id` with `ensureUser` on each request (cached per process) |
| 10 | Installed |

## B. Assumptions made while building

### Access, sessions, sign-in
- Sign-in is better-auth with the email-OTP plugin. Tables live in schema `site_auth`
  (`packages/db/migrations/0100_site_auth.sql`), granted to `evisa_app`. The auth API is not mounted on a public
  route; the site calls it server-side from `/sign-in/send`, `/sign-in/verify`, `/apply/new`'s action and `/sign-out`.
- Codes: 6 digits, 10 minutes, 5 attempts, stored hashed, mailed as `sign_in_code` via `@evisa/emails`.
- Rate limits (5 code emails per address and 10 per client IP per hour, 300 per process per hour, 10 failed
  codes per address per 24 hours) are in process memory (`src/lib/ratelimit.ts`), bounded (expired keys swept,
  at most 20 000 keys). **Per process only**: several instances need a shared store (Postgres or Redis) before
  launch (Q7). `RATE_LIMIT_*` change them outside production (tests).
- The client IP comes from `X-Forwarded-For` only behind trusted proxies: `TRUSTED_PROXY_HOPS` (default 0,
  nothing trusted). Production must set it to the number of proxies in front of the site, or the per-IP limit
  is off (a warning is logged at start-up).
- `SITE_AUTH_SECRET` (or `BETTER_AUTH_SECRET`) is required in production; development uses a fixed dev secret.
- `/apply/start` is implemented as the form action of `/apply/new` (a Server Action that redirects), so a
  refused form comes back with its values in the response and never in a URL. Same behaviour as the designed
  POST handler.

### Data and service layer
- The Db resolver is `versionedCountries`, wrapped in `devCountries()` outside production (db README "Changes
  after review" 3). Paid orders are rendered with `getCountryVersion(code, order.configVersion)`.
- After payment the traveler edits only through the fix flow; the service refuses anything else
  (`not_editable`), and the apply steps redirect a paid order to its confirmation.
- The webhook answers: 400 when `verifyWebhook` throws; 200 when the service accepted the event, recognised a
  duplicate (`alreadyProcessed`), or refused it but **recorded** it as an unmatched payment
  (`details.recorded === true`); 500 for any other failure, so the gateway retries.
- The site runs an outbox worker for the four order emails (after each paid webhook, and from
  `POST /api/jobs/outbox` with `JOBS_SECRET`). If the back office also drains the same topics, `SKIP LOCKED`
  keeps them from sending twice, but only one app should own it: **decision needed from the commander**.
- Decision download is a POST that answers 303 to the 60-second link from `issueDecisionLink`; `/files/[token]`
  serves the bytes with `Content-Disposition: attachment; filename="government-document.<ext>"` (the original
  file name is not stored by the service layer).
- The fix flow renders only traveler-level requested fields; a requested trip-level field would show no control
  (no config or back-office path produces one today).

### Pages and copy
- Legal pages are noindex (unreviewed drafts) and therefore not in the sitemap, although DESIGN 2.1 lists them.
  `confirmed` flags are never passed, so every pending marker shows.
- The sitemap and `robots: index` are given only to coming-soon pages and to offered countries that are Live **and**
  verified in the registry (`verification.fieldsVerified`), read from the real registry, not from `devCountries`.
  Today no offered country qualifies.
- `timing.illustrative` values are not stated as facts: the decision time and our filing promise are left out
  of the country facts, home cards and confirmation timeline when the config marks them illustrative (new
  messages `home.card.facts.short`, `confirm.timeline.*.meta.unconfirmed`). `latestDaysBeforeArrival` stays in
  use for the apply-by date and the window check even when illustrative, because the service layer applies it; `officialUrlPlaceholder`
  pages (Tanzania) show no official link.
- Fonts: no font download in this environment, so the `--font-sans` / `--font-serif` stacks fall back to system
  fonts. Switching Rubik / Frank Ruhl Libre on is a `next/font/google` change in `app/layout.tsx`.
- Strings added beyond DESIGN section 6 are at the end of `src/messages/en.ts` under "Additions by the coder".
- `fees.title.one` is a heading, not a plural pair.

### Security headers
- Every page is rendered per request (the root layout reads the request headers). The CSP uses a per-request
  nonce with `'strict-dynamic'` and no `'unsafe-inline'`; a prerendered page would ship Next.js scripts without
  the nonce and the browser would block them (seen in a production build before the change). Trade-off: the
  home, country, pricing and help pages are not served from a static cache; DESIGN 2.1 asked for static
  pages with revalidation. A hash-based CSP or Next's static nonce support would be needed to get that back.
- Development adds `'unsafe-eval'` and websocket `connect-src` for the dev server; the dev overlay's inline
  styles are blocked by the CSP in development (console noise only). The production build was checked with
  Chromium on home, country, coming-soon, pricing, help, legal, sign-in and apply/new: no CSP violation.

### Payments
- `/stub-gateway/*` answer 404 unless `PAYMENT_GATEWAY=stub`, `describe().live === false` **and** `NODE_ENV` is
  exactly `development` or `test`. The payments package's `PAYMENT_STUB_ALLOW_IN_PRODUCTION` does not open the
  site's fake page.
- The pay handler sends `startPayment`'s frozen lines to `createCharge`; the government line carries
  `original { amountMinor, currency, fxRate, fxSource, fxDate }` only when its currency is not ILS and it is not zero.

### Not built in release 1 (from DESIGN)
- Passport scan prefill (4.9): needs OCR (gap in `@evisa/db`).
- City combobox (4.3): needs a city search.
- `beforeunload` prompt during uploads and the three-step retry schedule are built; the "notice shown" record is
  written on every render of the Travelers step (the service call is idempotent per hash).

### Test environment
- The e2e runner uses `next dev --webpack`: Turbopack watches the whole monorepo, and the back office's build
  output and test artefacts made it reload our pages in the middle of a test.
- Playwright uses the preinstalled Chromium under `PLAYWRIGHT_BROWSERS_PATH` when the version it expects is
  not there (`E2E_CHROMIUM` overrides).


## C. After the review (`docs/reviews/site.md`), questions for Tal

Built with the default in the second column; each is a small change if decided otherwise.

| # | Question | Built |
|---|---|---|
| Q1 | Should an order exist before the email is verified? | **No** (review B1). The order is created only after the code is right; until then the trip answers wait in a sealed, HttpOnly cookie for up to 15 minutes (DESIGN 11.1). If you would rather create it first, the alternative is rate limit first and hide unverified drafts from My trips |
| Q2 | May the placeholder service fee reach production at all? | The "sample service fee" note shows in every environment while the fee or the brand is a placeholder. Refusing to show a price in production is one condition in `Fees.tsx` |
| Q3 | Do we crop and convert travelers' documents? | Copy says "A person on our team prepares them for the format the government accepts". If nobody does, the sentence goes |
| Q4 | Is production document storage encrypted at rest? | Copy no longer says "encrypted"; it says private storage only our team can open |
| Q5 | Who drains the outbox in production? | The site drains it after each paid webhook and from `POST /api/jobs/outbox`; confirmation says the receipt "is being emailed" |
| Q6 | Is a lockout of 10 failed codes per address per 24 hours right? It stops guessing, but an attacker who knows an address can block that traveler's sign-in for a day | 10 per 24 hours. **After Tal's decision 6:** the lockout blocks only the email code; "Continue with Google / Apple" never reads it, and the locked message offers them (docs/squads/auth-followups) |
| Q7 | Will the site run on more than one instance? | One assumed; the limiter must move to a shared store before a second instance |
| Q8 | Morocco's 13 statements with a box each on a 390 px screen | As designed |
