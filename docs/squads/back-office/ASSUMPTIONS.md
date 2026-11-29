# Back office: assumptions, API mapping and gaps

What the build chose where DESIGN.md, CONTRACTS.md and the real packages differ. The rule from DESIGN.md
section 12: where the spec conflicts with a real package API, the API wins and the difference is noted here.
All service calls go through `apps/backoffice/lib/services.ts`.

## 1. DESIGN.md section 12: proposed call → real `@evisa/db` call

| Design proposal | Built against | Notes |
|---|---|---|
| `queueQuery` | `queryQueue` | The app takes up to `QUEUE_ROW_CAP` rows and pages by order itself (an order never splits across pages). Past the cap, later pages may be incomplete; the page says so. |
| `assignOrder` | `assignOrder` | As proposed. |
| `listStaff` | `listStaff` | As proposed. |
| `getOrderOverview` | `getOrderOverview` | Writes no access row; used by the redirect, the request-info preview and the refund page. |
| `getApplicationDetail` | `getApplicationDetail` (`purpose: 'detail_view'`) | Writes `access_log` on every detail page view. |
| `runChecks` | `runChecks` | `trigger` now comes from the actor (README "Changes after review" 11). |
| `overrideCheck` | `overrideCheck` | Admin only in the UI and the service. |
| `listDocuments` | `getApplicationDetail().documents` | No separate call; the detail read carries the documents. |
| `issueDocumentLink` | `issueDocumentLink` (`document_open` / `portal_upload`) | 60-second link held in component state only. |
| `listActivity` | `listActivity` | Paged by `before` (date) instead of an opaque cursor. |
| `previewInfoRequest` | `previewInfoRequest` | Same payload builder as the send; writes nothing. |
| `requestInfo` | `requestInfo` | Items are `{ type: 'field' \| 'document', key }`. |
| `getFiling` | `getFiling` (`purpose: 'assist_view'`) | Writes one `assist_view` row per traveler. |
| `tickFilingStep` | `tickFilingStep` (`undo`) | Undo: own latest tick only, before submission. |
| `recordGovFeePayment` | `recordGovFeePayment` | Ticks the payment step in the same transaction. |
| `setGovernmentReference` | `setGovernmentReference` | Duplicate refusal carries the other order number. |
| `transition(... mark ready / submitted)` | `markReady`, `markSubmitted` | Separate calls; refusal codes in lower case (`step_not_ticked`, `reference_missing`, `checks_stale`, …). |
| `registerDocument(... bytes, fileName)` | `registerDocument(... source 'government', kind 'decision', mime, content)` | No file name is stored. The service sniffs the type (README 7). |
| `recordDecision(... reason?)` | `recordDecision(... govReference, decisionDate, documentId)` | **No reason field.** The refused variant of the dialog shows "no reason is stored" instead of a reason box. |
| `reportFormChanged`, `listOpenFormReports`, `resolveFormReport` | `reportFormChanged`, `listFormReports`, `resolveFormReport` | Kinds mapped in `lib/mapping.ts` (`REPORT_KINDS`). |
| `getCountryStates`, `setCountryState` | same | No open-order count before the switch: the confirmation counts open orders from the queue query (cap applies). |
| `getOrderMoney`, `recordRefund` | same | `gatewayRef` → `providerRef`; reasons mapped in `REFUND_REASONS` (`other` → `goodwill`). |
| Country resolver | `devCountries(versionedCountries)` outside production, `versionedCountries` in production | Paid orders use their own config version. `BO_COUNTRIES_AS_IS=1` serves the configs unverified (tests). |
| Staff invite (no call proposed) | `createStaff` with a system actor, from the CLI only | Staff admin events (`staff.invited`, `staff.mfa_reset`) are written as `activity_log` rows through the exported schema because no service call records them. |

## 2. DESIGN.md section 15: open questions for Tal, and what was built

