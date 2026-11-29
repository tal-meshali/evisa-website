# Back office review: `apps/backoffice`

Reviewer: independent review of the Back office squad's app. Date: 2026-11-29.
Scope: `apps/backoffice` (all source, tests and e2e) and `packages/db/migrations/0200_backoffice_auth.sql`,
checked against `docs/CONTRACTS.md`, `docs/squads/back-office/DESIGN.md` (including its acceptance
checklists), the app README, `ASSUMPTIONS.md`, `PROGRESS.md` and the package READMEs. No code was changed.

## Verdict: approve with fixes

The app holds up well. Most of the ground rules hold even against hand-made server-action requests, the
authorization model is applied in two layers, and axe found nothing on any screen. One finding is a blocker:
the step-up code has no attempt limit, and it is the only thing guarding refunds and the Live switch. It
breaks an explicit design rule, and the fix is small. The should-fixes are mostly cases where a rule is
enforced only in the browser or only by convention, plus two places where the access log is less useful than
it should be.

| | Count | Items |
|---|---|---|
| Blocker | 1 | B1 step-up code can be brute-forced |
| Should-fix | 10 | S1 to S10 |
| Nit | 12 | N1 to N12 |

## How this was tested

- I read every file in `apps/backoffice` (app, components, lib, proxy, config, scripts, tests, e2e) and the
  migration.
- I ran the four required commands. The results are under "Test runs and test quality".
- I ran the app on port 3001 with `NODE_ENV=development` against a scratch database made with
  `createTestDatabase()` and the e2e seed (DV-20001 to DV-20007, all fake). The harness was a throwaway script
  outside the repo. It invited the two staff accounts, enrolled them with a TOTP computed from the shown
  secret, and dropped the database on exit. `evisa_dev` was never touched.
- To attack the server, I called server actions directly from a signed-in Playwright page. I sent the real
  wire format (`Next-Action: <id>`, `Accept: text/x-component`, multipart `_1_<field>` and
  `0=[{},"$K1"]`), with the action ids taken from the dev `server-reference-manifest.json`. "Direct POST" below
  means this format. It is what any signed-in staff member can send from devtools.
- Accessibility: I ran axe-core 4.14.1 (WCAG 2.0/2.1 A and AA) and took full-page screenshots at 1440x900,
  deviceScaleFactor 1. I also checked 1024 and 480 wide, the tab order, dialog focus and Esc, and
  copy-and-advance.
- Teardown: the dev server on 3001 is stopped and my scratch database is dropped.
  `evisa_test_mx2ckzcd_52e5482bda` is still there with no connections. It was created after mine, so I left it
  alone; it is probably the site reviewer's.

## What held under attack

These were tried and held. Nothing needs doing.

**Authentication**
- Wrong password and unknown email give the same message and about the same timing.
- Sequential password failures lock the account after 5 attempts, and case or whitespace variants of the email
  share the lock.
- Five wrong sign-in codes lock the account, and recovery codes are refused while it is locked.
- A recovery code works once. An invite link works once. Short passwords are refused.
- A half-open session (password only, or codes shown but the box not ticked) is redirected to `/enrol` on
  every app route, and `/files` answers 401.
- The 8-hour absolute timeout works. A session whose `createdAt` was moved back 9 hours gets
  `307 /sign-in`, and its row is deleted. My first probe said otherwise; that was a mistake in the probe,
  which picked the wrong session row.
- Sign out everywhere ends the other browser's session.
- `bo_session` is HttpOnly, SameSite=Strict and host-only. It is Secure whenever `BACKOFFICE_URL` is https.

**Authorization**
- As agent, direct POSTs of override, switch country, refund, resolve report, and take or release an
  admin-held order are all refused. The service also refuses an agent reassigning someone else's order
  (`admin_required`).
- A cross-site POST (foreign `Origin`) to a server action is refused ("Invalid Server Actions request"). This
  plus `SameSite=Strict` covers CSRF.

