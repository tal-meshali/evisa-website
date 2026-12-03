# Review: `apps/site` (traveler site) and `packages/db/migrations/0100_site_auth.sql`

Reviewer pass over `apps/site` (app routes, Server Actions, route handlers, `src/lib`, `src/components`,
messages, tests) and the `site_auth` migration, against `docs/CONTRACTS.md`,
`docs/squads/traveler-frontend/DESIGN.md` (acceptance checklists in section 8), `UI-DESIGN.md`,
`ASSUMPTIONS.md`, `PROGRESS.md`, the app README and the `packages/db` README. No code was changed; this file
is the only file written.

## Verdict: approve with fixes

The site is in good shape where it matters most. Every order, application, upload, fix request and decision
download is bound to the signed-in email through the service layer, and every attempt to reach another
traveler's data failed (pages, Server Actions replayed with foreign ids, uploads, fix flow, decision links).
The CSP is per-request with a nonce, cookies are HttpOnly, no secret or server-only module reaches the client
bundle, the webhook refuses forged, tampered and replayed payloads, and axe finds nothing serious on any
screen of two full walkthroughs at 390 and 1440. Typecheck, unit tests, build and the 9 e2e tests pass.

One blocker (B1): `/apply/start` creates the user and the draft order **before** it applies the rate limit,
so anyone can create unlimited users and draft orders under any email address without a code, and those
drafts show up in the victim's My trips. The design puts the rate limit first. The should-fix list is mostly
spoofable rate limiting, passport data sent to the browser on the fix page, missing review-page states, copy
that promises things the code does not do, and test gaps.

## What was run

| Check | Result |
|---|---|
| `pnpm --filter @evisa/site typecheck` | passes |
| `pnpm --filter @evisa/site test` | 2 files, 18 tests, all pass |
| `pnpm --filter @evisa/site build` | passes; every route dynamic (`ƒ`). Logs `marketing quote failed MA/VN QuoteError` during the build (N12) |
| Client bundle grep (`.next/static`) | no secrets, no `pg`, `better-auth`, `drizzle`, portal code or `node:crypto`; `officialUrl` only as a prop name |
| `pnpm --filter @evisa/site test:e2e` | 9 passed (2.7 min), exit 0 |
| Scratch server: `next dev`, `NODE_ENV=development`, port 3000, on a scratch database from `createTestDatabase()` with the seed, torn down afterwards | used for everything below; `evisa_dev` not touched; port 3001 (back office) not touched |
| HTTP-level attacks (fetch scripts) | sign-in brute force and lockout, rate limits with and without spoofed `X-Forwarded-For`, unauthenticated `/apply/start`, IDOR on every apply / trips / fix / download route, Server Action replay with foreign ids, CSRF (cross-origin and missing Origin), open redirect via `next`, uploads (type spoofing, SVG, path traversal names, 11 MB, 20 MB), signed file links (replay, tamper), webhook (forged, tampered, replayed, cancelled charge), jobs route |
| Response headers and cookies | CSP with nonce and `strict-dynamic`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, HSTS; session cookie `dv_site.session_token` HttpOnly, `SameSite=Lax`, 30 days |
| Playwright walkthroughs (MA at 1440, LK at 390) from home through the stub payment to confirmation, `deviceScaleFactor: 1` | axe (WCAG 2.0 to 2.2 A/AA plus best practice) on every screen; overflow; `h1` count; `style=` in SSR HTML; focus after a refused Continue and after `?payment=back`; declarations unticked; XSS payload in a trip text field; screenshots looked at |
| Privacy grep | page HTML and RSC payloads, URLs, cookies, web storage and server log searched for the seeded passport numbers and birth dates |

Scripts and screenshots are in the reviewer scratch directory
`/tmp/claude-0/-home-claude/49e1708e-5998-5918-9364-62742d09a733/scratchpad/env/` (`lib.mjs`, `t1.mjs` to
`t12.mjs`, `wh.mts`, `shots/`). Each finding below has a reproduction that does not need them.

## What held (no action)