| # | Question | Built |
|---|---|---|
| 1 | Who may override a failed check, and reassign? | Admin only for both. Agents take unassigned orders and release their own. |
| 2 | Hide passport numbers until "Show"? | Shown in full; every page view is logged. |
| 3 | One-per-person: file one traveler while another is not ready? | Allowed, with a warning on the panel. Family and group filings wait for everyone. |
| 4 | Refusal email states the reason? | No reason exists to state: `recordDecision` stores none. |
| 5 | No refusal document from the government? | A file is always required (the agent saves the portal's refusal page as a PDF). |
| 6 | Correcting a wrong decision? | Not in the app. |
| 7 | Mailbox on government forms (plan decision 3)? | **Changed:** one agency mailbox from `BO_AGENCY_MAILBOX`, passed to `buildAssistSheet`; the sheet's `mailbox` decides. No address, or one that is a traveler's own email, blocks the mailbox steps with "Ask the admin". There is no per-order mailbox in the data. |
| 8 | Card labels for government fees? | `GOV_FEE_CARD_LABELS` (`\|`-separated); default "Company card". |
| 9 | Refund reasons, second person? | Six reasons; one admin with an authenticator code from the last 15 minutes; Review then Record. |
| 10 | Agents download traveler documents? | No. View only (logged); only the prepared portal files download, under neutral names. |
| 11 | Undo a tick? | Yes, own latest tick only, before submission. |
| 12 | Session length? | 8 hours absolute, 30 minutes idle, no "remember this device". |
| 13 | Email the admin on a form-change report? | No; shown on Countries and in every assist panel for that country. |
| 14 | Dark theme? | A choice on the account page; light is the default. |

## 3. Other assumptions made in the build

- **Sign-in.** better-auth 1.x with the two-factor plugin, called through `auth.api.*`; its HTTP handler is not
  mounted. Tables in schema `bo_auth` (migration `0200_backoffice_auth.sql`), cookies `bo_*`. A session's
  `mfaVerifiedAt` is set only when it is created by a second-factor verification; the actor passes it to
  the service. The 8-hour absolute session limit keeps it under the service's 12-hour `mfaMaxAgeMs`.
  Admin actions also need a code from the last 15 minutes (the step-up form appears in place).
- **Staff link.** A sign-in account and a `staff` row are matched by email. Invites work for staff rows the
  seed created with other ids. Accounts are made by invite only; there is no sign-up route.
- **Password change** on the account page sends the same single-use reset link as "Forgot password".
- **Dialogs are URL states** (`?dialog=`). Inputs never go in the URL; neither do search terms that could be
  passport data (they are posted, and shown in the address bar only after the service says what matched).
- **Forms keep their input after a refusal.** React's automatic form reset is cancelled in `ActionForm`
  (successful actions navigate away anyway).
- **Pop-out** (`/filings/[id]/assist`) reads the filing once with `getFiling` (logged) to find its order. A
  locked filing therefore logs an `assist_view` in the pop-out, unlike the detail tab, which shows the lock
  from the order overview.
- **Submission tab count.** The tab shows Open / Locked / Filed rather than "3 of 7 steps", because counting
  steps needs `getFiling`, which logs passport access on every page of the detail view.
- **Decision date.** The form's lower bound is the filing date (or the payment date); the service enforces
  payment date to today.
- **Single-key shortcuts** (j, k, n, p) in the assist panel follow the account preference; arrow keys always work.
- **Status code of the 403 page.** `forbidden()` renders the 403 page, but once the shell's loading state
  has started streaming the HTTP status stays 200. The page content and every action refuse agents.

## 4. Gaps in other packages (requests)

- `@evisa/db`
  - `recordDecision` has no refusal reason.
  - There is no call to discard a pending decision document that the agent rejects in the confirm step (it
    stays stored, unlinked).
  - There is no lookup from a filing to its order that writes no access row (see the pop-out above).
  - There is no open-order count for the Live/Draft confirmation before the switch.
  - Staff admin events have no service call.
- Email: the back office sends no email itself. Info-request and decision emails are queued in the outbox
  by the service. There is no outbox worker in this app, and the invite link is printed by the CLI rather
  than emailed.
- Not built:
  - "Compare with the passport page" on the details tab.
  - The government fee receipt upload and a "paid at" field on the payment step (the service accepts
    `receiptDocumentId` and `paidAt`; the form sends neither).
  - A staff-management screen (CLI only in release 1).
- `@evisa/filler`: during this build the package index briefly failed to load (one of its own mock targets
  tripped the forbidden-automation guard on import). The back office imports `buildAssistSheet` from the
  index, so any such failure breaks the submission tab and the pop-out.