**Ground rules**
- Mark as submitted is refused while any step is unticked.
- A decision cannot be recorded with another application's decision document (`decision_incomplete`).
- Request info refuses the traveler's passport number, plain or with spaces, and does not echo it.
- A search typed in the search field is POSTed. The URL stays `/applications`, the field is cleared, the
  notice shows, the number is in no request URL and no HTML, and one `passport_search` access row is written.
  A partial number gets the passport-specific empty text.

**File links**
- Opening a document writes one `document_open` row.
- `/files` answers `no-store`, inline, and only for JPEG, PNG and PDF.
- Without a session it answers 303 to sign-in. After 60 seconds it answers 410.

**Security headers and build**
- These headers are sent:
  - a nonce-based CSP with `strict-dynamic`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`
    and `frame-ancestors 'self'`;
  - `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow, noarchive`;
  - a robots meta tag, `Referrer-Policy: no-referrer`, nosniff, `X-Frame-Options`, COOP, CORP and HSTS.
- `robots.txt` disallows everything.
- No client chunk contains server code or secrets. I searched the build for the dev secret, `DATABASE_URL`,
  `postgres://`, better-auth, `createDbFromEnv`, `buildAssistSheet`, `officialUrl` and `node:crypto`.

**Accessibility**
- axe found 0 violations on all of these: sign-in, queue, the four detail tabs, order page, account, assist
  pop-out (1440 and 480), countries, country detail and refund.
- There is no page-level horizontal scroll at 1440 or 1024.
- The decision dialog takes focus, keeps it inside (12 Tabs stay in the dialog), closes on Esc, and returns
  focus to its opener.
- Copy writes the value, and the live region says "Copied Surname. Next: Middle and given name."
- Copy buttons have names like "Copy Surname".

**Migration 0200**
- It is fine. The `bo_auth` tables are owned and granted correctly to `evisa_app`. The index on
  `twoFactor.secret` matches the library's lookups.

## Blocker

### B1. The step-up code has no attempt limit

`app/(auth)/actions.ts:152-160` (`stepUpAction`) calls `auth.api.verifyTOTP` with the session.

**The problem**
- better-auth's lockout (`lib/auth.ts:115`, `accountLockout`) applies only to the sign-in path, which uses the
  `bo_two_factor` cookie. The session path never counts failures.
- DESIGN section 2, rule 4 says "Wrong code: same generic message, same limit", and rule 8 makes this code the
  only gate on refunds and on switching a country Live or Draft.
- Someone at an unattended, signed-in admin browser can therefore guess the code without limit. About 3 codes
  in 10^6 are valid at any moment, so a parallel script finds one in hours.

**Reproduction** (as admin, step-up older than 15 minutes)
1. Direct POST `stepUpAction` with `code=000000`, 30 times.
2. Each answer is "not right". `bo_auth."twoFactor"."failedVerificationCount"` stays 0, and nothing locks.
3. POST the correct code. It is accepted.

**Fix**
- Count step-up failures in `lib/lockout.ts` under its own key (for example `code:<userId>`).
- After 5 failures, refuse step-up for 15 minutes and delete the session. That forces a fresh sign-in, which
  the account lockout does cover.
- Add an e2e or unit test.

## Should-fix

### S1. A TOTP code can be used twice

`lib/auth.ts:110-115`: better-auth does not remember the last accepted time step.

**The problem**
- One observed code signs in twice, and also passes step-up twice.
- Combined with B1, or with someone watching over a shoulder, this widens the window.

**Reproduction**
- Sign in with code X. In a second browser, sign in again within the same 30 seconds with the same X. Both
  succeed.
- Likewise, step-up with code X twice. Both are accepted.

**Fix**
- After every successful `verifyTOTP` (sign-in, step-up, enrolment), store the accepted step per user, for
  example in `rateLimit` under the key `totp:<userId>` with the step number.
- Refuse any code whose step is not greater than the stored one.

### S2. Parallel wrong passwords get past the 5-attempt lock