- **Ownership.** Signed in as a second traveler, every GET of another traveler's `/apply/[orderId]/…`,
  `/trips/[orderNo]/fix/[requestId]` and decision download showed the no-access state or "unavailable".
  Add / remove traveler, continue, pay and fix "send" posted with foreign ids redirected without effect (the
  victim's order kept its two applications). Uploads with a foreign order id were refused (401 / 404 / 422).
  `saveAnswersAction` replayed with the victim's `orderId` and `applicationId` returned
  `{ ok: false, code: 'not_found' }`. Bound Server Action arguments are plain JSON, so this matters: the
  service layer's `requireOwner` is what holds, and it does.
- **Sign-in.** Codes are consumed atomically; five wrong codes lock the code, and the correct code after the
  lock is refused. Sign-out deletes the session server-side (the old cookie then redirects to sign-in).
  Sign-out cross-origin or with no Origin is refused (403). The email is never in the URL; `one-time-code`
  autocomplete is set.
- **Open redirect.** `safeNext` (`src/lib/session.ts:53`) rejects `//`, `https:`, `@`, backslash and
  `/tripsevil`; every `Location` the site sends starts with `SITE_URL`.
- **CSRF.** Form posts check Origin (or `Sec-Fetch-Site: same-origin`) against `SITE_URL`; cross-origin posts
  are 403. Server Actions refuse a foreign Origin (with a 500, see N9).
- **Uploads.** HTML disguised as PNG or PDF and SVG are refused by content sniffing; the client file name is
  ignored and the object key is `orders/<orderId>/<uuid>`; an unknown document kind is refused; 11 MB is
  refused with the size message.
- **Decision download.** 303 to a 60-second signed `/files?token=…` link; the served file's SHA-256 equals the
  stored file's; `Content-Disposition: attachment`, `Cache-Control: no-store`; a tampered token lands on
  `/trips?download=expired`.
- **Webhook and stub gateway.** Missing or wrong signature 400; amount tampered after signing 400; exact replay
  200 and idempotent; a new event id for a paid charge 200 and idempotent; a success event for a cancelled
  charge is recorded as unmatched, not applied. The jobs route is 404 without its secret. The return page
  never marks an order paid.
- **XSS.** `<img src=x onerror=…>` and `<script>` typed into a trip text field are stored and rendered as text;
  no dialog fired anywhere. No `dangerouslySetInnerHTML` outside the nonce'd JSON-LD.
- **Privacy.** No passport number or birth date in any URL, cookie, web storage or the server log; My trips
  and confirmation show no passport number or date of birth; only the HttpOnly session and pending-email
  cookies exist.
- **Accessibility and layout.** Zero axe violations of any impact on every apply screen at 390 and 1440 (home
  has one moderate best-practice item, N3). No horizontal overflow, one `h1` per page, no `style=` in the
  server HTML. A refused Continue moves focus to `#error-summary`; `?payment=back` focuses its notice.
  Morocco's 13 declarations each have their own unticked box, there is no "select all", and submitting with
  none ticked returns `?e=decl-missing` with zero consents recorded. Exactly one fee block is visible at each
  width. The pay button reads "Continue to payment · ₪198.00" and the redirect notice sits above it.
- **Code.** Small, readable modules; the form renderer is config-driven as designed; version conflicts reload
  the server's answers instead of overwriting; secrets and DB access are server-only.

## Blockers

### B1. `/apply/start` creates the user and the draft order before the rate limit, for any email, without a code

`src/actions/start.ts:58-77`. The action runs `travelerActor(email)` (which calls `ensureUser`,
`src/lib/session.ts:27`), `createDraftOrder` (line 62) and `saveTripAnswers` (line 66), and only then calls
`sendSignInCode` (line 75), which is where the 5-per-address and 10-per-IP limits live. DESIGN 2.6 orders it
"Origin check; rate limit; validate …; ensureUser; createDraftOrder", and DESIGN 1.4 says `/apply/start`
shares the code-email limits.

Effect: an unauthenticated visitor can create unlimited `users` rows and draft orders under any address. The
drafts, with whatever trip answers the attacker typed, appear in the victim's My trips as "Continue
application" the next time the victim signs in. Rate-limited requests still create the order; only the email
is suppressed.

Reproduction (scratch database): with no cookie, POST the `/apply/new` start form for Sri Lanka eight times
with `email=traveler2@example.test` (and a varied `X-Forwarded-For`, though the email limit alone shows it
after five). `SELECT count(*) FROM orders o JOIN users u ON u.id = o.user_id WHERE u.email =
'traveler2@example.test'` went from 1 to 9; no code was ever entered.

Fix: call the rate limiter (a new `allowStart(email, ip)` that takes the same slots) before
`travelerActor`, and return `country.start.limit` without touching the database when it refuses. Better
still (question Q1 for Tal): create the order only after the code is verified, keeping the trip answers in
the short-lived pending cookie or a server-side pending row keyed by it. Either way, add an e2e test that
asserts the order count does not grow after the limit.

## Should fix

### S1. The IP rate limit trusts the first `X-Forwarded-For` entry; the limiter map never shrinks

`src/lib/ratelimit.ts:30` takes `x-forwarded-for.split(',')[0]`, which the client controls. With a different
spoofed value per request, 12 of 12 code emails to 12 addresses went out from one client (limit is 10 per
IP). `hits` (`ratelimit.ts:10`) keeps one array per key forever, so a spray of spoofed IPs grows memory
without bound, and the limiter is per process (not shared between instances).

Fix: take the client IP from the hop your proxy appends (the last entry, or a configured number of trusted
hops), or from the platform's request IP; prune empty keys on each `take`; and move the store to Postgres or
Redis before running more than one instance.

### S2. Brute force of a code is limited per code, not per address

Five codes per hour per address times five attempts each gives about 25 guesses an hour against a known
email (about 1 in 40 000 per hour, roughly 1.8% a month if sustained). There is no lockout across codes.
better-auth's own rate limit is switched off (`src/lib/auth.ts`, `rateLimit` disabled).

Fix: count failed verifications per address in a sliding window (for example 10 per day) and refuse to send
or verify past it; or enable better-auth's rate limiter on `/email-otp/*` with a database store.

### S3. The fix page sends the traveler's full answers, including passport number and birth date, to the browser

`app/trips/[orderNo]/fix/[requestId]/page.tsx:127` passes `initialAnswers={app.answers}` to the client
renderer. Only the requested fields are shown, but the RSC payload carries all of them.

Reproduction: open a fix request that asks for one document (DV-20003 in the seed), view source or the RSC
response: `"passport.number":"ZZ1000030"` and `1990-03-15` are present. DESIGN 8.12: "exactly the requested
fields … nothing else"; 8.1: no passport-grade value in any request other than save and upload.

Fix: pick only the requested keys (plus anything a visible field's rule depends on) before passing answers.

### S4. Review page has no too-late or not-served state

`app/apply/[orderId]/review/page.tsx:133-143` handles early, paused, no fees and no gateway, but not
`too_late` or `not_served`; `review.late.*` messages are unused. In practice the step guard sends the
traveler back to Trip with the generic "finish the earlier steps first" notice, which does not explain that
the last safe day has passed (DESIGN 2.11 and 8.8).

Fix: compute the requirement on review and render the `review.late.*` notice (no pay button, official link)
before the guard redirects; make the guard pass through for this state.

### S5. `error.apply.saved` is never shown

`app/error.tsx` never sets `inApply`, and there is no `app/apply/[orderId]/error.tsx`. A crash inside the
apply flow shows the generic error, not "your answers are saved" (DESIGN 6.x error copy).

Fix: add `app/apply/[orderId]/error.tsx` that renders the shared error component with `inApply`.

### S6. Uploads over about 16 MB return an unhandled 500

`app/apply/[orderId]/documents/upload/route.ts:11` calls `request.formData()` without a guard. A 20 MB body
fails with "Failed to parse body as FormData" and a 500; the tile then says "check your connection" instead of
the size message. (11 MB is refused correctly.)

Fix: check `Content-Length` first and wrap `formData()` in try/catch, answering the same `size` rejection as
the in-code check.

### S7. Copy promises things the code does not do

- `src/messages/en.ts:380` `docs.lead.gov`: "We crop and convert them to the format the government accepts."
  There is no crop or convert code in the site or the packages.
- `en.ts:383` `docs.storage`: "stored encrypted". The development `LocalDiskFileStore` writes plain files;
  true only if production storage is encrypted at rest (Q4).
- `en.ts:399` `upload.photo.ok`: "Brightness and size are fine" is shown even when the browser check was
  skipped (HEIC, no JavaScript); 8.7 also asks that the done message claim nothing that was not checked.
- Confirmation says the receipt was sent; it is queued in the outbox, and nothing in this app drains it (Q5).

Fix: reword to what is true ("A person on our team prepares them for the government's format"), and show
the brightness sentence only when the check ran.

### S8. Production fee note hidden; `SITE_URL` and the auth database fall back silently

- `src/components/Fees.tsx:27` hides the "placeholder service fee" note when `NODE_ENV=production`, so an
  illustrative value is presented as a real price in production. Refuse to render a price (or fail the build)
  when the fee is a placeholder in production instead (Q2).
- `src/lib/env.ts:3` defaults `SITE_URL` to `http://localhost:3000`. In production, a missing variable makes
  every POST fail the Origin check (403) and turns off `Secure` cookies (`auth.ts:32`, `start.ts:79`). Throw
  at start-up when `NODE_ENV=production` and `SITE_URL` is missing or not https.
- `src/lib/auth.ts:20` falls back to the owner connection string `postgres://evisa:evisa@…/evisa_dev`. Require
  `DATABASE_URL` and use the application role.

### S9. Documents tiles: no drop target and no camera capture

`src/components/DocumentTile.tsx:152`: the `FileButton` has no `capture` attribute and the tile has no drop
handler. DESIGN 8.7: "At 390 'Take a photo' opens the camera; at 1440 a file can be dropped on the tile." Both
fail.

Fix: add `capture="environment"` on a second "Take a photo" input on narrow screens, and `onDragOver` /
`onDrop` on the tile that feeds the same upload path.

### S10. Trip email hint loses its privacy link; doubled "(optional)"

- `app/apply/new/page.tsx:34` strips the tags from `trip.email.hint`, so "How we use your data" is plain text,
  not a link; `EmailHint` in `src/components/TripLead.tsx:18` that would render it is unused.
- `src/components/FormRenderer.tsx:392` appends `form.optional` to labels that already say "(optional)" in
  the Sri Lanka config, giving "… (optional) (optional)".

Fix: render the hint with `Rich` (or use `EmailHint`); strip a trailing "(optional)" from config labels or
fix the config text.

### S11. `/files` loses its `no-referrer`

`src/lib/files.ts:23` sets `Referrer-Policy: no-referrer`, but `next.config.ts:43` applies
`strict-origin-when-cross-origin` to every route and wins (observed on the response). The bearer token is in
the query string; keep `no-referrer` on that route by excluding `/files` from the global header rule.

### S12. Test gaps

The e2e suite passes but misses the risky paths:

- Decision download checks only the `%PDF` prefix, not the hash (DESIGN 8.11 asks for the hash).
- The second-user test only GETs pages and a made-up decision id; no Server Action replay, no fix-flow IDOR,
  no upload IDOR. It is skipped if the first test fails.
- Nothing covers B1, the rate limits, wrong / expired / locked codes, `next` validation, version conflicts,
  offline "Not saved", no-JavaScript submit, or the stub routes being 404 when `PAYMENT_GATEWAY` is not
  `stub` (the current 404 test uses an unknown reference, which would 404 anyway).

Fix: add these as HTTP-level tests (fast, no browser), and assert the hash.

## Nits

- N1. Footer says the private-company sentence twice (`src/components/Chrome.tsx:32` joins `footer.private`
  and `notGovernmentLine`, which say the same thing).
- N2. Compact stepper reads "Step 4 of 4 · Review and pay · Review and pay": `ApplyShell.tsx:84` passes the step
  name and the `Stepper` adds it again.
- N3. Home: axe `landmark-unique` (moderate) on `#destinations`; give the two regions distinct labels.
- N4. `app/visa/[slug]/page.tsx:36` builds "N months / N days" in English outside the messages; `:144` falls back
  to the literal `'white'`; `:183` and `:218` pass `official ?? ''`, producing `<a href="">` when a country has
  no official URL.
- N5. `en.ts:184` hard-codes "Sunday to Thursday" instead of `POLICY.workWeek`.
- N6. The "too many attempts" message shows only on the request that tripped the lock; the next wrong entry
  says "wrong code" again.
- N7. Destination read-only field shows its "start another application" link above the value.
- N8. Fix page: `not_editable` / `not_found` show the generic "Not saved" with a Try again that can never
  succeed.
- N9. A Server Action with a foreign Origin returns 500 (Next's refusal); harmless, but noisy in logs.
- N10. `safeNext` accepts `/trips/../../x` (same-origin only, so not exploitable); normalise with `new URL`.
- N11. Uploaded HEIC and WebP are stored with the extension `bin`.
- N12. The build logs `marketing quote failed` for MA and VN because there are no FX rates at build time; pages
  are dynamic anyway, so skip the quote at build or log once at debug level.
- N13. HSTS is sent in development on `http://localhost`; send it only when `SITE_URL` is https.
- N14. "to be safe" appears on country and check pages (`en.ts:146`, `:159`); 8.8 forbids "safe" only on review,
  so fine, but worth a look against the tone rules.
- N15. Migration `0100_site_auth.sql:59-61` grants to `evisa_app` only `IF EXISTS` and has no
  `ALTER DEFAULT PRIVILEGES`, so a later table or a role created after the migration gets no grants; nothing
  deletes expired `verification` or `session` rows. Add default privileges and a cleanup in the jobs route.

## Acceptance checklists (DESIGN section 8)

Ticked from the walkthroughs and attacks above; "not verified" where I did not exercise it.

| List | Result |
|---|---|
| 8.1 Every page | Header/footer: pass (footer duplicate, N1). Literal copy: fail in places (N4, N5). No `style=`: pass. No overflow at 390: pass (320 and 200% zoom not verified). One `h1`, skip link, landmarks: pass (N3). Passport values: fail on the fix page (S3), pass elsewhere. No timers or pre-ticked boxes: pass. Axe: pass (no serious/critical). Focus ring, 44 px, reduced motion: not verified beyond spot checks |
| 8.2 Home | Hero private line, two fee rows, coming soon without price, check form to country page: pass. Search, gallery keys: not verified |
| 8.3 Country | Official FAQ first and open, fees in shekels with original currency, coming-soon page: pass. Official link when none configured: fail (N4) |
| 8.4 Pricing, help, legal | Pass; help days hard-coded (N5) |
| 8.5 Trip | Email first, code flow, step URLs need a session: pass. "Nothing saved" before Continue: fail in effect (B1 creates data before the code). Hint lacks the privacy link (S10). Near-miss domain, conflict, no-JS: not verified |
| 8.6 Travelers | Notice placement, error summary focus, add/remove, `autocomplete="off"` on passport fields: pass. Conflict in two browsers, network blocked, scan: not verified (conflict code read and looks right) |
| 8.7 Documents | Tiles per config, retention days, type and size refusal: pass. Done photo message claims unchecked things: fail (S7). Camera and drop: fail (S9). Over-16 MB: fail (S6) |
| 8.8 Review and pay | No card fields, declarations unticked and per statement, pay button text, one fee block, missing-box refusal records nothing, `?payment=back` focus: pass. Too late: fail (S4) |
| 8.9 Payment return and confirmation | Return page does not mark paid, confirmation has no passport data, paid step URLs go to confirmation: pass. Receipt "sent" wording: S7 |
| 8.10 Sign in | Pass (N6 for the lock message) |
| 8.11 My trips | Signed-out redirect, approved download, other account blocked: pass. Hash equality verified by hand, not by the test (S12). Purged and refused states: not verified |
| 8.12 Fix flow | Owner only, send resolves: pass. "Nothing else" sent to the browser: fail (S3) |
| 8.13 Decision email | Not in this app; not reviewed |

## Questions only Tal can answer

- Q1. Should an order exist before the email is verified? The design says yes (create, then send the code).
  Creating it only after the code would remove B1's spam vector entirely, at the cost of holding trip answers
  in a pending cookie for up to 15 minutes.
- Q2. Is the placeholder service fee allowed to reach production at all? If not, the site should refuse to
  show a price (S8) until the real fee is set.
- Q3. Do we crop and convert travelers' documents? If a person on the team does it by hand, the copy should say
  so; if nobody does, the sentence goes (S7).
- Q4. Is production document storage encrypted at rest (S3 SSE or similar)? The "stored encrypted" line depends
  on it.
- Q5. Who drains the outbox in production (receipt, sign-in code, resume link)? The site writes to it; until
  something sends, the confirmation page's "we sent your receipt" is not true.
- Q6. Is roughly 25 code guesses an hour per address acceptable, or do you want a daily cap per address (S2)?
- Q7. Will the site run on more than one instance? If so the in-process rate limiter (S1) needs a shared store
  before launch.
- Q8. Morocco's 13 government statements each get their own box, as designed. Confirm that is wanted on a 390 px
  screen; it is long.
