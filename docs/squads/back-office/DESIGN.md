# Back office: design for `apps/backoffice`

Audience: the coder who builds `apps/backoffice` next, and the reviewer who checks it.
Scope: release 1. Next.js 16 App Router, React 19, desktop first, minimum width 1024 px (one exception: the
pop-out assist window, section 7.2). This document contains no code. Where it names a service-layer function,
the name is the one this design expects; section 12 lists every call so the coder can map them to the real
exports of `@evisa/db` and report gaps.

Sources read: `docs/CONTRACTS.md`, `docs/plan.md`, `packages/countries/src/schema.ts`,
`packages/core/src/policy.ts`, the eight `BO*.dc.html` files, `canvas.json`, `dv-theme.css`, `bundle.css`, and
the back-office and form-filler proposals and critique. `@evisa/ui`, `@evisa/db` and `@evisa/filler` were
empty stubs when this was written, so their shapes below are expectations, not facts.

## 0. Decisions in one place

| # | Decision | Why |
|---|---|---|
| D1 | The submission checklist moves out of the designed right-hand aside into its own **Submission** tab, next to the new assist panel. The aside on the other tabs keeps the designed "Filing" summary card. | The assist panel needs width, and the checklist and the sheet are used together. |
| D2 | The assist panel can open in a **separate, narrow window** (`/filings/[filingId]/assist`) so it sits beside the government portal. Copying a field moves focus to the next field. | The daily loop is copy, switch window, paste. One key per field. |
| D3 | A search term that contains a digit is **sent by POST and never written to the address bar** unless it matched an order number or a government reference. | A passport number cannot be told apart from a reference before the lookup, and rule 5 forbids passport data in URLs. |
| D4 | Every by-hand step is ticked on its own, in order, with a first-person statement. No shortcut, no "tick all", no tick from the filler. The declaration step is blocked when the traveler has no consent record for a government statement. | Rule 3, and the plan's rule that an agent never ticks a statement the traveler did not make. |
| D5 | **Refusals also need a file.** The designed refused variant has no upload; this design adds one (the government's refusal notice, or a saved copy of the portal's refusal page). | Rule 4 and the database both require reference, date and file for `rejected`. |
| D6 | Record decision has **no preselected outcome** and a second confirmation view where the agent must open the stored file and confirm it belongs to this traveler. | Decisions are insert-only, and a wrong file is a passport-data leak to another customer. |
| D7 | The decision email is a **sign-in link only**. The dialog copy is changed from the design ("emails the traveler the government's file") to match. | Plan, "three smaller product calls". |
| D8 | Queue rows are grouped by order with one `<tbody>` per order and shared cells (country, arrival, file by, agent, order) spanning the group. Pagination counts orders, so a group never splits. | "One row per application grouped visibly by order." |
| D9 | Tabs are links (`?tab=`), marked with `aria-current="page"`, not ARIA tabs. Dialogs are native `<dialog>` elements opened with `showModal()`. | Each tab loads different, access-logged data; native dialogs give a correct focus trap for free. |
| D10 | Staff sign-in uses `better-auth` (already a dependency) with its two-factor plugin. Nothing is hand-rolled. | Plan, "Sign-in". |

## 1. Shell, navigation and global rules

### 1.1 Layout
- Root element: `<div class="dv-app" data-product="backoffice" data-theme="light">`, side navigation
  `nav.dv-sidenav` (220 px) and `main.dv-app__main`, as in `BOQueue.dc.html`.
- Side navigation shows exactly two items: **Applications** (`/applications`) and **Countries**
  (`/countries`). Payments, Staff and Reports are **not rendered** (not disabled, not hidden with CSS).
  A test asserts the nav has two links.
- Bottom of the nav (`dv-sidenav__end`): "{staff name} · {Agent|Admin}" as a link to `/account`, and a
  **Sign out** button.
- A skip link "Skip to main content" is the first focusable element. `main` has `id="main"` and `tabindex="-1"`.
- Every page sets `<title>` as "{page} · Back office". The `h1` uses `dv-app__title`.
- Light theme is the default. A theme choice (Light, Dark, Match system) lives on `/account` and is stored in a
  cookie `bo_theme`. The design has dark boards for the queue, the submission panel and request info, so the
  tokens already cover it.
- Styling: `dv-` classes from `@evisa/ui` only. The design's inline styles become named classes. Classes this
  app needs that the design does not have are prefixed `bo-` and live in `apps/backoffice/app/backoffice.css`
  (list in section 13). No inline `style=`.

### 1.2 Rules that apply to every authenticated route
- Rendered on the server per request. No static generation, no caching: `Cache-Control: no-store`.
- `X-Robots-Tag: noindex, nofollow`, a robots meta tag, and `Referrer-Policy: no-referrer` (the portal must not
  learn our URLs).
- Strict content security policy with a nonce. `img-src` and `frame-src` allow only the file store origin.
- All data comes from `@evisa/db` service functions called in server components and server actions. The browser
  never calls the database or the file store API, and no client component imports `@evisa/db`.
- Every service call receives the actor built by one helper, `requireStaff()`:
  `{ kind: 'staff', id, role, mfaVerifiedAt }`. A session without a verified authenticator code never reaches
  an app route (section 2).
- Authorization is checked twice: the server component or action checks the role and returns the 403 page;
  the service layer checks again. The UI hiding a button is never the control.
- Passport-grade values (anything from a field with `sensitive: true`, document bytes, signed links) never go
  into: the URL, `localStorage` or `sessionStorage`, cookies, `console`, error messages, error reporting,
  analytics, or element ids. They are rendered as text content only.
- The app never contacts a government portal. "Open the official portal" is a plain link the agent clicks.
  No fetch, prefetch, preconnect or iframe of a portal host. Links to it use `target="_blank"` and
  `rel="noopener noreferrer"`.
- All times are shown in Israel time (`Asia/Jerusalem`), 24-hour clock, whatever the browser zone is.
  Formats: date "12 May 2027"; date without year for the current year in dense lists "8 May"; instant
  "8 May 2027, 09:02". Money: ISO code then amount, "USD 77.00", "ILS 212.00".
- All copy comes from one module, `apps/backoffice/messages/en.ts`, keyed as in section 11.

### 1.3 Common states
| State | Behaviour |
|---|---|
| Loading (navigation) | A `loading.tsx` skeleton per route: the real headings plus grey blocks of the final size. No spinner-only pages. |
| Pending (action) | The pressed button shows `dv-spinner`, gets `aria-busy="true"` and ignores further presses. Other controls of the same form are disabled. |
| Error (route) | `error.tsx`: heading, one sentence, **Try again** and **Back to applications**, and an incident id. Never the error text from the server. |
| Error (action) | A `dv-notice dv-notice--error` at the top of the form or panel with `role="alert"`; focus moves to it. Field errors use `dv-msg dv-msg--error` tied with `aria-describedby` and `aria-invalid`. |
| Not found | "This page does not exist" with a link to the queue. Used for unknown order numbers too (never reveal whether an order exists to a signed-out visitor: they see sign-in first). |
| Forbidden | "Only an admin can open this" with a link back. |
| Conflict | When the service reports a version or status conflict: notice "This changed while you were working" with **Reload**. Typed input stays in the form until the agent reloads. |
| Session ended | Server actions that find no session answer with a redirect to `/sign-in?next={path}`. `next` is a path only, never a query string. |

Freshness: the queue and the open detail page call `router.refresh()` when the window regains focus and every
60 seconds while visible. No websockets.

## 2. Staff sign-in, enrolment and recovery