`app/(auth)/actions.ts:29-39` together with `lib/lockout.ts:14-27`: `isLocked()` is read before
`signInEmail`, and the failure is recorded afterwards. Requests that run at the same time all pass the check.

**Reproduction**
- Fire 25 wrong-password sign-ins for `agent@staff.test` at once.
- `rateLimit.count` ends at 12, so 12 passwords were checked instead of 5.

**Fix**
- Reserve the attempt before checking the password: atomically increment the counter
  (`INSERT ... ON CONFLICT ... RETURNING count`) and refuse if the result is over 5.
- On success, decrement or clear it.

### S3. Staff can open unpaid orders, including passport data

`app/(app)/orders/[orderNo]/[applicationId]/page.tsx:48` and the order page.

**The problem**
- DESIGN section 3: "Agent: everything on any **paid** order". CONTRACTS also says the queue lists only paid
  orders.
- The queue does hide unpaid orders, but the pages and actions do not check payment. Order numbers are
  sequential, so unpaid orders can be found by guessing.

**Reproduction** (as agent)
- GET `/orders/DV-20001/<applicationId>`. DV-20001 is unpaid.
- The answer is 200 with the traveler's passport number in the page, and three access rows are written.
- `openDocumentAction` and `storeDecisionFileAction` also work on that draft.

**Fix**
- In the detail and order pages, and in every order action, answer `notFound()` when the order has no
  `paid_at`.
- Better still, ask Backend to refuse unpaid orders in `getApplicationDetail`, `getOrderOverview` and
  `issueDocumentLink` for staff actors, so the rule lives in one place.

### S4. The server does not require the first-person statement on a by-hand step

`app/(app)/orders/actions.ts:212`: the statement is required only when the client sends `byHand=1`.

**The problem**
- DESIGN 6.2: a by-hand step needs the person's own tick.
- The client decides whether the step is by-hand, so a request can leave the flag out and skip the statement.

**Reproduction** (as agent, on DV-20004)
- Direct POST `tickStepAction` with the step key `noticeDeclaration`, `byHand=0` and no `statement`.
- The step is ticked. The screenshot `detail-submission` shows it ticked "By hand" with no statement given.

**Fix**
- Look up whether the step is by-hand from the country config on the server, and ignore the client's
  `byHand`.

### S5. The server does not check that the decision document was opened

`app/(app)/orders/actions.ts:338`: "open the file before confirming" is enforced only by the client's
`checked=yes` field, and the confirm screen can be skipped with a direct POST.

**Fix**
- Require a `document_open` access row by this staff member for the stored decision document, written since
  the file was stored, before `recordDecision` runs.

### S6. A passport number in `?q=` is searched before the app drops it

`app/(app)/applications/page.tsx:35-52`.

**The problem**
- The comment at line 35 says the term is "dropped before anything is searched". It is not.
- The page runs the search and writes a `passport_search` row. It returns `200` with the number in the RSC
  payload. Only then does it issue a soft `redirect()`: the response contains `NEXT_REDIRECT` and a meta
  refresh, because streaming has already started.
- The request line with the number is also in the server log.

**Reproduction** (signed in)
- GET `/applications?q=ZZ1000020` without following redirects. The answer is 200, the body contains
  `"q":"?q=ZZ1000020"`, and the `passport_search` count goes from 2 to 3.
- The browser ends on `/applications` about a second later.

**Fix**
- In `proxy.ts`, when `q` on `/applications` fails `classifySearch(q).urlSafe`, answer `303` to the URL
  without `q` before rendering.
- Keep the lookup-based redirect only for terms that are URL-safe.

### S7. The auto refresh keeps the server session alive and floods the access log

`components/Refresher.tsx:11-13` calls `router.refresh()` every 60 seconds and on focus.

**The access log**
- Every refresh of a detail page calls `applicationDetail` and `filingView` again.
- One tab left open on the Submission tab for 185 seconds wrote 3 `detail_view` and 3 `assist_view` rows.
  That is about 120 rows per hour per tab, and it buries the rows that matter.

**The session**
- Every refresh is also a request that extends the server-side idle window: `updateAge: 60`. I measured
  `expiresAt` reset to 30 minutes by one plain GET.
- The comment in `components/IdleGuard.tsx:4-6` says the opposite ("a tab that only refreshes itself does not
  keep the session alive").
- The 30-minute idle rule therefore depends only on client JavaScript.

**Fix**
- Write the access row only on a navigation, not on a refresh. For example, pass `purpose: null` for
  refreshes, or have the service skip a row identical to one written in the last N minutes.
- Do not extend the session on refresh. One way is to send refreshes with a header that `proxy.ts` uses to
  call `getSession` with `disableRefresh`. Another is to raise `updateAge` and let `keepAliveAction` alone
  extend the session.
- Correct the comment.

### S8. The countries table hides the Live/Draft switch at 1440

`app/(app)/countries/page.tsx:67`.

**The problem**
- The table is 1596 px wide inside a 1154 px wrapper (`overflow-x: auto`).
- At 1440, "Field list" is cut off mid-word, and "Portal terms" and "Switch" (the admin's main action on
  this page) are off screen. Nothing shows that the table scrolls. See the `countries` screenshot.

**Fix**
- Drop or merge columns (for example, put the government fee lines under Filing, and Config version into
  State), or move the switch to the country detail page.

### S9. Making new recovery codes asks for the password, not a fresh code

`app/(auth)/actions.ts:182-189`.

**The problem**
- DESIGN section 2, rule 7: "make ten new ones after a fresh authenticator code". The code uses the password
  instead.
- The account page also does not show how many codes are left, which the same rule asks for.

**Fix**
- Require a fresh step-up (`mfaFresh`, or the step-up dialog) before `generateBackupCodes`.
- Show the remaining count from `twoFactor.backupCodes`.

### S10. The keyboard shortcuts are not built but are offered

DESIGN lists `?`, `g a`, `/`, `j`/`k` on the queue, `1`–`4`, `[ ]`, `c`, `r` and `s`.

**The problem**
- Only `j`/`k`/`n`/`p` exist, and only when focus is already on a Copy button in the assist panel. In my run,
  pressing `j` after a Copy did not move focus.
- `ASSUMPTIONS.md` does not list the rest as not built, yet `/account` offers a "keyboard shortcuts" toggle
  (`app/(app)/account/page.tsx:16`).

**Fix**
- Build them, or list them as not built and hide the toggle until they exist.

## Nits

- **N1. Nested form in the decision dialog.** `components/dialogs/DecisionForm.tsx:62-75`: the confirm form
  renders `DocumentOpen`, whose viewer dialog contains a `<form method="dialog">`
  (`components/detail/DocumentOpen.tsx:72`). The e2e log shows React's "`<form>` cannot be a descendant of
  `<form>`" for every decision. Fix: render the viewer outside the `ActionForm`, or close it with a button and
  `dialog.close()`.
- **N2. Warning about `encType`.** `DecisionForm.tsx:96` passes `encType="multipart/form-data"` with a
  function action, and React warns that it is overridden. Fix: remove it.
- **N3. Unsandboxed PDF viewer.** `components/detail/DocumentOpen.tsx:66`: the iframe for traveler-uploaded
  PDFs has no `sandbox`. The CSP and same-origin `/files` limit the risk. Fix: add `sandbox` (Chrome's viewer
  still renders).
- **N4. Page titles don't say which page.** Every detail tab is titled "Applications · Back office"
  (`[applicationId]/page.tsx:28`), and the pop-out is titled "Back to the application"
  (`(popout)/.../assist/page.tsx:17`). Fix: use `generateMetadata` to give the order number and tab.
- **N5. Preference cookies are never Secure.** `bo_theme` and `bo_shortcuts` (`app/(auth)/actions.ts:177-178`)
  and `bo_queue_return` (`proxy.ts`) are set without `secure`. They are harmless, but the design says all
  `bo_` cookies are Secure. Fix: reuse the `secure` flag from `lib/auth.ts`.
- **N6. No attempt limit at enrolment.** Wrong codes at `/enrol` (`confirmEnrolmentAction`, line 95) have no
  limit; I tried 12. The impact is low because the password is already proven. Fix: use the same counter as
  B1.
- **N7. Dead code.** `termFromUrl` (`lib/search.ts:39`) is unused. `nextCopyRow` and `reportKindKeyOf` are
  used only by tests.
- **N8. Duplicated messages.** The whole messages dictionary (40 to 50 KB) is copied into 10 client chunks,
  about 490 KB in all. Fix: pass the client components only the labels they need.
- **N9. A refusal message that can't be filled.** `lib/refusals.ts`: `genericRefusal` for
  `refund_exceeds_line` reads `refundableText`, which the service never sends. `refundAction` formats its
  own message, so it is unreachable today; remove it or fix it.
- **N10. Duplicate buttons on the Submission tab.** "Open the official portal" and "Report form changed" each
  appear twice (the steps column at `SubmissionTab.tsx:286`, and the assist panel).
- **N11. The filing is loaded, and logged, after filing.** `SubmissionTab.tsx:119` calls `filingView`, which
  writes an `assist_view` row, even after filing, when the sheet is hidden.
- **N12. Docs overstate.** The README's unit-test list ("mapping, deadline, search, refusals, messages") is
  really one `views.test.ts`. The IdleGuard and `?q=` comments are covered in S6 and S7.

## Test runs and test quality

**Results**

| Command | Result |
|---|---|
| `pnpm --filter @evisa/backoffice typecheck` | pass |
| `pnpm --filter @evisa/backoffice test` | 3 files, 25 tests, all pass |
| `pnpm --filter @evisa/backoffice build` | pass; every route dynamic except `robots.txt` |
| `pnpm --filter @evisa/backoffice test:e2e` | 7 passed in 2.4 minutes, exit 0; the browser log shows N1's nested-form warning |

**Quality**
- The e2e tests cover the happy paths well: invite, enrol, sign-in, the Sri Lanka and Vietnam flows to a
  decision, agent vs admin in the UI, and the admin pages.
- `e2e/02-flows.spec.ts:179` asserts `passport-notice OR main`. That is always true, so the passport-search
  test proves only that the URL is clean. Fix: assert the notice itself.
- Admin-only actions are tested only by hiding buttons in the UI. Nothing POSTs an action as an agent. The
  findings above came from exactly that gap. Add a test that calls the actions directly.
- `markReady`'s override loop (lines 26-30) never runs for the agent account, because the overrides are
  admin-only. It is dead.
- Nothing tests step-up, recovery codes, code replay, the idle or absolute timeout, sign out everywhere, or
  the 410 for an expired link. B1, S1 and S2 would each have been caught by one test.

## Questions only Tal can answer

1. Lockout as denial of service: anyone who knows a staff email can lock that account for 15 minutes,
   repeatedly. Is that acceptable (and is the remedy that the admin waits it out), or should the lock be per
   email plus IP?
2. Unpaid orders: should staff ever see an unpaid draft, for example to help a traveler on the phone? If yes,
   which parts, and should it be logged differently? (See S3.)
3. By-hand steps: is the first-person statement a legal or compliance need, or a UX nudge? That sets how
   strict S4 has to be.
4. Recovery codes: is a fresh authenticator code (as designed) or the password the right gate for new
   codes? (See S9.)
5. Access log: is one row per page open enough, or does compliance want a row per automatic refresh too?
   (See S7.)
6. The filing mailbox is still a placeholder (`filings@agency.example.test`, plan decision 3). Who decides
   it, and before which country goes Live?
7. Keyboard shortcuts: are they needed at launch, or can they be deferred? (See S10.)