Library: `better-auth` with email and password plus the two-factor plugin (authenticator codes and backup
codes). The app owns no password or code logic. Staff accounts live in the `staff` table (plus whatever
tables the library needs, created by the Backend squad's migrations; see section 12). There is no public
sign-up route.

| Route | Purpose | Derived from |
|---|---|---|
| `/sign-in` | Email and password | New. Centered `dv-card` 400 px wide, brand line "Discovery Visas · Back office", no side navigation |
| `/sign-in/code` | Six-digit authenticator code | New, same card |
| `/sign-in/recovery-code` | One recovery code instead of the authenticator | New, same card |
| `/invite/[token]` | First visit from the admin's invite command: set a password | New, same card |
| `/enrol` | Mandatory authenticator set-up, then recovery codes | New, same card, 480 px |
| `/forgot-password`, `/reset-password/[token]` | Password reset by emailed link | New, same card |
| `/account` | Change password, new recovery codes, theme, keyboard shortcuts on or off, sign out everywhere | New, inside the shell |

Rules:
1. Sign-in is two steps, always. After a correct password the session is "half open": it can reach only
   `/sign-in/code`, `/sign-in/recovery-code` and `/enrol`. `proxy.ts` (the Next 16 name for middleware)
   redirects everything else, and `requireStaff()` refuses again on the server.
2. A staff member without an enrolled authenticator is sent to `/enrol` after the password step. There is no
   "skip", no "remind me later" and no "trust this device".
3. `/enrol` has three views in one route: (a) QR code plus the secret as text for manual entry, (b) a code
   field to prove the authenticator works, (c) ten recovery codes shown once, with **Copy codes**,
   **Download as text file**, and a required checkbox before **Continue**. The QR code is generated on the
   server as inline SVG; no third-party QR service.
4. Wrong password or unknown email gives the same message. Five failed attempts lock the account for
   15 minutes (use the library's rate limit). Wrong code: same generic message, same limit.
5. Sessions: 8 hours absolute, 30 minutes idle. At 28 minutes idle a dialog offers **Stay signed in**.
   Cookies are prefixed `bo_`, `HttpOnly`, `Secure`, `SameSite=Strict`, host-only.
6. Password reset: `/forgot-password` always answers "If that address belongs to a staff account, we sent a
   link". The link is valid 30 minutes, single use. Resetting a password does not remove the authenticator;
   the next sign-in still asks for a code. The reset email is a plain text email sent through the `Mailer`
   interface from the app (it is a staff email, not one of the four traveler emails).
7. Lost authenticator: use a recovery code (each works once; `/account` shows how many are left and can
   make ten new ones after a fresh authenticator code). Lost both: no self-service. The screen tells the
   person to ask the admin, who runs `pnpm --filter @evisa/backoffice staff:reset-mfa <email>`; the next
   sign-in forces `/enrol` again. Invites: `pnpm --filter @evisa/backoffice staff:invite <email> <agent|admin>`
   prints a link valid 72 hours. Both commands write to `activity_log`.
8. Step-up: recording a refund and switching a country Live or Draft ask for a fresh authenticator code when
   `mfaVerifiedAt` is older than 15 minutes (small dialog, one field).
9. Password rule: at least 12 characters, checked by the library; no composition rules. Fields use
   `autocomplete="username"`, `current-password`, `new-password`, `one-time-code` so password managers work.
   The code field uses `inputmode="numeric"` and accepts a pasted code with spaces.

States: every form shows field errors inline; an expired or used invite or reset link shows a dead-end page
with what to do next; `/enrol` survives a reload at any view (view (c) shows the codes again only until
**Continue** was pressed once). Permissions: all of section 2 is the same for agents and admins.

## 3. Route map

Paths are final. `[orderNo]` is the public order number (`DV-20418`); `[applicationId]` and `[filingId]` are
UUIDs. Neither is passport-grade.

| Route | Purpose | Service calls (section 12) | Agent | Admin | Design file |
|---|---|---|---|---|---|
| `/` | Redirect to `/applications` | | yes | yes | |
| `/applications` | Queue | `queueQuery`, `assignOrder` | yes | yes | `BOQueue.dc.html`, `BOQueue-empty.dc.html` |
| `/orders/[orderNo]` | Redirect to the order's first application that is not decided (lead traveler first) | `getOrderOverview` | yes | yes | |
| `/orders/[orderNo]/[applicationId]` | Detail. `?tab=details` (default), `documents`, `submission`, `activity` | `getApplicationDetail` plus the per-tab calls below | yes | yes | `BODetail.dc.html`, `BODetailReady.dc.html`, `BODetailActivity.dc.html` |
| same, `tab=details` | Details and checks, compare with scan, override | `getApplicationDetail`, `runChecks`, `overrideCheck`, `transition(markReady)`, `issueDocumentLink` | yes | yes, plus override | `BODetail.dc.html` |
| same, `tab=documents` | Documents and the viewer | `listDocuments`, `issueDocumentLink` | yes | yes | `BODetail.dc.html` (Documents card) |
| same, `tab=submission` | Submission panel per filing, with the assist panel | `getFiling`, `buildAssistSheet` (from `@evisa/filler`), `tickFilingStep`, `recordGovFeePayment`, `setGovernmentReference`, `transition(markSubmitted)`, `issueDocumentLink` | yes | yes | `BODetailReady.dc.html` (aside); assist panel is new |
| same, `tab=activity` | Activity log | `listActivity` | yes | yes | `BODetailActivity.dc.html` |
| same, `?dialog=request-info` | Request info dialog | `previewInfoRequest`, `requestInfo` | yes | yes | `BORequestInfo.dc.html` |
| same, `?dialog=record-decision` | Record decision dialog | `registerDocument`, `recordDecision` | yes | yes | `BORecordDecision.dc.html`, `BORecordDecision-refused.dc.html` |
| same, `?dialog=override&check=[id]` | Override a failed check | `overrideCheck` | no | yes | New (dialog pattern of `BORequestInfo`) |
| same, `?dialog=reassign` | Reassign or release the order | `assignOrder`, `listStaff` | release own only | yes | New (the design shows only the **Reassign** button) |
| same, `?dialog=report-form` | Report form changed | `reportFormChanged` | yes | yes | New |
| `/filings/[filingId]/assist` | The submission panel and assist panel alone, for a narrow second window | same as `tab=submission` | yes | yes | New |
| `/countries` | Read-only list, Live/Draft switch | `listCountries` (`@evisa/countries`), `getCountryStates`, `setCountryState`, `listOpenFormReports`, `resolveFormReport` | read only | read, switch, resolve reports | New (table pattern of `BOQueue`) |
| `/countries/[code]` | Read-only config view | `getCountry` | yes | yes | New (`dv-kv` pattern of `BODetail`) |
| `/orders/[orderNo]/refunds/new` | Record a refund already made in the gateway | `getOrderMoney`, `recordRefund` | no (403) | yes | New (`dv-fields` form pattern) |
| `/account` | Own account settings | library calls | yes | yes | New |

Dialogs are part of the detail page. `?dialog=` is set with `history.pushState` when a dialog opens and removed
when it closes, so Back closes the dialog and a reload reopens it empty. Dialog inputs are never in the URL.

Role summary. Agent: everything on any paid order (open, check, assign to self, release own order, request
info, mark ready, file, record decision, report a form change). Admin: all of that, plus override a failed
check, reassign any order, record refunds, switch a country Live or Draft, resolve form reports.

## 4. Queue (`/applications`)

Derived from `BOQueue.dc.html`. Lists paid orders only.

### 4.1 Page structure, top to bottom
1. Header row: `h1` "Applications"; search form on the right (380 px).
2. Workload tiles (one row, wrapping): **Overdue**, **Due today**, **Unassigned**, then one tile per staff
   member with open work ("Dana K." / "12 open"). Tiles count **orders**, ignore the current filters, and are
   links that set filters (`?due=overdue`, `?due=today`, `?agent=unassigned`, `?agent={staffId}`). The active
   tile has `aria-current="true"` and a 2 px brand border. Numbers: Overdue in `--danger`, Due today in
   `--warning`, others in `--ink`; a zero is always `--ink-muted`.
3. Filter row: status chips (`dv-chip` buttons inside `role="group"` "Filter by status", each with
   `aria-pressed` and a `dv-chip__count`), then three selects on the right: Country, Agent, Arrival date.
4. The table inside `dv-table-wrap`.
5. Footer row: "Showing orders {from} to {to} of {total}, soonest filing deadline first" and
   **Previous** / **Next**.

### 4.2 Filters live in the address bar
| Parameter | Values | Default |
|---|---|---|
| `status` | `draft`, `needs_info`, `ready_to_submit`, `submitted`, `approved`, `rejected` | absent = all |
| `country` | ISO alpha-2 of an offered country | absent = all |
| `agent` | `me`, `unassigned`, a staff id | absent = all |
| `arrival` | `7d`, `30d` | absent = any |
| `due` | `overdue`, `today` | absent |
| `q` | a search term that is safe to show (4.4) | absent |
| `sort` | `fileBy` (default), `arrival`; `dir` = `asc` (default), `desc` | `fileBy`, `asc` |
| `page` | 1-based | 1 |

Chips and selects are links or a GET form, so every state is a shareable URL and works without JavaScript.
Changing any filter resets `page`. Unknown values are ignored, not errors. The Country select lists offered
countries only (Sri Lanka, Morocco, and Vietnam when offered), never "coming soon" ones. The Agent select
lists "All agents", "Me", each staff member, "Unassigned". **Clear filters** appears when any filter is set.

Status counts come from the same `queueQuery` call (one grouped query). Each chip's count is the number of
**applications** that match all other active filters with that status; "All" is their sum. A status filter
selects applications; the other rows of the same order are not shown, and the group says so (4.3).

### 4.3 Table
One row per application. Rows of one order are adjacent and form one `<tbody class="bo-queue__group">`; groups
are separated by a 2 px `--border` line and rows inside a group by a 1 px line. Inside a group the lead
traveler comes first, then the others by surname.

| Column | Content | Per |
|---|---|---|
| Applicant | Link "Surname, Given names" to `/orders/[orderNo]/[applicationId]`. Muted "Lead" after the lead traveler when the order has more than one traveler. Never a passport number, date of birth or email. | row |
| Status | `dv-badge` with the designed icon and modifier (`--needs-info`, `--ready`, `--submitted`, `--approved`, `--rejected`; plain for Draft). A failed check adds muted text "1 check failed". | row |
| Country | Country name and, muted, the filing unit when it is not one traveler: "Family filing" (Morocco), "Group filing" (Sri Lanka), "One filing each" (Vietnam). | group (rowspan) |
| Arrival | "12 May 2027" | group |
| File by | Deadline cell, rules in 4.5. Sortable header with `aria-sort`. | group |
| Agent | Staff name, or muted "Unassigned" plus **Assign to me** | group |
| Order | `dv-data` order number, linking to `/orders/[orderNo]`. When a status filter hides rows of the order: muted "1 of 3 shown". | group |

The designed "+1" marker is replaced by the visible group. Column order differs from the design (Status moved
next to Applicant) so the per-row cells are together and the spanned cells follow. Header cells use
`scope="col"`; the Applicant cell is a `th scope="row"`.

Pagination: 25 **orders** per page. Row focus: each row is reachable through its Applicant link; `j`/`k`
shortcuts move between them (section 10).

### 4.4 Search
One field, label "Search applications", placeholder "Name, order, government reference or passport number",
`type="search"`, `autocomplete="off"`, `spellcheck="false"`. It searches on Enter, not while typing. `/`
focuses it.

The form posts to a server action; the term is not logged. The action classifies it:

| Term | Search | Where the term goes |
|---|---|---|
| Matches `DV-` plus digits, or digits only of 5 or more that match an order number | Order number, exact or prefix | Redirect to `?q=` |
| Letters, spaces, hyphens, apostrophes only (2 characters or more) | Applicant name, any word order, case and accent insensitive, typo tolerant as the service provides | Redirect to `?q=` |
| Anything else that contains a digit | Government reference (exact or prefix) **and** passport number (exact match on the keyed hash) in one service call | If it matched a government reference: redirect to `?q=`. If it matched a passport number, or matched nothing: **no redirect**; the action returns the rows to the page and the address bar stays as it was |

After a passport match:
- the result rows look like any other rows; the passport number is not shown anywhere in the list;
- above the table, a `dv-notice`: "1 application matches that passport number. The number is not shown here
  and is not kept in the address bar.";
- the search field is cleared;
- a reload shows the unfiltered queue;
- the service writes a `passport_search` entry to `access_log` (who and when, never the number).

Partial passport numbers never match; the empty state says so. Search combines with the other filters; when a
search finds nothing under the current filters but would find something without them, the empty state offers
"Search all statuses".

### 4.5 Deadline display
The filing deadline is stored on the order (`fileByAt`) and computed by the service. The service also gives
`lastSafeFilingDate` (the country's hard date) and whether the promise clock is paused. The app only formats.
The cell is per order. First matching rule wins:

| # | Condition | Text | Style |
|---|---|---|---|
| 1 | Every application is approved or rejected | "Decided 6 May" (latest decision date) | plain |
| 2 | Every application is submitted or decided | "Filed 4 May" (latest filing date) | plain |
| 3 | Any application is Needs info | "Waiting for traveler", second line muted "Last safe day 10 May". From the day before that date the second line uses `dv-due--today`; after it, `dv-due--overdue` and reads "Last safe day passed 10 May" | plain first line |
| 4 | Now is after `fileByAt` | "Overdue · 1 day" (whole days late; under 24 hours: "Overdue · 3 h") | `dv-due dv-due--overdue` with the alert icon |
| 5 | `fileByAt` is today in Israel | "Today, 17:00" | `dv-due dv-due--today` with the clock icon |
| 6 | `fileByAt` is tomorrow | "Tomorrow, 17:00" | plain |
| 7 | Otherwise | "Tue 11 May, 17:00" | plain |

For one-filing-per-person orders with some filings done, rules 4 to 7 are prefixed with "1 of 3 filed · ".
Colour is never the only signal: overdue and today both carry an icon and words. The same component renders
the deadline on the detail page. Rule 3 is the "paused" state: the promise clock stops, the country's hard
date keeps running, which is why the second line exists. The **Overdue** tile counts rule 4 plus rule 3 orders
whose last safe day has passed; **Due today** counts rule 5.

Default sort is `fileByAt` ascending with rules 1 and 2 last, so overdue work is at the top.

### 4.6 Assign to me
- Shown in the Agent cell of an unassigned order (`dv-btn dv-btn--ghost dv-btn--sm`, accessible name
  "Assign order DV-20440 to me").
- Server action calls `assignOrder` with `{ orderId, toStaffId: actor.id, onlyIfUnassigned: true }`: one
  atomic update. No confirmation.
- Success: the cell shows the agent's name; a polite live region says "Order DV-20440 is assigned to you".
  Focus stays in the cell (on the order's first Applicant link if the button is gone).
- Lost race: the cell shows the other agent and an inline `dv-msg`: "Yoav R. took this order a moment ago."
- Assignment is per order: every traveler of a family has the same agent.

### 4.7 States
| State | What shows |
|---|---|
| No paid orders at all | Table body: "No paid applications yet. New orders appear here after payment." No clear-filters link |
| Filters or search match nothing | As `BOQueue-empty.dc.html`: one cell spanning all columns, `dv-table__empty`: "No applications match these filters." with **Clear filters**; the footer text is hidden; Previous and Next disabled |
| Passport-shaped search, no match | "No application matches. Passport numbers match only when typed in full." |
| Loading | Skeleton: tiles, chips, eight grey rows |
| Query error | Error notice in place of the table with **Try again**; tiles and chips show "–" instead of numbers |

## 5. Application detail

Derived from `BODetail.dc.html` and `BODetailReady.dc.html`.

### 5.1 Frame (all tabs)
1. Breadcrumb: "Applications / DV-20418". The first link returns to the queue with the filters the agent came
   from (kept in a cookie `bo_queue_return` holding the query string only; it never contains a passport term
   because such terms are never in the URL).
2. Title row: `h1` traveler name ("Daniel Levi"), status badge, muted "Morocco eVisa · single entry ·
   arriving 12 May 2027".
3. Person switcher (`section aria-label="Travelers on this order"`): one card link per traveler with name,
   role line ("Lead traveler", "Child · 1 check failed", "Adult") and status badge. The current one has
   `aria-current="true"` and the 2 px brand border. Switching keeps the current tab. Hidden when the order has
   one traveler.
4. Section links (`nav aria-label="Application sections"`): **Details and checks**, **Documents**,
   **Submission**, **Activity**, styled as `dv-chip`, current one `aria-current="page"`. Counts: Details shows
   failed checks without an override in danger colour; Documents the number of documents; Submission "Locked",
   "3 of 7" or "Filed"; Activity the entry count.
5. Tab content. On Details and Documents: main column (`flex: 999 1 560px`) and the Filing card aside
   (`flex: 1 1 340px`), wrapping under the main column below about 960 px of content width. Submission and
   Activity use the full width.

Opening any tab calls `getApplicationDetail`, which records a `detail_view` in `access_log`. The header of the
main column carries one muted line: "Your views of this application are logged."

### 5.2 Filing card (aside on Details and Documents)
As the aside of `BODetail.dc.html`: `h2` "Filing"; `dv-kv` rows Status, File by (deadline component), Arrival,
Agent (name plus **Reassign** for admins, **Release** for the assigned agent, **Assign to me** when
unassigned), Paid ("3 May 2027, 14:02 · government fee USD 154.00 · service fee ILS 212.00", two fee lines,
never one total alone).

Then, depending on state:

| Application state | Notice | Buttons |
|---|---|---|
| Draft, failures without override | `dv-notice--error`: "{n} check(s) failed." plus the first failure's label | **Request info** (primary), **Mark ready to submit** (disabled, reason beneath: "Fix or override every failed check first") |
| Draft, no open failure | none | **Mark ready to submit** (primary), **Request info** (secondary) |
| Needs info | `dv-notice--action`: "Waiting for {lead name} since 8 May 2027, 10:14" with the requested items and the message | **View request** (opens the request read-only). No second request while one is open |
| Ready to submit | `dv-notice--success`: "Ready. File from the Submission tab." | **Go to submission** (primary), **Request info** (secondary) |
| Submitted | "Filed 8 May 2027, 09:26 · reference {ref}" | **Record decision** (primary) |
| Approved or Rejected | Outcome, reference, decision date, "Recorded by Dana K." | **Open decision file** (logged, 60-second link) |

Footer line for multi-traveler orders: "Everyone on order DV-20418 is filed together." (family and group) or
"Each traveler on order DV-20431 is filed separately." (person). For admins only, below it: a text link
**Record a refund**.

**Mark ready to submit** opens a small confirmation dialog: "You checked {name}'s details against the passport
page and looked at each document." with **Mark ready** and **Cancel**. If this agent has not opened the
passport page for this traveler (the service returns `viewerOpened.passportPage`), the dialog adds a warning:
"You have not opened the passport page for this traveler." It warns; it does not block. The action calls
`transition` with `markReady`; the service refuses unless the order is paid and no failure lacks an override.

### 5.3 Details and checks tab
Cards in this order, each a `dv-kv` list built from the country config's `fields` (never hard-coded):
"Passport and identity" (shared traveler fields), "More about this traveler" (country-scoped traveler fields),
"Trip" (trip-level fields, the same on every traveler of the order). Field labels come from `field.label.en`.

Each row is `dv-kv__row`: label, value, check result. Values: dates as "22 Sep 1986"; passport number and
other codes in `dv-data`; select values by their option label; an empty optional value as muted "Not given".
Sensitive values are shown in full here, because the agent must compare them with the scan; that is why the
page view is logged.

The third cell shows the **latest** result for that field from the latest check run:

| Result | Rendering |
|---|---|
| pass | `dv-msg dv-msg--ok`, check icon, the result's label ("Matches scan", "Valid 6 months after arrival", "Allowed value", "In official lists") |
| fail | Row gets `data-check="fail"` (designed red row). `dv-msg dv-msg--error`, alert icon, the label ("Does not match scan", "Expires before the trip ends"). Under the value: **Request info** (opens the dialog with this field preselected) and, for admins, **Override**. Agents see muted "Only an admin can override." |
| unverified | Plain `dv-msg`, no icon: "Typed by traveler". This is not a warning and not a pass: nothing could check it, so a person must read it |
| fail with override | Row loses the red background. `dv-msg` with an info icon: "Failed: {label}", second line "Accepted by {admin} · 8 May 2027, 09:10", third line the reason. Counts as not blocking |
| no result | Muted "Not checked" |

When a field has several results, the worst one is shown (fail, then overridden fail, unverified, pass) with
"+2 more" opening a small popover list. Card header, right side: "Checks last run 3 May 2027, 14:03 · 10
passed, 1 failed, 3 typed by traveler" and a ghost button **Run checks again** (`runChecks`). While the
traveler is editing (status Needs info), a notice says the values may change.

### 5.4 Compare with scan
Purpose: the automatic "Matches scan" results come from reading the passport's two machine-readable lines on
our server; the agent confirms them by eye and judges what the machine cannot.

- Button **Compare with passport page** at the top of the Details tab (shortcut `c`). It switches the main
  column to a two-pane layout: the passport page image on the left (50%, sticky, with **Zoom in**,
  **Zoom out**, **Rotate**, **Fit**; drag to pan; arrow keys pan when the image has focus), the comparison
  table on the right. The Filing card drops below. **Close comparison** returns to the normal layout.
- Opening it requests a 60-second link for the passport page (`issueDocumentLink`), which is logged like any
  other open (5.6). The pane carries the same "logged" line.
- Table columns: Field, Typed by traveler, Read from scan, Result. Rows: only fields that have a scan
  counterpart (surname, given names, passport number, nationality, date of birth, sex, expiry date), in the
  order they appear on a passport. Values in `dv-data`. A mismatch row has `data-check="fail"`, and the
  characters that differ are underlined in both values. Rows where the scan could not be read show "Not read"
  and the result "Compare by eye".
- If no scan reading exists (feature cut, unreadable image): the table shows only the typed values with a
  notice "The scan could not be read automatically. Compare each value with the image." All such fields are
  `unverified` on the main list.
- The comparison is an aid. It writes nothing; the agent's attestation is the **Mark ready** confirmation.

### 5.5 Admin override
- `?dialog=override&check={checkResultId}`, admin only (agents get no button, and the action returns 403).
- Dialog title "Override a failed check". Body: traveler, field label, the failure label, the value (as on
  the page), then a required textarea "Reason" (10 to 500 characters) with the hint "Written to the activity
  log. Never include passport details." and a notice: "The application can be marked ready with this check
  failed. Your name and reason stay on the record."
- Buttons **Cancel**, **Override check** (danger style).
- The server refuses a reason containing the traveler's passport number or date of birth (same rule and
  message as request info, section 6.3).
- An override applies to that result only. A later check run that fails again shows a new failure; the old
  override stays visible in the Activity tab.

### 5.6 Documents tab and the viewer
List, per traveler on screen (the current traveler only), grouped by source:

| Group | Rows |
|---|---|
| From the traveler | Passport page, Face photo, supporting PDFs as the config's `documents` asks |
| Prepared for the portal | Derived files (cropped photo, converted PDF), each with "Meets the portal's limits" or the failed limit |
| From the government | The decision file, once recorded |

Each row (the designed document block: 96 × 120 px icon tile, title, check message, buttons): kind label,
format and size ("JPEG · 412 KB"), uploaded "3 May 2027, 13:52", the latest document check result rendered as
in 5.3 (pass, fail, unverified "Not checked automatically: judge background and position"), and buttons
**Open** and, for traveler documents while Draft or Ready, **Request new** (opens request info with the
document preselected). A missing required document shows an error row with **Request**.

Rules:
- **No thumbnails.** The tile is always the generic icon. No document byte reaches the browser until the
  agent presses **Open**.
- **Open** calls a server action, which calls `issueDocumentLink(db, actor, { documentId, purpose: 'view' })`.
  The service writes the `access_log` entry and returns a link valid 60 seconds
  (`POLICY.fileLinkSeconds`). The link is used at once as the source of the viewer and is never placed in the
  address bar, in a link the agent can copy, or in storage.
- Viewer: a native modal dialog, 90% of the viewport, title "{kind} · {traveler name}". Images get the zoom,
  rotate and fit controls of 5.4. PDFs show in a sandboxed frame. Footer: "This open is logged with your name
  and the time. The link behind this view works for 60 seconds." and **Close**. There is no download button
  for traveler documents here (files for the portal are downloaded from the assist panel, 7.4).
- Loaded content stays visible after 60 seconds. If loading fails or the link expired before the content
  loaded: "This link has expired." with **Open again**, which asks for a new link and is logged again.
- Closing the viewer removes the image or frame element from the page.
- Header of the tab, always visible: `dv-notice` "Every time a document is opened, your name and the time are
  recorded."
- The file store answers with `Cache-Control: no-store`; this app sets nothing that would cache it.

States: loading skeleton rows; error notice with retry; an application with no documents (Sri Lanka needs no
uploads but the passport page is still collected) lists what the config expects and what is missing.

### 5.7 Activity tab
As `BODetailActivity.dc.html`: card (max width 760 px), `h2` "Activity log", right side "Newest first.
Entries cannot be edited or removed.", then `ol.dv-timeline`. Entry title in plain words, meta line "{actor} ·
{instant}" plus details.

- Source: `listActivity` returns `activity_log` entries for the order and this application, merged with
  `access_log` entries (detail views, document opens, searches that found it). Filter chips: **All**,
  **Changes**, **Views** (`?log=`). 50 entries per page with **Older entries**.
- Entry text is built from the event type and field **names** only. No passport value appears, because the
  log has none. Examples: "Opened by Dana K.", "Assigned to Dana K." / "By Yoav R.", "Checks run: 10 passed,
  1 failed, 3 typed by traveler", "Payment received: ILS 780.00" / "government fee ILS 568.00 (USD 154.00),
  service fee ILS 212.00", "Info requested: Face photo", "Traveler replaced: Face photo", "Check overridden:
  Face photo background" / "By Tal A. · reason: …", "By-hand step ticked: Solve the CAPTCHA", "Government
  reference recorded", "Marked as submitted", "Decision recorded: Approved", "Form change reported",
  "Refund recorded: service fee ILS 212.00".
- `data-state` on timeline items: `action` for failures, refusals, requests and reports; `done` otherwise.
- Empty state cannot happen (creation is always logged); if the list is empty, show the error state.

## 6. Request info dialog

Derived from `BORequestInfo.dc.html`. Opened from the Filing card, a failed field row, or a document row.
Available when the application is Draft or Ready to submit. One request per application at a time.

### 6.1 Layout
Dialog 880 px wide (the design's 560 px form plus a preview column); below 1100 px viewport the preview moves
under the form. Title "Request info for {traveler name}".

Form column:
1. **Template** select: the country config's `content.infoRequestTemplates` (label in English) and, last,
   "Blank message". Opened from a failed check or a document, the matching template is preselected when its
   key equals the field key or document kind; otherwise "Blank message".
2. **What the traveler must fix** (`fieldset`): checkboxes in three groups. "Failed checks" (preticked),
   "Documents" (each document kind of the config), "Other details" (a disclosure listing every traveler-level
   field by label). At least one item is required. Each ticked item is something the traveler must replace
   before the request resolves, so the hint under the group reads: "The request closes when every ticked item
   has been replaced."
3. **Message to {lead name}, the lead traveler** textarea, 4 rows, 20 to 1000 characters, with a counter.
   Hint: "Sent by email. Never include passport details." Choosing a template fills the message from its body
   (`{firstName}` is replaced by the traveler's given name). If the agent already edited the message, choosing
   another template asks "Replace your message with the template?" first.
4. Notice (designed): "Sending changes the status to **Needs info** and emails the traveler a direct link to
   the fix." A second line: "The filing promise is paused while we wait. The last safe filing day, {date},
   does not move."
5. If any step of the filing is already ticked: warning notice "Filing has started for this order. Request
   info only if nothing was submitted on the portal."

Footer: **Cancel**, **Send request**.

### 6.2 Preview: what the traveler sees
Preview column, heading "What the traveler receives", two blocks:
- **Email**: subject and plain-text body of the `action_needed` email, produced on the server by
  `previewInfoRequest` (which calls `renderEmail('action_needed', payload)` from `@evisa/emails` and writes
  nothing). Shown as text in a bordered box, not as HTML.
- **On their fix page**: the list of items exactly as labelled for travelers, and the button label "Fix now".
The preview refreshes 600 ms after the agent stops typing and on any tick; a small "Updating" status sits in
the column heading. If the preview fails, the box says so and **Send request** still works. The preview and
the sent email use the same payload builder, so they cannot differ.

### 6.3 Refusal when the message contains a passport number or date of birth
- The check is on the server, inside `requestInfo` (and in `previewInfoRequest`, so the agent learns early).
  It covers every traveler on the order, with or without spaces and separators, and dates of birth in any
  common order and format. The app does not reimplement it.
- On refusal nothing is sent and the status does not change. The message field gets `aria-invalid` and the
  error: "This message contains a passport number or a date of birth. Remove it and send again. The traveler
  sees their details after signing in." The matched text is **not** echoed or highlighted. Focus moves to the
  field. The preview box shows "Preview unavailable until the message is fixed."
- The same rule and wording apply to the override reason, the form-change description, the refund note and
  the refusal reason field's hint (the refusal reason is the government's wording and is not refused, see 8).

### 6.4 After sending
The dialog closes; the page reloads data; the badge reads Needs info; a live region says "Request sent to
{lead name}". Focus returns to the `h1`. The Filing card shows the waiting notice. When the traveler replaces
every item the service runs checks and returns the application to Draft; the agent sees it at the next
refresh, and the Activity tab shows both entries.

Errors: no item ticked, message too short or long (inline); wrong status (conflict state); email transport
failure does **not** fail the request (the outbox retries) and is not shown.

## 7. Submission panel and assist panel

Derived from the aside of `BODetailReady.dc.html` (checklist) plus a new panel. This is where the agent files
on the government portal by hand.

### 7.1 Filing units
The country config's `portal.filingUnit` decides how many panels an order has.

| Unit | Example | Panels | What the tab shows |
|---|---|---|---|
| `family` | Morocco | One filing for the order | The same panel whichever traveler is selected. Sub-title "One file for the family: Noa Levi (applicant) and 1 family member" |
| `group` | Sri Lanka | One filing for the order (up to `maxGroup` travelers) | The same panel for every traveler. Sub-title "One group of 3, one reference" |
| `person` | Vietnam | One filing per traveler | The selected traveler's filing. Sub-title "Filing 2 of 3 · Daniel Levi". The person switcher is the filing switcher. A strip above the panel lists every filing with its state |

The panel is **locked** until every application in that filing is Ready to submit (the service creates the
filing's steps at that moment). Locked state: the checklist area shows a `dv-notice` "Filing opens when
everyone in this filing is Ready to submit." and lists each traveler with status and a link to their Details
tab; the assist panel is not rendered and no passport values are loaded. For `person` filings, when other
travelers of the order are not ready, a ready traveler's panel opens with a warning notice: "Other travelers
on this order are not ready. Filing one traveler alone can split the trip." (open question 3).

### 7.2 Layout
Two columns under the frame of 5.1:
- Left, 380 px (340 px under 1280 px): the **Submission** card with the checklist, the reference field and
  **Mark as submitted**.
- Right, the rest: the **assist panel**.
Both scroll with the page; the Submission card is sticky under the top edge so the current step stays visible
while the agent scrolls the sheet.

Pop-out: **Open in a separate window** opens `/filings/[filingId]/assist` with `window.open` (width 520,
height of the screen). That route renders the same two parts stacked (assist panel first, Submission card
below it), without side navigation, and must work from 480 px wide. It needs the same session and role. The
main window shows "The filing is open in a separate window" with **Show it here too**; both windows refresh
on focus, so a tick made in one appears in the other.

### 7.3 Submission card: the checklist
Header: `h2` "Submission · {country}" and the deadline component. Under it the official portal link
**Open the official portal** (new tab) and, muted, "Form list version {n}".

The list is `ol.dv-checklist`. Items, in order:

1. **Derived readiness items** (not filing steps, never tickable): one per traveler in the filing, "Details
   and documents checked: {name}", meta "{agent} · 8 May, 09:05" from the mark-ready record. These replace
   the design's "Data checked" and "Documents checked".
2. **The filing's steps**, copied by the service from the config's `portal.steps` when the filing became
   ready, in config order, with the config's English label as title.
3. **Record the government reference** (built-in, 7.6).

Item states use the designed `data-state`: `done`, `current` (the first step not done), `upcoming`, `blocked`.
Only the current step has an enabled control; the server enforces the order as well. A done item shows
"{staff name} · 8 May, 09:22".

Steps of kind `fill`, `upload` and `navigate` (not by hand; in release 1 the agent still does them): a
checkbox labelled "Done". For `fill` and `upload` the item links to the matching part of the assist panel.

Steps with `byHand: true` carry the designed `dv-badge` "By hand", a one-line instruction, and a checkbox
whose label is a first-person statement. The tick is a server action (`tickFilingStep`) carrying the staff
actor with `mfaVerifiedAt`; the filler's future token cannot call it.

| Kind | Instruction under the title | Checkbox label | Extra |
|---|---|---|---|
| `captcha` | "Solve it yourself on the portal. Never use a solving service or tool." | "I solved the CAPTCHA myself" | |
| `terms` | "Read the portal's terms and accept them yourself." | "I accepted the portal's terms myself" | |
| `declaration` | "Tick each statement on the portal only if the traveler accepted it with us." | "I ticked only statements the traveler accepted" | Lists the config's declarations with `source: 'government'`; each shows the consent record: "Accepted by Noa Levi · 3 May 2027, 13:58 · version 2". If any has no matching consent record, the item is `blocked`: "The traveler has not accepted this statement. Do not tick it on the portal." with **Request info**; the checkbox is disabled |
| `emailLink` | "Open the link the portal emailed to this order's mailbox." Shows the mailbox address with a copy button | "I opened the emailed link myself" | If the config says `needsMailbox` and the order has no mailbox address: blocked, "No mailbox is set for this order. Ask the admin." |
| `otp` | "Type the one-time code from the mailbox into the portal. Never enter it here and never ask the traveler for it." | "I entered the one-time code myself" | There is no field for the code in this app |
| `review` | "Read the portal's summary page against the sheet on the right before you continue." | "I reviewed the portal's summary myself" | |
| `payment` | See 7.5 | "I paid the government fee myself on the portal" | Opens the payment record form; the tick is saved with the record |
| `finalSubmit` | "Press the portal's final submit button yourself." | "I pressed final submit myself" | After the tick, focus moves to the reference field |

How the design keeps a tick honest:
- one step, one tick, one request; there is no "tick all" and no keyboard shortcut ticks anything
  (section 10);
- a checkbox is enabled only when it is the current step, so steps cannot be ticked ahead or out of order;
- the label says "I … myself", and the saved line shows the person's name and the time;
- the copy-and-advance flow of the assist panel never moves focus onto a step checkbox;
- **Undo** (ghost link on the most recent done step, same agent, before submission) records a second entry
  rather than deleting the first; earlier steps cannot be undone without undoing later ones;
- the page never ticks optimistically: the mark appears when the server has stored it.

### 7.4 Assist panel (new)
Purpose: show the official form exactly as the agent meets it on the portal, with every value already in the
portal's format, so filing is copy and paste rather than retyping.

Data: on the server, the page loads the filing's data with `getFiling` (which records an `assist_view` in
`access_log`) and calls `buildAssistSheet(config, filingData)` from `@evisa/filler`, using the config version
the order was paid under. The sheet is rendered on the server. This design expects the sheet to give, per
portal page in portal order: the page name; the traveler it belongs to when a page repeats per traveler; and
per field the official field name, the transformed value, the transform name, and whether our value was
empty; plus the list of files the portal asks for. The coder adapts to the real type; anything missing is a
request to the Form-filler squad (section 12).

Header of the panel:
- `h2` "Official form · {product name}".
- Line: "Fields are in the portal's order. Values are already in the portal's format."
- Verification line: "Field list confirmed by a real filing on 12 Nov 2026" or, when
  `verification.fieldsVerified` is false, a warning notice "This field list has not been confirmed by a real
  filing. Expect differences and report them."
- Buttons: **Open the official portal**, **Open in a separate window**, **Report form changed**.
- If there are open form reports for this country: a `dv-notice dv-notice--action` listing them ("Dana K. ·
  8 May: new field on Travel details").
- Page index: a row of chips, one per portal page, each with its progress ("Passport · 5 of 7"). A chip
  scrolls to its page; `n` and `p` move between pages.

Body: one `section` per portal page, heading `h3` = the page name as the portal shows it. When a page repeats
per traveler (family and group filings), each repetition has a sub-heading in the portal's terms plus our
name: "Applicant: Noa Levi", "Family member 1: Daniel Levi", "Group member 3: Maya Friedman". For a `person`
filing there is one traveler and no sub-headings.

Field rows: a `ul.bo-assist__list`; each `li.bo-assist__row` is a three-column grid:

| Part | Content |
|---|---|
| Official name | The field's name as the portal labels it (`official.name`). Muted second line when it helps: the format hint from the transform ("DD/MM/YYYY", "capital letters", "digits only", "choose from the list") |
| Value | The transformed value in `dv-data`, selectable in one click (`user-select: all`). Long values wrap. A mapped select value reads as the portal's option text |
| Action | **Copy** button (`dv-btn dv-btn--secondary dv-btn--sm`, accessible name "Copy {official name}"). After a copy the row shows a check mark and "Copied" until the page is left |

Row states:
- **Empty optional value**: value cell muted "Leave blank", no copy button.
- **Empty required value**: row in the designed fail style, "Missing", with **Request info**. This should not
  happen after checks pass; it means the config and the form disagree, so the row also offers **Report form
  changed**.
- **Copied**: `data-copied="true"`. Kept in component memory only (field keys, never values), so it resets on
  reload. It is a progress aid, not a record.

Copying: `navigator.clipboard.writeText(value)` on the button press. Then the row is marked copied, a polite
live region says "Copied {official name}. Next: {next official name}", and focus moves to the next row's
**Copy** button (skipping "Leave blank" rows; from the last row of a page to the first row of the next
page). If the clipboard call is refused, the value is selected and the row says "Press Ctrl+C to copy".
Pressing **Mark as submitted**, or closing the pop-out with its **Close** button, writes an empty string to
the clipboard so the last passport value does not linger. Nothing else is automated: the app cannot and must
not type into the portal.

Files to upload: a card "Files to upload" at the end of the sheet (or under the page that asks for the file,
when the sheet says which). One row per file and traveler, only for documents the config marks
`sentToGovernment: true`, always the prepared version:
- name line "Face photo: Noa Levi", then the facts the portal checks: "JPEG · 413 × 531 px · 86 KB of
  100 KB allowed", and a pass or fail message "Meets the portal's limits" or the limit that fails;
- **Download** (primary small): asks for a 60-second link with `purpose: 'portal_upload'` (logged) and
  downloads with a neutral file name, `{orderNo}-{kind}-{n}.{ext}`, for example `DV-20418-photo-1.jpg`. No
  traveler name or passport number in the name;
- **Preview**: the viewer of 5.6 (logged);
- hint under the card: "Downloads are logged. Delete the files from your computer after filing."
A file that fails its limits has no Download; it shows **Request new** instead.

States: locked (7.1); loading skeleton of three pages; sheet build error ("The form sheet could not be built.
Nothing is wrong with the application. Try again, or tell the admin.") with **Try again** and the checklist
still usable; a config with no official mappings ("No official field list for this country yet.").

### 7.5 Government fee payment
The `payment` step, and the record of the fee paid on the company card. If the config has no `payment` step,
there is no payment item.

Item content:
- Amount due, computed by the service from the order's government-fee lines in the government's currency:
  "USD 77.00 × 2 travelers = USD 154.00" (fee per traveler), "USD 60.00 for the filing" (fee per filing), or
  "No government fee for this filing (USD 0.00)". Muted second line: "The traveler paid ILS 568.00 for this
  line." Service fee never appears here.
- Instruction: "Pay on the portal with the company card. Never type card details into this back office."
- **Record payment** opens an inline form in the item:

| Field | Rule |
|---|---|
| Amount paid | Prefilled with the amount due; decimal input; required |
| Currency | Prefilled; select of ISO codes used by offered countries; required |
| Card | Select of card labels from the environment setting `GOV_FEE_CARD_LABELS` (for example "Company card ending 4821"). Labels only; no number field exists |
| Paid at | Prefilled with now, editable |
| Portal payment reference | Optional text |
| Portal receipt | Optional file (PDF, JPEG, PNG, 10 MB), stored as uploaded |
| Note | Required only when the amount or currency differs from what was due; same passport-data refusal |
| Checkbox | "I paid the government fee myself on the portal" (required) |

- **Save payment** calls `recordGovFeePayment` (writes `gov_fee_payments` for this filing and ticks the step
  in one transaction). The done item reads "USD 154.00 on Company card ending 4821 · Dana K. · 8 May, 09:24".
- Zero fee with a payment step in the config: the form is replaced by one checkbox, "The portal asked for no
  payment", which records an amount of zero.
- A difference from the amount due shows a warning before saving: "This is USD 6.00 more than expected. Add a
  note." It does not block.

### 7.6 Government reference
Last item of the checklist, as designed: title "Record the government reference", meta "Needed to mark as
Submitted", a field `dv-input dv-input--sm dv-input--latin`, `autocomplete="off"`, `spellcheck="false"`.

- Enabled once the `finalSubmit` step is ticked (the portal shows the reference after submission). Before
  that the item is `upcoming`.
- Paste or type; leading and trailing spaces are removed; inner characters are kept exactly. **Save
  reference** (or Enter) calls `setGovernmentReference`. After saving, the item is `done` and shows the
  reference in `dv-data` at 16 px with the line "Check it against the portal, character by character." and
  **Change** (until submission).
- Empty and attempted: the designed error, "Paste the reference from the portal. It is required before
  Submitted."
- One reference per filing: a family or a group has one; a `person` order has one per traveler. If the
  service says the reference already exists on another filing of the same country: error "This reference is
  already recorded on order {orderNo}. Check you copied the right one."

### 7.7 Mark as submitted
Button `dv-btn dv-btn--primary dv-btn--sm dv-btn--block` under the checklist.

Requires, all checked by the server in `transition(markSubmitted)`: every application in the filing is Ready
to submit; every step of the filing is ticked, the by-hand ones by a person in a staff session; the
government fee payment is recorded when the filing has a payment step; the government reference is saved.

While something is missing the button has `aria-disabled="true"` (it stays focusable) and the list of what is
missing sits directly under it, tied with `aria-describedby`: "Still needed: Final submit, Government
reference". Pressing it then moves focus to the first missing item.

When everything is present, pressing it opens a confirmation dialog:
- Title: "Mark as submitted?"
- Body: "You filed {n} application(s) on the {country} portal:" then the traveler names, "Government
  reference: {reference}" in `dv-data`, and "Each lead traveler gets the 'filed' email. This cannot be
  undone here."
- Buttons **Cancel**, **Mark as submitted**.

On success: every application in the filing becomes Submitted in one transaction; the panel turns read-only
(checklist all done, reference shown, "Filed 8 May 2027, 09:26 by Dana K."); the clipboard is cleared; the
primary button becomes **Record decision**; a live region says "Marked as submitted". For a `person` order
with filings left, a link "Next filing: Daniel Levi" appears and takes focus.

Refusals. The service's refusal is authoritative and is shown even if the page believed everything was done.
An error notice appears at the top of the Submission card with focus, and the offending item is marked
`blocked`:

| Refusal (expected code) | Message | Marked item |
|---|---|---|
| `STEP_NOT_TICKED` | "Not submitted. This step is not ticked: {step label}." | that step |
| `STEP_NOT_BY_PERSON` | "Not submitted. '{step label}' must be ticked by a signed-in person." | that step |
| `REFERENCE_MISSING` | "Not submitted. Paste the government reference first." | reference |
| `REFERENCE_DUPLICATE` | "Not submitted. This reference is already on order {orderNo}." | reference |
| `GOV_FEE_NOT_RECORDED` | "Not submitted. Record the government fee payment first." | payment step |
| `NOT_READY` | "Not submitted. {name} is no longer Ready to submit." with a link to that traveler | readiness item |
| `MFA_REQUIRED` | "Confirm it is you. Enter your authenticator code, then try again." (opens the code dialog) | none |
| `CONFLICT` | "Not submitted. This filing changed while you were working." with **Reload** | none |
| anything else | "Not submitted. Nothing was changed. Try again, or tell the admin." | none |

### 7.8 After submission
The Submission tab is read-only. It lists, per application in the filing, the status badge and a **Record
decision** button, because a government can decide travelers of one filing separately. The assist panel
collapses to one line, "The form sheet is hidden after filing", with **Show the sheet** (which loads it again
and is logged).

### 7.9 Report form changed
Buttons in the assist panel header, on a "Missing" row, and at the foot of the Submission card. Opens
`?dialog=report-form`:
- Title "Report a change in the official form".
- **Portal page** select (the sheet's pages, plus "Whole form or a new page").
- **What changed** radio group: "A new field or question", "A field is gone", "A field is named differently",
  "Different options or format", "A new step (for example a code or a declaration)", "Something else".
- **What you saw** textarea, 10 to 1000 characters, hint "Describe the form, not the traveler. Never include
  passport details." Same server refusal as 6.3.
- **Can you finish this filing by hand?** Yes / No.
- Notice: "This tells the admin. It does not pause the country and does not change this application."
- **Cancel**, **Send report**.
`reportFormChanged` writes an `activity_log` entry on the filing and the country. Open reports show in every
assist panel of that country and on `/countries` until an admin resolves them. Switching the country to Draft
stays a separate admin decision.

## 8. Record decision dialog

Derived from `BORecordDecision.dc.html` and `BORecordDecision-refused.dc.html`. Opened from **Record
decision**; available only when the application is Submitted. One decision per application. Agents and admins.

### 8.1 View 1: enter
Title "Record the government's decision". First line: "{traveler} · {product} · order {orderNo}".

1. **Decision**: two `dv-chip` buttons in `role="radiogroup"` "Decision", **Approved** (check icon) and
   **Refused** (cross icon). Neither is selected at first. The rest of the form appears after a choice.
2. **Government reference** (`dv-input--latin`): required. Prefilled with the filing's reference; editable,
   because some governments give each person or each decision its own number.
3. **Decision date**: required, a native date input; not after today (Israel) and not before the filing date.
   Empty at first.
4. **The government's file**: required in both variants. A `dv-upload` area with a file button and drag and
   drop. Accepts PDF, JPEG, PNG, up to 10 MB.
   - Approved: label "The eVisa file from the portal".
   - Refused: label "The refusal notice from the portal", hint "If the portal gives no file, save the refusal
     page as a PDF and upload that."
5. Refused only: **Reason given by the government**, textarea, required, placeholder "Copy the wording from
   the portal", hint "The traveler reads this after signing in. Use the government's words."
6. Notice:
   - Approved (`dv-notice--success`): "Saving sets the status to **Approved** and emails the traveler a link
     to sign in and download the government's file, unchanged."
   - Refused (`dv-notice--error`): "Saving sets the status to **Rejected** and emails the traveler that a
     decision is ready. After signing in they see the reason and their next steps. Refunds follow the refund
     policy."
Footer: **Cancel**, **Continue**.

File handling, byte for byte:
- When a file is chosen, the browser computes its SHA-256, then uploads the untouched bytes through a server
  action to `registerDocument` with `source: 'government'`. Nothing converts, renames, compresses, strips
  metadata from, or watermarks the file. The original file name is stored as a label only.
- The service returns the document id and the SHA-256 it computed on what it stored. The dialog compares the
  two. Equal: the area becomes `dv-upload--done`, showing the file name, the size and "Stored exactly as
  downloaded from the portal · SHA-256 {first 12 characters}…". Different: `dv-upload--error`, "The stored
  file does not match the file you chose. Nothing was recorded. Upload it again.", and the pending document
  is discarded.
- **Replace file** is available until the decision is saved. A pending file that is never attached to a
  decision is removed by the service.
- An empty file, a wrong type or an oversize file is refused before upload with a field error.

### 8.2 View 2: confirm
Same dialog, title "Check before you save". Focus moves to the title.
- Summary as a `dv-kv` list: Traveler, Order, Decision (badge), Government reference, Decision date, File
  (name, size, hash start), and for a refusal the reason.
- **Open the stored file** (logged, 60-second link, opens the viewer above the dialog).
- Required checkbox: "I opened the file and it is the government's decision for {traveler name}." It is
  enabled only after the stored file was opened once in this dialog.
- Warning line: "A recorded decision cannot be edited or removed."
- Footer: **Back**, and **Record approval** (primary) or **Record refusal** (danger).

Saving calls `recordDecision` with outcome, reference, date, document id and, for refusals, the reason. The
service writes the decision row and the status in one transaction; no other path can set Approved or
Rejected, and this app has no status control anywhere else.

### 8.3 After saving
The dialog closes; the badge and the Filing card update; a live region says "Decision recorded: Approved" or
"Decision recorded: Rejected". Focus goes to the `h1`. When other travelers of the same filing are still
Submitted, a notice offers "Record the decision for {next name}", which reopens the dialog for that traveler
with the outcome, reference and date carried over and the file empty (each traveler's file is uploaded for
that traveler).

### 8.4 What the traveler is told
- Approved: the `decision_ready` email with a sign-in link. No file and no passport data in the email. After
  sign-in, My trips offers the download; the bytes served are the stored bytes, and the service re-checks the
  hash on every download.
- Refused: the `decision_ready` email saying the government has decided, with the same sign-in link. After
  sign-in they see the outcome "Refused by the government", the reason as recorded, and next steps from the
  refund policy placeholder in `POLICY.refunds` (service fee kept, one free refiling when the cause can be
  fixed; pending Tal). The dialog never promises a refund amount.

### 8.5 Errors
Missing reference, date or file, date out of range, missing reason (inline, focus on the first); upload
failed ("The file could not be stored. Check your connection and upload it again."); status is no longer
Submitted (conflict state; nothing recorded); decision already recorded ("A decision is already recorded for
this traveler." and the dialog closes on **Close**); any other failure ("Not recorded. Nothing was changed.").

## 9. Countries, refunds

### 9.1 Countries (`/countries`)
`h1` "Countries". Line: "Countries are configured in files and change with a release. Only the Live or Draft
switch changes here."

Table (`dv-table`), one row per config from `listCountries()`:

| Column | Content |
|---|---|
| Country | Name, linking to `/countries/[code]`; product names under it |
| State | Badge **Live** (`dv-badge--approved` style) or **Draft** (plain); "Coming soon" for `availability: 'comingSoon'` |
| Config version | "v4" |
| Filing | "Family filing", "Group filing, up to 10", "One filing per traveler" |
| Government fee | Per served nationality: "ISR: USD 77.00 per traveler", "ISR: none"; with "checked 27 Nov 2026" when the config has `checkedAt` |
| Service fee | "ILS 212.00 per traveler", with a muted "placeholder" tag when `placeholder` is true |
| Field list | "Confirmed 12 Nov 2026" or, in warning colour, "Not confirmed by a real filing" |
| Portal terms | "Read 27 Nov 2026" or "Not read" |
| Switch (admins only) | **Switch to Draft** or **Switch to Live** |

Above the table, when there are open form reports: a notice per country with the reports and, for admins,
**Mark as handled** on each.

Switch behaviour (admin, step-up code when older than 15 minutes):
- To Live is disabled when `canGoLive(config)` fails; the reason from that function shows under the button
  ("Field list not verified by a watched real filing"). The server calls `canGoLive` again.
- Both directions open a confirmation dialog. To Draft: "Switch Morocco to Draft? New orders for Morocco stop
  at once. The {n} open orders continue and can still be filed." To Live: "Switch Morocco to Live? Travelers
  can order Morocco as soon as you confirm."
- Buttons **Cancel**, **Switch to Draft** / **Switch to Live**. Calls `setCountryState`; logged.
Agents see the table without the last column. A "coming soon" country has no switch for anyone.

`/countries/[code]` (read-only, both roles): cards Product, Fees (two separate blocks, government and
service), Timing, Portal (official link as text, filing unit, `needsMailbox`, terms date, and the steps in
order with kind and a "By hand" badge), Fields (table: key, label, required, sensitive, official page,
official name, transform), Documents, Declarations (text, version, source), Request-info templates. No
traveler data on this page.

States: loading skeleton; a config that fails to load is a build error, so the route error page suffices;
state lookup error shows "–" for State and hides the switches.

### 9.2 Record a refund (`/orders/[orderNo]/refunds/new`, admin only)
Reached from the Filing card link. `h1` "Record a refund · {orderNo}". Opening notice (`dv-notice`): "This
form records a refund you already made in the payment gateway's dashboard. It does not move money."

Above the form, "Paid on this order": a `dv-fees` table with one row per traveler and fee type (two lines per
traveler: government fee and service fee), columns Paid, Already refunded, Left. Amounts in ILS; the
government fee shows its original currency as a sub-line. Below it, any refunds already recorded.

Form (`dv-fields`):
| Field | Rule |
|---|---|
| Traveler | Select of the order's travelers; required |
| Fee line | Radio: "Government fee" or "Service fee"; required. One refund record is one traveler and one fee line |
| Amount (ILS) | Prefilled with what is left on that line; more than zero, not more than what is left |
| Reason | Select: "Government refused the application", "Our error", "Traveler cancelled before filing", "Paid twice", "Government fee changed", "Other" |
| Note | Required for "Other"; optional otherwise; same passport-data refusal |
| Gateway refund reference | Required text |
| Refunded on | Date, not in the future, default today |

**Review** shows a confirmation dialog: "Record this refund? Daniel Levi · service fee · ILS 212.00 ·
Our error · gateway reference {ref}. This adds a permanent record." with **Cancel** and **Record refund**.
Calls `recordRefund`. Success returns to the order's Activity tab with "Refund recorded". To refund both fee
lines the admin submits the form twice; after the first, **Record another for this order** keeps the traveler.
Errors: amount above what is left; duplicate gateway reference ("This gateway reference is already recorded
on this order."); order not paid (the page shows "This order has no payment to refund." and no form).
Agents who open the URL get the 403 page.

## 10. Keyboard flow and focus

### 10.1 Principles
- Everything works with Tab, Shift+Tab, Enter and Space alone. Shortcuts are extras.
- Single-key shortcuts fire only when focus is not in an input, textarea, select or dialog, never with a
  modifier held, and can be switched off on `/account` (cookie `bo_shortcuts`). `?` opens a list of them.
- **No shortcut changes a record.** None ticks a step, saves a reference, marks ready or submitted, records a
  decision or sends a request. Those need focus on the control and Enter or Space.
- Focus is always visible (the design's focus ring); nothing removes outlines.

### 10.2 Shortcuts
| Where | Key | Action |
|---|---|---|
| Anywhere | `?` | Show keyboard shortcuts |
| Anywhere | `g` then `a` | Go to Applications |
| Queue | `/` | Focus search |
| Queue | `j` / `k` | Next / previous row (moves focus to the Applicant link) |
| Queue | `Enter` | Open the focused application |
| Detail | `1` `2` `3` `4` | Details and checks, Documents, Submission, Activity |
| Detail | `[` / `]` | Previous / next traveler on the order |
| Detail | `c` | Open or close Compare with passport page |
| Detail | `r` | Open Request info (when allowed) |
| Assist panel | `j` / `k` or `↓` / `↑` | Next / previous field row (focus on its Copy button) |
| Assist panel | `Enter` or `Space` on Copy | Copy, then focus the next row |
| Assist panel | `n` / `p` | First row of the next / previous portal page |
| Assist panel | `s` | Move focus to the current step in the checklist (focus only; it does not tick) |
| Viewer | `+` `-` `0` `r` | Zoom in, zoom out, fit, rotate |

### 10.3 The daily filing loop
Two windows side by side: the back office (or the pop-out) and the government portal.
1. `/applications` opens with `status` and `agent` as the agent last used them. `j` to the first row, `Enter`.
2. Details tab. Read the check results; `c` to compare with the passport page; `Esc` or `c` to close.
   Tab to **Mark ready to submit**, Enter, Enter on **Mark ready**. `]` to the next traveler; repeat.
3. `3` for Submission. Focus lands on the Submission card heading. Tab to **Open the official portal**,
   Enter: the portal opens in a new tab.
4. On the portal, do the first steps by hand. Back in the back office: `s`, Space on the current step.
5. `j` to the first field. Enter copies and moves to the next field. Switch window (Alt+Tab or Cmd+Tab),
   paste, Tab on the portal, switch back, Enter. One key here per field. `n` at each new portal page.
6. Files: Tab to **Download** on each file; upload on the portal.
7. By-hand steps in order: do each on the portal, then `s` and Space here. For payment: fill the short
   payment form, Enter on **Save payment**.
8. After the final-submit tick, focus is already in the reference field. Paste, Enter.
9. Tab to **Mark as submitted**, Enter, Enter in the confirmation.
10. Focus lands on "Next filing: …" (per-person countries) or on the breadcrumb link back to the queue.

### 10.4 Dialogs
- Native `<dialog>` with `showModal()`; `aria-labelledby` the title. The page behind is inert. The designed
  `dv-scrim` look is applied to `::backdrop`.
- Opening focus: the first field, except where stated (the title on confirmation views, the **Cancel**
  button on destructive confirmations: override, switch to Draft, record refusal confirm).
- Tab cycles inside. `Esc` closes; if the form has changes, it first asks "Discard what you typed?" with
  **Keep editing** (default) and **Discard**. A click on the backdrop behaves like `Esc`.
- Closing returns focus to the control that opened the dialog. If that control no longer exists (the status
  changed), focus goes to the `h1`.
- On a server error the dialog stays open, the notice gets focus, and nothing typed is lost.
- The document viewer opened from inside Record decision stacks above it; closing it returns focus to
  **Open the stored file**.
- Status changes are announced through one polite live region in the shell; errors use `role="alert"`.

## 11. Messages table

All copy lives in `apps/backoffice/messages/en.ts`. `{braces}` are parameters. Plural forms are separate keys
(`.one`, `.other`). Text in quotation marks in sections 1 to 10 is the same text as here; where they differ,
this table wins.

### 11.1 Shell and common
| Key | English |
|---|---|
| `app.brand` | Discovery Visas |
| `app.product` | Back office |
| `nav.applications` | Applications |
| `nav.countries` | Countries |
| `nav.signOut` | Sign out |
| `nav.skip` | Skip to main content |
| `role.agent` / `role.admin` | Agent / Admin |
| `common.cancel` | Cancel |
| `common.close` | Close |
| `common.back` | Back |
| `common.continue` | Continue |
| `common.tryAgain` | Try again |
| `common.reload` | Reload |
| `common.saving` | Saving |
| `common.loading` | Loading |
| `common.israelTime` | Times are Israel time. |
| `common.logged` | Your views of this application are logged. |
| `error.route.title` | Something went wrong |
| `error.route.body` | Nothing was changed. Try again. If it keeps happening, give the admin this number: {incidentId}. |
| `error.route.toQueue` | Back to applications |
| `error.notFound.title` | This page does not exist |
| `error.forbidden.title` | Only an admin can open this |
| `error.conflict` | This changed while you were working. Reload to see the latest. |
| `error.generic` | That did not work. Nothing was changed. Try again, or tell the admin. |
| `error.passportData` | This message contains a passport number or a date of birth. Remove it and send again. The traveler sees their details after signing in. |
| `error.passportData.internal` | This text contains a passport number or a date of birth. Remove it and save again. |
| `discard.title` | Discard what you typed? |
| `discard.keep` / `discard.discard` | Keep editing / Discard |
| `idle.title` | Still there? |
| `idle.body` | You will be signed out in 2 minutes. |
| `idle.stay` | Stay signed in |
| `shortcuts.title` | Keyboard shortcuts |
| `status.draft` | Draft |
| `status.needs_info` | Needs info |
| `status.ready_to_submit` | Ready to submit |
| `status.submitted` | Submitted |
| `status.approved` | Approved |
| `status.rejected` | Rejected |

### 11.2 Sign-in and account
| Key | English |
|---|---|
| `signIn.title` | Sign in |
| `signIn.email` / `signIn.password` | Email / Password |
| `signIn.submit` | Continue |
| `signIn.forgot` | Forgot your password? |
| `signIn.error` | That email and password do not match a staff account. |
| `signIn.locked` | Too many attempts. Try again in 15 minutes. |
| `code.title` | Enter your authenticator code |
| `code.body` | Open your authenticator app and type the 6-digit code for Discovery Visas Back office. |
| `code.label` | 6-digit code |
| `code.submit` | Sign in |
| `code.error` | That code is not right. Check the app and try the newest code. |
| `code.useRecovery` | Use a recovery code instead |
| `recovery.title` | Use a recovery code |
| `recovery.body` | Each recovery code works once. |
| `recovery.label` | Recovery code |
| `recovery.error` | That recovery code is not valid or was already used. |
| `recovery.none` | No codes left and no authenticator? Ask the admin to reset your sign-in. |
| `invite.title` | Set your password |
| `invite.body` | You were invited to the back office as {role}. Choose a password of at least 12 characters. |
| `invite.submit` | Save and continue |
| `invite.expired` | This invite link has expired or was already used. Ask the admin for a new one. |
| `password.tooShort` | Use at least 12 characters. |
| `enrol.title` | Set up your authenticator |
| `enrol.body` | Every sign-in needs a code from an authenticator app. Scan this code with the app, or type the key by hand. |
| `enrol.key` | Set-up key |
| `enrol.confirmLabel` | Type the 6-digit code the app shows |
| `enrol.confirm` | Check code |
| `enrol.codes.title` | Save your recovery codes |
| `enrol.codes.body` | These ten codes get you in if you lose your phone. Each works once. They are shown only now. |
| `enrol.codes.copy` / `enrol.codes.download` | Copy codes / Download as text file |
| `enrol.codes.saved` | I saved these codes somewhere safe |
| `enrol.done` | Continue to the back office |
| `forgot.title` | Reset your password |
| `forgot.submit` | Email me a link |
| `forgot.sent` | If that address belongs to a staff account, we sent a link. It works for 30 minutes. |
| `reset.title` | Choose a new password |
| `reset.done` | Password changed. Sign in with it now. You still need your authenticator code. |
| `reset.expired` | This link has expired or was already used. Ask for a new one. |
| `account.title` | Your account |
| `account.changePassword` | Change password |
| `account.newCodes` | Make new recovery codes |
| `account.codesLeft` | {n} recovery codes left |
| `account.theme` | Theme |
| `account.theme.light` / `.dark` / `.system` | Light / Dark / Match system |
| `account.shortcuts` | Single-key keyboard shortcuts |
| `account.signOutAll` | Sign out everywhere |
| `stepUp.title` | Confirm it is you |
| `stepUp.body` | Enter your authenticator code to continue. |

### 11.3 Queue
| Key | English |
|---|---|
| `queue.title` | Applications |
| `queue.search.label` | Search applications |
| `queue.search.placeholder` | Name, order, government reference or passport number |
| `queue.tile.overdue` | Overdue |
| `queue.tile.today` | Due today |
| `queue.tile.unassigned` | Unassigned |
| `queue.tile.open` | {n} open |
| `queue.filter.status` | Filter by status |
| `queue.filter.all` | All |
| `queue.filter.country` / `.countryAll` | Country / All countries |
| `queue.filter.agent` / `.agentAll` / `.agentMe` / `.agentNone` | Agent / All agents / Me / Unassigned |
| `queue.filter.arrival` / `.any` / `.7d` / `.30d` | Arrival date / Any arrival date / Next 7 days / Next 30 days |
| `queue.filter.clear` | Clear filters |
| `queue.col.applicant` / `.status` / `.country` / `.arrival` / `.fileBy` / `.agent` / `.order` | Applicant / Status / Country / Arrival / File by / Agent / Order |
| `queue.lead` | Lead |
| `queue.checksFailed.one` / `.other` | 1 check failed / {n} checks failed |
| `queue.unit.family` / `.group` / `.person` | Family filing / Group filing / One filing each |
| `queue.shownOf` | {shown} of {total} shown |
| `queue.unassigned` | Unassigned |
| `queue.assign` | Assign to me |
| `queue.assign.name` | Assign order {orderNo} to me |
| `queue.assign.done` | Order {orderNo} is assigned to you. |
| `queue.assign.taken` | {name} took this order a moment ago. |
| `queue.footer` | Showing orders {from} to {to} of {total}, soonest filing deadline first |
| `queue.prev` / `queue.next` | Previous / Next |
| `queue.empty.none` | No paid applications yet. New orders appear here after payment. |
| `queue.empty.filtered` | No applications match these filters. |
| `queue.empty.passport` | No application matches. Passport numbers match only when typed in full. |
| `queue.empty.searchAll` | Search all statuses |
| `queue.passportMatch.one` / `.other` | 1 application matches that passport number. The number is not shown here and is not kept in the address bar. / {n} applications match that passport number. The number is not shown here and is not kept in the address bar. |
| `queue.error` | The queue could not be loaded. |
| `due.decided` | Decided {date} |
| `due.filed` | Filed {date} |
| `due.waiting` | Waiting for traveler |
| `due.lastSafe` | Last safe day {date} |
| `due.lastSafePassed` | Last safe day passed {date} |
| `due.overdueDays.one` / `.other` | Overdue · 1 day / Overdue · {n} days |
| `due.overdueHours` | Overdue · {n} h |
| `due.today` | Today, {time} |
| `due.tomorrow` | Tomorrow, {time} |
| `due.later` | {weekday} {date}, {time} |
| `due.partFiled` | {done} of {total} filed |

### 11.4 Detail, checks, documents, activity
| Key | English |
|---|---|
| `detail.breadcrumb` | Applications |
| `detail.subtitle` | {product} · {entries} · arriving {date} |
| `detail.travelers` | Travelers on this order |
| `detail.role.lead` / `.adult` / `.child` | Lead traveler / Adult / Child |
| `detail.tabs` | Application sections |
| `detail.tab.details` / `.documents` / `.submission` / `.activity` | Details and checks / Documents / Submission / Activity |
| `detail.tab.locked` / `.filed` | Locked / Filed |
| `filing.title` | Filing |
| `filing.status` / `.fileBy` / `.arrival` / `.agent` / `.paid` | Status / File by / Arrival / Agent / Paid |
| `filing.paidLine` | {instant} · government fee {govAmount} · service fee {serviceAmount} |
| `filing.reassign` / `.release` | Reassign / Release |
| `filing.failed.one` / `.other` | 1 check failed. / {n} checks failed. |
| `filing.requestInfo` | Request info |
| `filing.markReady` | Mark ready to submit |
| `filing.markReady.blocked` | Fix or override every failed check first. |
| `filing.waiting` | Waiting for {name} since {instant} |
| `filing.viewRequest` | View request |
| `filing.ready` | Ready. File from the Submission tab. |
| `filing.goSubmission` | Go to submission |
| `filing.filed` | Filed {instant} · reference {reference} |
| `filing.recordDecision` | Record decision |
| `filing.openDecision` | Open decision file |
| `filing.together` | Everyone on order {orderNo} is filed together. |
| `filing.separately` | Each traveler on order {orderNo} is filed separately. |
| `filing.recordRefund` | Record a refund |
| `ready.confirm.title` | Mark {name} ready to submit? |
| `ready.confirm.body` | You checked {name}'s details against the passport page and looked at each document. |
| `ready.confirm.notOpened` | You have not opened the passport page for this traveler. |
| `ready.confirm.submit` | Mark ready |
| `ready.refused.unpaid` | Not marked ready. This order is not paid. |
| `ready.refused.failed` | Not marked ready. A failed check has no override. |
| `reassign.title` | Reassign order {orderNo} |
| `reassign.label` | Assign to |
| `reassign.none` | Nobody (unassigned) |
| `reassign.submit` | Reassign |
| `release.confirm` | Release order {orderNo}? It goes back to Unassigned. |
| `details.card.identity` | Passport and identity |
| `details.card.more` | More about this traveler |
| `details.card.trip` | Trip |
| `details.notGiven` | Not given |
| `details.checksRun` | Checks last run {instant} · {passed} passed, {failed} failed, {unverified} typed by traveler |
| `details.runChecks` | Run checks again |
| `details.editing` | The traveler is fixing this application. Values may change. |
| `check.unverified` | Typed by traveler |
| `check.none` | Not checked |
| `check.more` | +{n} more |
| `check.onlyAdmin` | Only an admin can override. |
| `check.override` | Override |
| `check.overridden.failed` | Failed: {label} |
| `check.overridden.by` | Accepted by {name} · {instant} |
| `compare.open` | Compare with passport page |
| `compare.close` | Close comparison |
| `compare.col.field` / `.typed` / `.scan` / `.result` | Field / Typed by traveler / Read from scan / Result |
| `compare.match` / `.mismatch` | Matches scan / Does not match scan |
| `compare.notRead` | Not read |
| `compare.byEye` | Compare by eye |
| `compare.noScan` | The scan could not be read automatically. Compare each value with the image. |
| `viewer.zoomIn` / `.zoomOut` / `.fit` / `.rotate` | Zoom in / Zoom out / Fit / Rotate |
| `override.title` | Override a failed check |
| `override.reason` | Reason |
| `override.reason.hint` | Written to the activity log. Never include passport details. |
| `override.notice` | The application can be marked ready with this check failed. Your name and reason stay on the record. |
| `override.submit` | Override check |
| `override.reason.short` | Give a reason of at least 10 characters. |
| `docs.notice` | Every time a document is opened, your name and the time are recorded. |
| `docs.group.traveler` / `.derived` / `.government` | From the traveler / Prepared for the portal / From the government |
| `docs.kind.passportPage` / `.photo` / `.supportingPdf` / `.decision` | Passport page / Face photo / Supporting document / Government decision |
| `docs.open` | Open |
| `docs.requestNew` | Request new |
| `docs.request` | Request |
| `docs.missing` | Missing. The traveler has not uploaded this. |
| `docs.meetsLimits` | Meets the portal's limits |
| `docs.notAuto` | Not checked automatically: judge background and position |
| `docs.uploaded` | Uploaded {instant} |
| `viewer.footer` | This open is logged with your name and the time. The link behind this view works for 60 seconds. |
| `viewer.expired` | This link has expired. |
| `viewer.openAgain` | Open again |
| `viewer.error` | The document could not be opened. |
| `activity.title` | Activity log |
| `activity.note` | Newest first. Entries cannot be edited or removed. |
| `activity.filter.all` / `.changes` / `.views` | All / Changes / Views |
| `activity.older` | Older entries |
| `activity.opened` | Opened by {name} |
| `activity.docOpened` | {kind} opened by {name} |
| `activity.assigned` | Assigned to {name} |
| `activity.released` | Released by {name} |
| `activity.checks` | Checks run: {passed} passed, {failed} failed, {unverified} typed by traveler |
| `activity.paid` | Payment received: {total} |
| `activity.paid.meta` | government fee {gov} ({govOriginal}), service fee {service} |
| `activity.created` | Application created by the lead traveler, {name} |
| `activity.infoRequested` | Info requested: {items} |
| `activity.infoResolved` | Traveler replaced: {items} |
| `activity.override` | Check overridden: {label} |
| `activity.ready` | Marked ready to submit |
| `activity.stepTicked` | Step ticked: {label} |
| `activity.stepTickedByHand` | By-hand step ticked: {label} |
| `activity.stepUndone` | Step tick undone: {label} |
| `activity.govFee` | Government fee paid: {amount} |
| `activity.reference` | Government reference recorded |
| `activity.submitted` | Marked as submitted |
| `activity.decision` | Decision recorded: {outcome} |
| `activity.formReport` | Form change reported |
| `activity.refund` | Refund recorded: {line} {amount} |
| `activity.actor.system` / `.site` | System / Traveler site |

### 11.5 Request info
| Key | English |
|---|---|
| `ri.title` | Request info for {name} |
| `ri.template` | Template |
| `ri.template.blank` | Blank message |
| `ri.template.replace` | Replace your message with the template? |
| `ri.items` | What the traveler must fix |
| `ri.items.failed` / `.documents` / `.other` | Failed checks / Documents / Other details |
| `ri.items.hint` | The request closes when every ticked item has been replaced. |
| `ri.items.required` | Tick at least one thing the traveler must fix. |
| `ri.message` | Message to {leadName}, the lead traveler |
| `ri.message.hint` | Sent by email. Never include passport details. |
| `ri.message.short` | Write at least 20 characters so the traveler knows what to do. |
| `ri.message.long` | Keep the message under 1000 characters. |
| `ri.notice` | Sending changes the status to **Needs info** and emails the traveler a direct link to the fix. |
| `ri.notice.clock` | The filing promise is paused while we wait. The last safe filing day, {date}, does not move. |
| `ri.notice.started` | Filing has started for this order. Request info only if nothing was submitted on the portal. |
| `ri.preview.title` | What the traveler receives |
| `ri.preview.email` | Email |
| `ri.preview.page` | On their fix page |
| `ri.preview.fixNow` | Fix now |
| `ri.preview.updating` | Updating |
| `ri.preview.failed` | The preview could not be loaded. You can still send. |
| `ri.preview.blocked` | Preview unavailable until the message is fixed. |
| `ri.send` | Send request |
| `ri.sent` | Request sent to {leadName}. |
| `ri.open.title` | Request sent {instant} |

### 11.6 Submission and assist panel
| Key | English |
|---|---|
| `sub.title` | Submission · {country} |
| `sub.unit.family` | One file for the family: {applicant} (applicant) and {n} family member(s) |
| `sub.unit.group` | One group of {n}, one reference |
| `sub.unit.person` | Filing {i} of {n} · {name} |
| `sub.locked` | Filing opens when everyone in this filing is Ready to submit. |
| `sub.othersNotReady` | Other travelers on this order are not ready. Filing one traveler alone can split the trip. |
| `sub.portal` | Open the official portal |
| `sub.formVersion` | Form list version {n} |
| `sub.popout` | Open in a separate window |
| `sub.poppedOut` | The filing is open in a separate window. |
| `sub.showHere` | Show it here too |
| `sub.checked` | Details and documents checked: {name} |
| `sub.byHand` | By hand |
| `sub.done` | Done |
| `sub.undo` | Undo |
| `sub.doneMeta` | {name} · {instant} |
| `step.captcha.help` | Solve it yourself on the portal. Never use a solving service or tool. |
| `step.captcha.tick` | I solved the CAPTCHA myself |
| `step.terms.help` | Read the portal's terms and accept them yourself. |
| `step.terms.tick` | I accepted the portal's terms myself |
| `step.declaration.help` | Tick each statement on the portal only if the traveler accepted it with us. |
| `step.declaration.tick` | I ticked only statements the traveler accepted |
| `step.declaration.accepted` | Accepted by {name} · {instant} · version {version} |
| `step.declaration.missing` | The traveler has not accepted this statement. Do not tick it on the portal. |
| `step.emailLink.help` | Open the link the portal emailed to this order's mailbox. |
| `step.emailLink.tick` | I opened the emailed link myself |
| `step.mailbox` | Order mailbox |
| `step.mailbox.missing` | No mailbox is set for this order. Ask the admin. |
| `step.otp.help` | Type the one-time code from the mailbox into the portal. Never enter it here and never ask the traveler for it. |
| `step.otp.tick` | I entered the one-time code myself |
| `step.review.help` | Read the portal's summary page against the sheet before you continue. |
| `step.review.tick` | I reviewed the portal's summary myself |
| `step.finalSubmit.help` | Press the portal's final submit button yourself. |
| `step.finalSubmit.tick` | I pressed final submit myself |
| `step.payment.help` | Pay on the portal with the company card. Never type card details into this back office. |
| `step.payment.tick` | I paid the government fee myself on the portal |
| `fee.duePerTraveler` | {amount} × {n} travelers = {total} |
| `fee.duePerFiling` | {total} for the filing |
| `fee.none` | No government fee for this filing ({zero}) |
| `fee.travelerPaid` | The traveler paid {amountIls} for this line. |
| `fee.record` | Record payment |
| `fee.amount` / `.currency` / `.card` / `.paidAt` / `.reference` / `.receipt` / `.note` | Amount paid / Currency / Card / Paid at / Portal payment reference (optional) / Portal receipt (optional) / Note |
| `fee.differs` | This is {difference} {moreOrLess} than expected. Add a note. |
| `fee.noPayment.tick` | The portal asked for no payment |
| `fee.save` | Save payment |
| `fee.doneMeta` | {amount} on {card} · {name} · {instant} |
| `ref.title` | Record the government reference |
| `ref.meta` | Needed to mark as Submitted |
| `ref.label` | Government reference |
| `ref.save` | Save reference |
| `ref.change` | Change |
| `ref.check` | Check it against the portal, character by character. |
| `ref.required` | Paste the reference from the portal. It is required before Submitted. |
| `ref.duplicate` | This reference is already recorded on order {orderNo}. Check you copied the right one. |
| `sub.mark` | Mark as submitted |
| `sub.stillNeeded` | Still needed: {items} |
| `sub.confirm.title` | Mark as submitted? |
| `sub.confirm.body.one` / `.other` | You filed 1 application on the {country} portal: / You filed {n} applications on the {country} portal: |
| `sub.confirm.reference` | Government reference: {reference} |
| `sub.confirm.note` | Each lead traveler gets the "filed" email. This cannot be undone here. |
| `sub.marked` | Marked as submitted. |
| `sub.filedBy` | Filed {instant} by {name} |
| `sub.next` | Next filing: {name} |
| `sub.refused.step` | Not submitted. This step is not ticked: {label}. |
| `sub.refused.byPerson` | Not submitted. "{label}" must be ticked by a signed-in person. |
| `sub.refused.reference` | Not submitted. Paste the government reference first. |
| `sub.refused.duplicate` | Not submitted. This reference is already on order {orderNo}. |
| `sub.refused.fee` | Not submitted. Record the government fee payment first. |
| `sub.refused.notReady` | Not submitted. {name} is no longer Ready to submit. |
| `sub.refused.mfa` | Confirm it is you. Enter your authenticator code, then try again. |
| `sub.refused.conflict` | Not submitted. This filing changed while you were working. |
| `sub.refused.other` | Not submitted. Nothing was changed. Try again, or tell the admin. |
| `step.refused.order` | Finish the earlier steps first. |
| `step.refused.other` | The step was not saved. Try again. |
| `assist.title` | Official form · {product} |
| `assist.intro` | Fields are in the portal's order. Values are already in the portal's format. |
| `assist.verified` | Field list confirmed by a real filing on {date} |
| `assist.unverified` | This field list has not been confirmed by a real filing. Expect differences and report them. |
| `assist.pageProgress` | {page} · {copied} of {total} |
| `assist.applicant` | Applicant: {name} |
| `assist.familyMember` | Family member {i}: {name} |
| `assist.groupMember` | Group member {i}: {name} |
| `assist.copy` | Copy |
| `assist.copy.name` | Copy {field} |
| `assist.copied` | Copied |
| `assist.copied.live` | Copied {field}. Next: {next}. |
| `assist.copied.last` | Copied {field}. That was the last field. |
| `assist.copy.manual` | Press Ctrl+C to copy |
| `assist.blank` | Leave blank |
| `assist.missing` | Missing |
| `assist.hint.dateDMY` / `.dateDMYSlash` / `.dateMDY` / `.dateYMD` | DD-MM-YYYY / DD/MM/YYYY / MM-DD-YYYY / YYYY-MM-DD |
| `assist.hint.upper` / `.lower` / `.digitsOnly` / `.e164` / `.map` | capital letters / small letters / digits only / with country code / choose from the list |
| `assist.files.title` | Files to upload |
| `assist.files.row` | {kind}: {name} |
| `assist.files.facts` | {format} · {width} × {height} px · {size} of {max} allowed |
| `assist.files.download` | Download |
| `assist.files.preview` | Preview |
| `assist.files.hint` | Downloads are logged. Delete the files from your computer after filing. |
| `assist.files.fails` | Does not meet the portal's limits: {reason} |
| `assist.error` | The form sheet could not be built. Nothing is wrong with the application. Try again, or tell the admin. |
| `assist.empty` | No official field list for this country yet. |
| `assist.hidden` | The form sheet is hidden after filing. |
| `assist.show` | Show the sheet |
| `report.button` | Report form changed |
| `report.title` | Report a change in the official form |
| `report.page` | Portal page |
| `report.page.whole` | Whole form or a new page |
| `report.kind` | What changed |
| `report.kind.new` / `.gone` / `.renamed` / `.format` / `.step` / `.other` | A new field or question / A field is gone / A field is named differently / Different options or format / A new step (for example a code or a declaration) / Something else |
| `report.what` | What you saw |
| `report.what.hint` | Describe the form, not the traveler. Never include passport details. |
| `report.canFinish` | Can you finish this filing by hand? |
| `report.yes` / `report.no` | Yes / No |
| `report.notice` | This tells the admin. It does not pause the country and does not change this application. |
| `report.send` | Send report |
| `report.sent` | Report sent. Thank you. |
| `report.open` | {name} · {date}: {summary} |

### 11.7 Record decision
| Key | English |
|---|---|
| `rd.title` | Record the government's decision |
| `rd.context` | {name} · {product} · order {orderNo} |
| `rd.decision` | Decision |
| `rd.approved` / `rd.refused` | Approved / Refused |
| `rd.choose` | Choose Approved or Refused. |
| `rd.reference` | Government reference |
| `rd.reference.required` | Enter the government reference. |
| `rd.date` | Decision date |
| `rd.date.required` | Enter the date of the decision. |
| `rd.date.future` | The decision date cannot be in the future. |
| `rd.date.early` | The decision date cannot be before the filing date, {date}. |
| `rd.file.approved` | The eVisa file from the portal |
| `rd.file.refused` | The refusal notice from the portal |
| `rd.file.refused.hint` | If the portal gives no file, save the refusal page as a PDF and upload that. |
| `rd.file.choose` | Choose file |
| `rd.file.replace` | Replace file |
| `rd.file.required` | Upload the government's file. |
| `rd.file.type` | Use a PDF, JPEG or PNG file. |
| `rd.file.size` | The file is larger than 10 MB. |
| `rd.file.uploading` | Storing the file |
| `rd.file.stored` | Stored exactly as downloaded from the portal · SHA-256 {hash}… |
| `rd.file.mismatch` | The stored file does not match the file you chose. Nothing was recorded. Upload it again. |
| `rd.file.failed` | The file could not be stored. Check your connection and upload it again. |
| `rd.reason` | Reason given by the government |
| `rd.reason.placeholder` | Copy the wording from the portal |
| `rd.reason.hint` | The traveler reads this after signing in. Use the government's words. |
| `rd.reason.required` | Enter the reason the government gave. |
| `rd.notice.approved` | Saving sets the status to **Approved** and emails the traveler a link to sign in and download the government's file, unchanged. |
| `rd.notice.refused` | Saving sets the status to **Rejected** and emails the traveler that a decision is ready. After signing in they see the reason and their next steps. Refunds follow the refund policy. |
| `rd.confirm.title` | Check before you save |
| `rd.confirm.openFile` | Open the stored file |
| `rd.confirm.check` | I opened the file and it is the government's decision for {name}. |
| `rd.confirm.openFirst` | Open the stored file first. |
| `rd.confirm.warning` | A recorded decision cannot be edited or removed. |
| `rd.submit.approved` | Record approval |
| `rd.submit.refused` | Record refusal |
| `rd.done` | Decision recorded: {outcome}. |
| `rd.next` | Record the decision for {name} |
| `rd.already` | A decision is already recorded for this traveler. |
| `rd.notSubmitted` | Not recorded. This application is not in Submitted. |
| `rd.failed` | Not recorded. Nothing was changed. |

### 11.8 Countries and refunds
| Key | English |
|---|---|
| `countries.title` | Countries |
| `countries.intro` | Countries are configured in files and change with a release. Only the Live or Draft switch changes here. |
| `countries.col.country` / `.state` / `.version` / `.filing` / `.govFee` / `.serviceFee` / `.fields` / `.terms` / `.switch` | Country / State / Config version / Filing / Government fee / Service fee / Field list / Portal terms / Switch |
| `countries.live` / `.draft` / `.comingSoon` | Live / Draft / Coming soon |
| `countries.filing.family` / `.group` / `.person` | Family filing / Group filing, up to {n} / One filing per traveler |
| `countries.fee.perTraveler` / `.perFiling` / `.none` | {nat}: {amount} per traveler / {nat}: {amount} per filing / {nat}: none |
| `countries.fee.checked` | checked {date} |
| `countries.placeholder` | placeholder |
| `countries.fields.ok` / `.no` | Confirmed {date} / Not confirmed by a real filing |
| `countries.terms.ok` / `.no` | Read {date} / Not read |
| `countries.toDraft` / `.toLive` | Switch to Draft / Switch to Live |
| `countries.cannotLive` | Cannot go Live: {reason} |
| `countries.confirm.draft.title` | Switch {country} to Draft? |
| `countries.confirm.draft.body` | New orders for {country} stop at once. The {n} open orders continue and can still be filed. |
| `countries.confirm.live.title` | Switch {country} to Live? |
| `countries.confirm.live.body` | Travelers can order {country} as soon as you confirm. |
| `countries.switched` | {country} is now {state}. |
| `countries.reports.title` | Form changes reported for {country} |
| `countries.reports.handled` | Mark as handled |
| `countries.detail.steps` | Portal steps |
| `countries.detail.fields` | Fields and where they go on the official form |
| `refund.title` | Record a refund · {orderNo} |
| `refund.notice` | This form records a refund you already made in the payment gateway's dashboard. It does not move money. |
| `refund.paid.title` | Paid on this order |
| `refund.col.traveler` / `.line` / `.paid` / `.refunded` / `.left` | Traveler / Fee line / Paid / Already refunded / Left |
| `refund.line.gov` / `.service` | Government fee / Service fee |
| `refund.traveler` / `.amount` / `.reason` / `.note` / `.gatewayRef` / `.date` | Traveler / Amount (ILS) / Reason / Note / Gateway refund reference / Refunded on |
| `refund.reason.refused` / `.ourError` / `.cancelled` / `.duplicate` / `.feeChanged` / `.other` | Government refused the application / Our error / Traveler cancelled before filing / Paid twice / Government fee changed / Other |
| `refund.review` | Review |
| `refund.confirm.title` | Record this refund? |
| `refund.confirm.body` | {name} · {line} · {amount} · {reason} · gateway reference {ref}. This adds a permanent record. |
| `refund.submit` | Record refund |
| `refund.done` | Refund recorded. |
| `refund.another` | Record another for this order |
| `refund.tooMuch` | Only {left} is left on this line. |
| `refund.duplicate` | This gateway reference is already recorded on this order. |
| `refund.unpaid` | This order has no payment to refund. |

## 12. Service-layer calls this design expects

`@evisa/db` was an empty stub when this was written. Names are proposals; the coder maps them to the real
index and reports gaps to the commander. Calls marked **gap** are not in the "expected surface" list of
`docs/CONTRACTS.md` and are requests to the Backend squad. Until a gap is filled, the coder builds the screen
against a typed adapter in `apps/backoffice/lib/services.ts` (the only file that imports `@evisa/db`), so
nothing else changes when names settle.

| Call | Used by | Must return or do | In contract list |
|---|---|---|---|
| `queueQuery(db, actor, { status, country, agent, arrival, due, term, sort, dir, page })` | Queue | Orders with their applications (name, status, failed-check count, lead flag), country, arrival, `fileByAt`, `lastSafeFilingDate`, paused flag, filed and decided dates, agent; total orders; status counts; tile counts; per row `matchedBy` (`name`, `order`, `reference`, `passport`). Logs a passport search | yes ("queue query"); counts and `matchedBy` are asks |
| `assignOrder(db, actor, { orderId, toStaffId, onlyIfUnassigned })` | Queue, detail | Atomic; reports who holds the order when it loses | yes ("assign") |
| `listStaff(db, actor)` | Filters, reassign | Id, display name, role, active | **gap** |
| `getOrderOverview(db, actor, { orderNo })` | Redirect, person switcher | Travelers, statuses, filing unit, filings | **gap** |
| `getApplicationDetail(db, actor, { orderNo, applicationId })` | Detail | Decrypted answers, latest check run and results with overrides, order money summary, open info request, `viewerOpened` flags; writes `access_log` | **gap** (read side) |
| `runChecks(db, actor, { applicationId })` | Details | New run | yes |
| `overrideCheck(db, actor, { checkResultId, reason })` | Details | Admin only; refuses passport data in the reason | **gap** |
| `listDocuments(db, actor, { applicationId })` | Documents | Kind, source, format, size, dimensions, uploaded at, hash, check results | **gap** |
| `issueDocumentLink(db, actor, { documentId, purpose })` | Viewer, assist files, decision file | 60-second link; writes `access_log` | yes |
| `listActivity(db, actor, { orderId, applicationId, filter, cursor })` | Activity | Merged activity and access entries, typed, without passport values | **gap** |
| `previewInfoRequest(db, actor, input)` | Request info | Same payload builder as the send; subject and text; applies the passport-data refusal; writes nothing | **gap** |
| `requestInfo(db, actor, { applicationId, items, message, templateKey })` | Request info | Creates the request, moves to Needs info, queues the email; refuses passport data | yes |
| `getFiling(db, actor, { filingId })` | Submission | Steps with kind, by-hand flag, who and when; reference; fee due and payment; applications; consents for government declarations; mailbox address; filing data for `buildAssistSheet`; writes `access_log` | **gap** (read side) |
| `tickFilingStep(db, actor, { filingId, stepKey, undo? })` | Submission | Enforces order, staff session and person for by-hand steps | yes ("filing steps tick"); undo is an ask |
| `recordGovFeePayment(db, actor, { filingId, amountMinor, currency, cardLabel, paidAt, portalRef?, receiptDocumentId?, note? })` | Submission | Writes `gov_fee_payments` and ticks the payment step in one transaction | **gap** |
| `setGovernmentReference(db, actor, { filingId, reference })` | Submission | Reports a duplicate with the other order number | yes |
| `transition(db, actor, { command, … })` | Mark ready, mark submitted | Typed refusal codes (7.7) | yes |
| `registerDocument(db, actor, { applicationId, source: 'government', bytes, fileName })` | Record decision, fee receipt | Stores bytes unchanged; returns id and SHA-256 | yes |
| `recordDecision(db, actor, { applicationId, outcome, reference, decisionDate, documentId, reason? })` | Record decision | One transaction with the status | yes |
| `reportFormChanged`, `listOpenFormReports`, `resolveFormReport` | Assist, countries | Stored as `activity_log` entries (report and resolution are both inserts) | **gap** |
| `getCountryStates`, `setCountryState(db, actor, { code, state })` | Countries | Admin only; calls `canGoLive`; count of open orders for the confirmation | yes ("country state switch") |
| `getOrderMoney(db, actor, { orderNo })`, `recordRefund(db, actor, { orderId, travelerRef, line, amountMinor, reasonCode, note?, gatewayRef, refundedOn })` | Refund form | Lines paid, refunded and left per traveler and fee type; admin only | **gap** |

Requests to other squads:
- **Backend**: the gaps above; typed error codes instead of message strings; the tables `better-auth` needs
  beside `staff`; a `purpose` on `access_log` rows (`detail_view`, `assist_view`, `document_open`,
  `portal_upload`, `passport_search`).
- **Form-filler**: `buildAssistSheet` should return, per page, the traveler a repeated page belongs to, per
  field the transform name and an "empty" flag, and the list of portal files with the document ids of the
  prepared versions.
- **UI**: `dv-chip[aria-current="page"]` styled like the pressed chip; `dv-kv__row` support for a second line
  under the value; a `dialog.dv-dialog::backdrop` rule using `--scrim`; `dv-dialog--wide` (880 px).
- **Payments and compliance**: a `decision_ready` payload that carries the outcome without the reason; the
  `action_needed` render returning subject and plain text for the preview.

## 13. Build notes for the coder

Suggested tree (names are a suggestion; routes are not):
`app/(auth)/…` for section 2; `app/(app)/layout.tsx` (shell, `requireStaff`); `app/(app)/applications/page.tsx`;
`app/(app)/orders/[orderNo]/page.tsx` (redirect); `app/(app)/orders/[orderNo]/[applicationId]/page.tsx` with
one server component per tab; `app/(app)/orders/[orderNo]/refunds/new/page.tsx`;
`app/(app)/countries/page.tsx` and `[code]/page.tsx`; `app/(popout)/filings/[filingId]/assist/page.tsx`;
`app/(app)/account/page.tsx`; `proxy.ts`; `lib/services.ts`, `lib/auth.ts`, `lib/deadline.ts` (formatting only),
`lib/format.ts`; `messages/en.ts`; `components/` for the client parts (dialogs, assist rows, viewer, search).

- `params` and `searchParams` are promises in Next 16; await them.
- Client components are small and receive plain data: `AssistSheet` (copy and focus), `FilingChecklist`
  (forms posting to actions), `DocumentViewer`, `ModalDialog`, `QueueSearch`, `ShortcutLayer`, `LiveRegion`.
- New `bo-` classes: `bo-queue__group`, `bo-tiles`, `bo-tile`, `bo-toolbar`, `bo-person-switcher`,
  `bo-person`, `bo-detail` (two-column wrap), `bo-card` (the designed white section card), `bo-doc`
  (document block), `bo-submission` (two columns), `bo-assist__list`, `bo-assist__row`, `bo-assist__pages`,
  `bo-compare`, `bo-viewer`, `bo-auth` (centered card page), `bo-popout`. Values for spacing and sizes come
  from the design files' inline styles (for example tiles: `flex: 1 1 150px`, number 24/30 px semibold;
  person card: `flex: 1 1 260px`; document tile 96 × 120 px; activity card max width 760 px).
- Tests the reviewer expects: Vitest for `lib/deadline.ts` (every row of 4.5), the search classifier (4.4)
  and the message keys (no missing key); Playwright with axe for each screen at 1024 and 1440 px, using fake
  data and the local mocks only; one end-to-end run "paid, ready, filed on the local mock, decision recorded,
  identical bytes downloaded". In development and tests the official portal link may be replaced by the local
  mock through an environment setting; production reads the config only.

## 14. Acceptance checklists

A reviewer ticks each line with fake data. "Agent" and "Admin" are test accounts with those roles.

### 14.1 Shell and sign-in
- [ ] The side navigation has exactly Applications and Countries. Payments, Staff and Reports are absent
      from the page source.
- [ ] Every authenticated response has `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.
- [ ] After a correct password and before a code, every app URL redirects to the code step.
- [ ] A new staff member cannot reach the queue without enrolling an authenticator and confirming the
      recovery codes checkbox.
- [ ] A recovery code signs in once and fails the second time.
- [ ] Wrong email and wrong password give the same message.
- [ ] Password reset does not remove the authenticator requirement.
- [ ] The session ends after 30 minutes idle and after 8 hours; the idle dialog appears 2 minutes before.
- [ ] No traveler site cookie is read or set; all cookies start with `bo_`.
- [ ] The skip link works; each page has one `h1` and a specific `<title>`.
- [ ] axe reports no violations at 1024 and 1440 px, light and dark.

### 14.2 Queue
- [ ] Only paid orders are listed.
- [ ] Rows of one order are adjacent in one group with shared cells; a page never splits an order.
- [ ] Every filter, the sort and the page are in the address bar; reloading the URL gives the same view.
- [ ] Chip counts equal the number of rows each chip would show under the other filters.
- [ ] Tiles link to filtered views and their numbers match those views.
- [ ] Name, order number and government reference searches work and appear as `?q=`.
- [ ] A full passport number finds its application; the number is absent from the address bar, the page
      source, the browser history and the server log; the search field is empty afterwards.
- [ ] A partial passport number finds nothing and shows the passport-specific empty text.
- [ ] No row, tooltip or attribute in the list contains a passport number or a date of birth.
- [ ] Each row of 4.5 renders as specified (fixture per row), including the paused state with the last safe
      day, and overdue and today carry an icon as well as colour.
- [ ] "Assign to me" assigns in one step; when two agents press at once, exactly one wins and the other sees
      who took it.
- [ ] The no-match state matches `BOQueue-empty.dc.html` and **Clear filters** resets the URL.
- [ ] `/`, `j`, `k` and Enter work, and do nothing while typing in the search field.

### 14.3 Detail: details and checks
- [ ] Header, person switcher and Filing card match `BODetail.dc.html`; the current traveler is marked with
      `aria-current`.
- [ ] The four section links navigate by URL and the current one has `aria-current="page"`.
- [ ] Fields come from the country config: a Sri Lanka order and a Morocco order show different field lists
      with no code change.
- [ ] Pass, fail, unverified, overridden and not-checked results render as in 5.3; unverified reads "Typed by
      traveler" with no icon.
- [ ] A failed row offers Request info to agents and Override to admins only.
- [ ] Opening the page writes one access-log entry visible in Activity.
- [ ] "Mark ready to submit" is disabled with a reason while a failure has no override; the server refuses
      it too when called directly.
- [ ] The mark-ready dialog warns when the passport page was never opened by this agent.
- [ ] Compare with passport page shows the image beside typed and scanned values, marks mismatches, and
      degrades to "Compare by eye" when there is no scan reading.
- [ ] Override needs a reason of 10 characters or more, refuses a reason containing the passport number or
      date of birth, and shows who accepted the failure and why on the row and in Activity.
- [ ] An agent calling the override action directly gets a refusal.

### 14.4 Documents and viewer
- [ ] No document image or thumbnail loads before **Open** is pressed (network panel shows no file request).
- [ ] Each **Open** creates one access-log entry with the agent, the document and the time.
- [ ] The link stops working 60 seconds after issue; **Open again** issues and logs a new one.
- [ ] The notice that every open is logged is visible on the tab and in the viewer.
- [ ] The signed link never appears in the address bar or in storage.
- [ ] Zoom, rotate and fit work by mouse and keyboard; Esc closes and focus returns to **Open**.

### 14.5 Request info
- [ ] The dialog matches `BORequestInfo.dc.html` plus the preview column.
- [ ] Templates come from the country config; choosing one fills the message and asks before replacing an
      edited message.
- [ ] Sending needs at least one ticked item and a message of 20 to 1000 characters.
- [ ] A message containing any traveler's passport number or date of birth (several formats) is refused,
      nothing is sent, the status is unchanged, and the matched text is not echoed.
- [ ] The preview text equals the email actually written by the dev mail transport.
- [ ] After sending: status Needs info, deadline cell "Waiting for traveler" with the last safe day, one
      activity entry, one email with a fix link and no passport data.
- [ ] A second request cannot be opened while one is open.
- [ ] Focus is trapped in the dialog, Esc asks before discarding typed text, and focus returns correctly.

### 14.6 Submission panel and assist panel
- [ ] Morocco (family) and Sri Lanka (group) orders show one panel for the order; a Vietnam (person) fixture
      shows one panel per traveler with "Filing i of n".
- [ ] The panel is locked, with no passport values in the page, until every application in the filing is
      Ready to submit.
- [ ] Steps equal the config's portal steps in order, with "By hand" on every hand kind.
- [ ] Only the current step can be ticked; ticking out of order is refused by the server as well.
- [ ] Each by-hand tick is a separate request made from a staff session and shows the person and time; no
      keyboard shortcut and no bulk control ticks a step.
- [ ] The declaration step lists the government statements with the traveler's consent record and is blocked
      when a record is missing.
- [ ] The one-time-code step has no input for the code.
- [ ] The payment step shows the fee due in the government's currency, records amount, currency, card label,
      time and optional receipt, and never offers a card number field; a zero fee is handled.
- [ ] The reference field enables after the final-submit tick, trims spaces, shows the saved value for
      checking, and reports a duplicate.
- [ ] "Mark as submitted" lists what is missing while incomplete, asks for confirmation when complete, and
      each refusal of 7.7 shows its message and marks its item (test by calling with each precondition
      removed).
- [ ] After success every application in the filing is Submitted, the panel is read-only, and the "filed"
      email is queued without passport data.
- [ ] The assist panel lists the official fields in portal order, grouped by portal page and, for family and
      group filings, by traveler; values equal `buildAssistSheet` output exactly.
- [ ] Copy puts the exact value on the clipboard, marks the row, announces it, and moves focus to the next
      row; "Leave blank" rows are skipped.
- [ ] Files to upload are the prepared versions only, download through a logged 60-second link, and have
      neutral file names.
- [ ] Loading the sheet writes an access-log entry.
- [ ] The pop-out route works at 480 px wide, requires the same session, and stays in sync with the main
      window after focus.
- [ ] The page makes no request to any government host (network panel), in any state.
- [ ] "Report form changed" stores a report, refuses passport data, shows it in every assist panel for that
      country and on Countries, and changes neither the country state nor the application.

### 14.7 Record decision
- [ ] The dialog opens only for a Submitted application and has no preselected outcome.
- [ ] Reference, date and file are required in both variants; the reason is required for a refusal.
- [ ] The stored file's SHA-256 equals the hash of the file chosen (compare with a local hash of the fixture)
      and the bytes the traveler later downloads are identical.
- [ ] A hash mismatch (simulated) records nothing.
- [ ] The confirmation view requires opening the stored file before its checkbox enables.
- [ ] Saving writes the decision and the status together; with the decision insert made to fail, the status
      stays Submitted.
- [ ] No other control in the app can set Approved or Rejected.
- [ ] Approved: the email holds a sign-in link and no attachment. Refused: the email holds no reason; the
      reason shows after sign-in.
- [ ] The notices read as in 11.7 (link, not file).
- [ ] After a family member's decision, the dialog offers the next traveler with the file field empty.

### 14.8 Countries and refunds
- [ ] Agents see the countries table without switches; admins see them.
- [ ] Switching to Live is impossible while `fieldsVerified` is false, in the page and by direct call, and
      the reason is shown.
- [ ] Both directions ask for confirmation and a fresh authenticator code when the last one is older than 15
      minutes; the switch is logged.
- [ ] `/countries/[code]` shows portal steps with by-hand flags and field mappings, and no traveler data.
- [ ] The refund URL returns the forbidden page to agents.
- [ ] The refund form shows two fee lines per traveler, never a merged total, and refuses more than what is
      left on the line.
- [ ] Recording a refund adds one `refunds` row and one activity entry and moves no money.

## 15. Open questions for Tal

None of these blocks the build; the default is what gets built.

| # | Question | Default built |
|---|---|---|
| 1 | Who may override a failed check, and who may reassign someone else's order? | Admin only for both. Agents can take unassigned orders and release their own. |
| 2 | Should passport numbers be hidden on the detail page until an agent presses "Show"? | Shown in full; every page view is logged. Hiding adds a click to every filing. |
| 3 | Vietnam-style orders: may one traveler be filed while another on the same order is not ready? | Allowed, with a warning on the panel. Family and group filings always wait for everyone. |
| 4 | Does the refusal email state the government's reason, as the design says? | No. The email says a decision is ready; the reason is shown after sign-in. |
| 5 | When a government issues no refusal document, what counts as the decision file? | A PDF of the portal's refusal page, saved by the agent. A file is always required. |
| 6 | How is a wrongly recorded decision corrected? | Not in the app. The admin asks the developer for a superseding record; the original stays. |
| 7 | Which mailbox address goes on government applications (plan decision 3)? | The submission panel shows a per-order mailbox address if the order has one; without one, mailbox steps are blocked with "Ask the admin". |
| 8 | Which labels name the company cards used for government fees? | Read from a setting; the build ships with one placeholder label, "Company card". |
| 9 | Refund reason list and whether a refund record needs a second person. | Six reasons as in 9.2; one admin, with a fresh authenticator code. |
| 10 | Should agents be able to download traveler documents other than the prepared portal files? | No. View only, logged. |
| 11 | May an agent undo a ticked step before submission? | Yes, own latest tick only, recorded as a new entry. |
| 12 | Session length for staff. | 8 hours, 30 minutes idle, no "remember this device". |
| 13 | Should a form-change report email the admin? | No email in release 1; it shows on Countries and in every assist panel for that country. |
| 14 | Dark theme for the back office at launch. | Available as a choice on the account page; light is the default. |
