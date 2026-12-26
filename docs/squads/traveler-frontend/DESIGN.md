# Traveler site: design for build (`apps/site`)

Owner: Traveler frontend squad (designer). Audience: the coder who builds `apps/site` next, and the reviewer
who signs it off. This document is the build specification. It contains no code.

Order of authority when two sources disagree: `docs/CONTRACTS.md`, then this document, then
`docs/design-source/`. The design files are the source for layout, classes, tokens and motion. Their sample
copy, their dollar prices and their card fields are replaced by what is written here.

Contents

1. Foundations (structure, navigation model, access, service calls, formats)
2. Route map
3. Design changes the plan requires, resolved
4. The config-driven form renderer
5. Documents and uploads
6. Copy: the messages table
7. Responsive behaviour, focus, keyboard, screen readers, motion
8. Acceptance checklists
9. Assumptions and requests to other squads
10. Open questions for Tal (each has a default; none blocks the build)

---

## 1. Foundations

### 1.1 The ground rules as they apply to this app

| Rule (CONTRACTS.md) | What the site does about it |
|---|---|
| 1. Private, never government | The footer notice is on every page. The country page has a fixed first question "Is this the official government site?" that comes from the messages module, not from config, so it cannot be left out. No flags, crests or portal colours. The official link is on every country page. The word "official" is only ever used for the government's site, never for ours. |
| 2. Two fee lines | Every price display is the `FeeSummary` component from `@evisa/ui`, fed by a server quote. It always renders a government fee row and a service fee row, also when the government fee is zero. There is no component or message that prints a single merged price except the Total row and the pay button, and both sit next to the two lines. |
| 3. By-hand steps | The site performs none of them. The traveler's declarations are collected on Review so that the agent ticks only statements the traveler made. |
| 5. Passport-grade data | Never in a URL, a query string, `localStorage`, `sessionStorage`, IndexedDB, a cookie, a log line, an analytics event, an error message sent to a client log, or an email. Field values live in React state while a page is open and on the server. Route parameters are the order UUID, the order number and opaque row ids only. |
| 6. No real portals | The site links to the official site as a plain outbound link. It never fetches it. |
| 7. Pending decisions | Brand, company details, retention days, refund rule, service fee come from `POLICY` (`@evisa/core`) and the country config. Copy in section 6 uses placeholders for them. Nothing is hard-coded. |

Fair selling (plan, "Payments, refunds and compliance"): no countdown timers, no "only N left", no "X people
are viewing", no pre-ticked boxes, no urgency colour on prices. Dates the traveler must act by are stated once,
as plain dates.

### 1.2 App structure

```
apps/site/
  app/
    layout.tsx                     root: <html lang="en" dir="ltr">, fonts, dv CSS, skip link, header, footer
    page.tsx                       home
    visa/[slug]/page.tsx           country page (offered and coming-soon)
    check/route.ts                 GET: requirements-check form target, 303 to /visa/[slug]?...
    pricing/page.tsx
    help/page.tsx
    legal/[doc]/page.tsx           terms | privacy | refunds | sub-processors | accessibility
    apply/new/page.tsx             step 1 before an order exists (email, dates, trip fields)
    apply/start/route.ts           POST: create the user and draft order, send the code, 303 to the code page
    apply/[orderId]/layout.tsx     apply shell: band image, stepper, save status
    apply/[orderId]/trip/page.tsx            + trip/continue/route.ts (POST)
    apply/[orderId]/travelers/page.tsx       + travelers/continue/route.ts, travelers/add/route.ts, travelers/remove/route.ts (POST)
    apply/[orderId]/documents/page.tsx       + documents/upload/route.ts, documents/continue/route.ts (POST)
    apply/[orderId]/review/page.tsx
    apply/[orderId]/pay/route.ts             POST: consents, quote, create charge, 303 to the gateway
    apply/[orderId]/pay/return/page.tsx      the gateway sends the browser back here
    apply/[orderId]/confirmation/page.tsx
    api/payments/webhook/route.ts            POST from the gateway (no UI)
    stub-gateway/checkout/route.ts           GET: the payments package's fake page; only when PAYMENT_GATEWAY=stub
    stub-gateway/complete/route.ts           POST: finish the fake charge, deliver the signed webhook, redirect
    sign-in/page.tsx                         + sign-in/code/page.tsx
    sign-out/route.ts                        POST
    trips/page.tsx                           My trips
    trips/[orderNo]/fix/[requestId]/page.tsx + fix/[requestId]/send/route.ts (POST)
    trips/[orderNo]/decisions/[decisionId]/download/route.ts   POST: 303 to a 60-second link
    robots.ts, sitemap.ts, not-found.tsx, error.tsx, global-error.tsx
  src/
    messages/en.ts                 every traveler-facing string (section 6); t(key, params)
    messages/index.ts              t(), plural(), formatMoney(), formatDate(); locale fixed to 'en' for now
    lib/actor.ts                   resolve the actor for a request (section 1.4)
    lib/requirements.ts            requirement result from core's checkApplyWindow and the product's nationalities
    lib/fx.ts                      the exchange-rate snapshot handed to quotes (section 9, request 5)
    lib/sections.ts                field key -> form section (section 4.1)
    components/                    site-only components: FormRenderer, FieldControl, DateParts, TravelerList,
                                   SaveStatus, ScanPrefill, RequirementNotice, CheckForm, Gallery, ErrorSummary,
                                   FocusHeading, Declarations, OrderTimeline
  public/dv-nav.js                 30-line script: sets .dv-js, data-nav, runs the scroll reveal (section 7.6)
```

Components that are general come from `@evisa/ui`. Its own notes are in
`docs/squads/traveler-frontend/UI-DESIGN.md`; read them and `packages/ui/src/index.ts` before writing any
component. At the time of writing it lists, among others: `PageShell`, `Main`, `Backdrop`, `Split` /
`SplitMain` / `SplitAside`, `Narrow`, `Stack`, `Cluster`, `RowBetween`, `Actions`, `Tiles`, `GridAuto`,
`Heading`, `Text`, `Card`, `Button`, `Icon`, `FieldsGrid`, `Fieldset`, `Checkbox`, `FieldMessage`,
`InlineStatus`, `SearchInput`, `Notice`, `FeeSummary`, `UploadTile`, `Stepper`, `Timeline`, `DefinitionList`,
`Avatar`, `PersonPick`, `Faq`, `SiteHeader`, `SiteFooter`, `ModalDialog`, `EmptyState`, `Data`. If the UI
package exports an equivalent of a site component in the list above, use theirs and delete the site one
(the header's phone menu is already covered: `SiteHeader` ships a no-JavaScript `details` menu). If a `dv-` class has no
React wrapper, use the class directly in JSX; do not restyle. Naming used in this document: a `Notice` called "action" is tone `warning`, "error" is tone `danger`; a `FieldMessage` is the `dv-msg` line under a control; traveler badges are `StatusBadge` with the labels in 6.14 passed in (its built-in labels are the internal status names). The few classes the site still needs
(section 7.1) are requested from the UI squad; until they land, put them in `apps/site/app/site.css` under
`@layer dv-site` with the names given there.

### 1.3 Navigation model

Two kinds of interaction, one rule each.

- **Moving between screens is a document navigation.** Inside `/apply`, `/sign-in` and `/trips`, links are
  plain anchors and forward moves are `<form method="post">` to a route handler that answers `303 See Other`.
  Reasons: every step works without JavaScript; the design's cross-document view transitions
  (`@view-transition { navigation: auto }` in `bundle.css`) run as authored with no animation code; the server
  re-validates on every step. Marketing pages (home, country, pricing, help, legal) may use `next/link`.
- **Changing data on a screen is a Server Action** called from a client component: saving one answer, sending
  the resume email, reading a passport scan result. A Server Action here never redirects.

Every POST route handler checks that `Origin` equals `SITE_URL` (reject with 403 otherwise), resolves the
actor, and never trusts hidden form values for money or status. Cookies are `HttpOnly`, `Secure`,
`SameSite=Lax`, path `/`.

Buttons that submit show a pending state: the label stays, a `dv-spinner` is added before it, `aria-busy="true"`
is set, and a second activation is ignored. This is the only "loading" state for navigations; there are no
skeleton screens, because every page is rendered on the server with its data.

### 1.4 Access: one rule, an email-code session

The service layer lets a traveler touch an order only when `order.userId === actor.id` (`requireOwner`), and
`createDraftOrder` needs a traveler actor and an email. The site therefore has one way in, and no anonymous
"device" access to an order:

- A **session** (better-auth, email one-time code). `src/lib/actor.ts` turns the session into
  `{ kind: 'traveler', id: <users.id> }`, where the user row comes from `ensureUser({ email })`.
- The session is created **during step one**: the traveler types the email on the Trip step, and on
  Continue we send a 6-digit code and ask for it before the Travelers step opens (3.1). Passport details are
  never typed before the address is proven to work.

Consequences the coder must keep:

- `/apply/new` (step one before an order exists) needs no session. Every `/apply/[orderId]/…`, `/trips…`
  route needs one whose user owns the order.
- Not signed in: 303 to `/sign-in?next=<requested path>`. Signed in as someone else, or the order does not
  exist: the "cannot open" state (`apply.noAccess.*`). The two cases look the same; never say whether an
  order exists.
- After `paidAt` is set, `/apply/[orderId]/trip|travelers|documents|review` redirect to
  `/apply/[orderId]/confirmation`. A paid order is edited only through the fix flow.
- `next` on sign-in is accepted only when it is a relative path starting with `/trips` or `/apply/`.
- Links in emails never authenticate. They open `/sign-in?next=...`. A forwarded email gives nobody access.
- Sessions last 30 days on a device; "Sign out" is in the apply aside and on My trips. That is the
  shared-computer control.
- Rate limits: code emails 5 per address per hour and 10 per IP per hour; `/apply/start` shares them.
  Changed after review (section 11): the IP is read only behind trusted proxies, a per-process ceiling
  bounds a spray, and 10 failed codes per address in 24 hours stop codes for that address.

### 1.5 Service-layer and package calls

All service calls are `(db, actor, input)` from server code only. The first table lists functions that
existed in `packages/db/src/services/` when this was finished; check `packages/db/src/index.ts` for the
final export list. The second lists what the site needs and was not there yet: these are **requests**. Wrap
every call in `src/lib/services.ts`; when a requested one is missing, render the generic error state for
that feature and write it up. Never put domain logic (fees, statuses, checks) in the app. Services refuse
with a typed code (`not_found`, `order_paid`, `version_conflict`, …); map codes to messages, never show the
code.

| Exists | Input | What the site uses |
|---|---|---|
| `ensureUser` | `{ email }` | `{ userId }` for the session and for creating an order |
| `createDraftOrder` | `{ countryCode, productCode, email, travelerCount, arrivalDate?, exitDate?, nationality? }` | `OrderView`. Refusals to handle: `country_not_live`, `country_not_offered`, `unknown_product`, `nationality_not_served`, `too_many_travelers` (max 10), `invalid_input` |
| `resumeOrder` | `{ orderId }` or `{ publicNo }` | `OrderView`: `email`, `countryCode`, `productCode`, `configVersion`, `arrivalDate`, `exitDate`, `paidAt`, `purged`, `tripAnswers`, `tripAnswersVersion`, `applications[]` (`applicationId`, `position`, `isLead`, `status`, `answersVersion`, `answers`, `infoRequest { id, message, items[{ type, key, replaced }] }`, `hasDecision`), `missingConsents`, `price`. An unpaid draft is re-pinned to the newest config version here |
| `listMyOrders` | `{}` | `OrderSummary[]` (ids, country, product, arrival, `paidAt`, per-application status and `hasDecision`). My trips calls `resumeOrder` per order for names and info requests |
| `updateTrip` | `{ orderId, arrivalDate?, exitDate?, productCode? }` | Order dates and product; drops any frozen price |
| `saveTripAnswers` | `{ orderId, answers, expectedVersion }` | `SaveResult { version, issues }` |
| `saveAnswer` / `saveAnswers` | `{ applicationId, key, value, expectedVersion }` / `{ applicationId, answers, expectedVersion }` | `SaveResult { version, issues: ValidationIssue[] }`. Values are stored even when they have issues. The version is **per application** (and one for the trip answers), not per field. Refusals: `version_conflict { currentVersion }`, `not_editable`, `unknown_field`, `order_purged`. Saving a key that an open info request lists marks that item replaced; on a paid order the checks re-run |
| `addTraveler` / `removeTraveler` | `{ orderId }` / `{ applicationId }` | New application id and position; refusals as above |
| `quoteOrder` | `{ orderId, fx }` | `Quote` with one line per traveler per fee kind; nothing stored |
| `freezePriceSnapshot` | `{ orderId, fx }` | `PriceSnapshotView` (lines with `original`, totals, `fx`, `frozenAt`): the price the charge is created from |
| `recordConsents` | `{ orderId, consents: [{ key, version, locale }] }` | `{ recorded, missing }`; the text hash is taken server-side from the pinned config |
| `runChecks` | `{ applicationId }` | Latest check results per field (pass, fail, unverified) |

| Requested | Input | Result the UI needs | Until it exists |
|---|---|---|---|
| Country state read | `{ code }` | `'live' \| 'draft'` | Treat every offered country as Draft |
| Step completeness | `{ orderId }` | per step and per traveler: complete or the missing keys and documents | The site derives it with `compileValidator` from `@evisa/core` over the `OrderView` answers and the document list; this is validation, not new logic |
| Document register | `{ applicationId, kind, file }` | `{ documentId, state: 'processing' \| 'accepted' \| 'rejected', checks: [{ rule, result }] }` and a list of an order's documents | Documents step shows `fees.unavailable`-style error `docs.unavailable` |
| Passport scan read | `{ applicationId, file }` | `{ outcome: 'read' \| 'unreadable', mrz?, documentId? }` (core already has `parseMrzTd3`; the image-to-text part is the missing piece) | `PASSPORT_SCAN` off |
| Collection notice shown | `{ orderId, contentHash }` | ok | Skip silently; note it in ASSUMPTIONS |
| Mark paid from a payment event | the verified `PaymentEvent` | idempotent on `providerRef` + event `id` | Webhook answers 503 so the gateway retries |
| Order detail for My trips | `{ orderId }` | filings (government reference, filed at), decisions (id, outcome, date, application ids), paid lines | Timeline shows status only; no reference, no download |
| Resolve info request | `{ infoRequestId }` | runs `travelerResolved`; refuses while an item is not replaced | "Send to our team" disabled with `fix.unavailable` |
| Decision link | `{ decisionId }` | `{ url }` valid 60 seconds; hash re-checked; owner only | No download button |
| Exchange rates | none | `FxRate[]` (`from`, `to: 'ILS'`, `rate`, `source`, `asOf`) | `lib/fx.ts` reads `FX_RATES_JSON` from the environment (fake rates in development). A real source is a launch blocker, not a build blocker |

From the packages:

- `@evisa/countries`: `listCountries()`, `getCountry(code)`, `getCountryBySlug(slug)`,
  `publicProjection(config)`, `tripDateKeys(config)` (the arrival and exit field keys differ per country:
  `trip.arrivalDate` / `trip.departureDate` for Sri Lanka and Morocco, `trip.validFrom` / `trip.validTo` for
  Vietnam). Only the public projection may be passed to a client component. Server components may read the
  full config (for `portal.filingUnit` and `portal.officialUrl`) but must not serialise it into props.
- `@evisa/core`: `checkApplyWindow(timing, arrival, today)` returning
  `{ state: 'too_early' | 'open' | 'too_late', earliestApplyDate, lastSafeApplyDate }`;
  `checkPassportValidity(timing, { passportExpiry, arrivalDate, exitDate })`; `compileValidator(fields)`,
  `validateField`, `isFieldActive` (the same validation in the browser and on the server);
  the pure `quoteOrder(config, { productCode, travelers, arrivalDate, fx })` for marketing pages; `POLICY`.
- `@evisa/payments`: `createGateway(env)`, `gateway.describe()` (`displayName`, `live`),
  `createCharge(ChargeRequest)` (`successUrl`, `cancelUrl`, `webhookUrl`, `payerEmail`, lines with
  `description` and `original { amountMinor, currency, fxRate, fxSource, fxDate }`), `verifyWebhook`.
- `@evisa/emails`: `renderEmail(kind, payload, POLICY.brand)`, `createMailer(env)`; kinds used by the site
  directly: `sign_in_code`, `resume_link`.
- `@evisa/legal`: `listLegalPages('public')`, `getLegalPage(slug, params)`, `COLLECTION_NOTICE(params)`,
  `notGovernmentLine(brand)`, `DRAFT_BANNER`.
- `@evisa/ui`: components (1.2) and `formatMoney(amountMinor, currency, { locale })`.

`src/lib/requirements.ts` combines two facts into the result the country page and the Trip step show:
`not_served` when the chosen passport is not in the product's `nationalities`; otherwise the window state
(`open` is shown as "needed", plus `too_early`, `too_late`). `today` is the calendar date in
`Asia/Jerusalem`. `not_needed` is returned only when a config says a nationality is exempt, which the schema
cannot express yet (section 9, request 3).

### 1.6 Formats

| Thing | Format | Example |
|---|---|---|
| Money charged | `formatMoney(amountMinor, 'ILS')` from `@evisa/ui` (integer minor units, never a float), tabular numerals | ₪284.00 |
| Government fee in its own currency | Rendered by `FeeSummary` from `original: { amountMinor, currency }`; elsewhere `formatMoney(amountMinor, currency)` | $154.00 |
| Calendar date | day, short month, year; never numeric-only | 12 May 2027 |
| Date range | `format.dateRange` message | 12 May to 24 May 2027 |
| Instant | date + 24-hour time in `Asia/Jerusalem`, followed by "Israel time" the first time it appears on a page | 3 May 2027, 14:02 Israel time |
| Order number | `dv-data` class, as stored | DV-20418 |
| Traveler name | `{givenNames} {surname}`; when both are empty, `travelers.unnamed` with the 1-based position | Traveler 2 |
| Country words | `content.name.en`, `content.adjective.en` from config | Morocco, Moroccan |

All formatting goes through `src/messages/index.ts` so a Hebrew locale changes one place. No string is built by
joining translated fragments; every sentence is one message with named placeholders.

---

## 2. Route map

Legend for the tables below. **Server**: rendered in a server component or route handler. **Client**: a
client component on that page. **Calls**: service-layer functions (section 1.5). **From**: design file.

### 2.1 Summary

| Route | Purpose | Rendering | From |
|---|---|---|---|
| `/` | Explain the service, check requirements, list destinations | Static, revalidate 1 hour | `Main.dc.html` |
| `/check` (GET) | Target of the check form; redirects | Handler | `Main.dc.html` form |
| `/visa/[slug]` | Country page, offered or coming soon; requirements notice | Static per slug, revalidate 5 minutes | `Country.dc.html` |
| `/pricing` | Both fees for every offered country | Static, revalidate 1 hour | New; `dv-fees` from `Country.dc.html` aside |
| `/help` | Help and contact | Static | New; prose layout of `Country.dc.html` main column |
| `/legal/[doc]` | Every public page of `@evisa/legal` | Static | New; same prose layout |
| `/apply/new` | Step 1 before an order exists | Dynamic, no session needed | `ApplyTrip.dc.html` |
| `/apply/start` (POST) | Create user and draft order, send the code | Handler | `ApplyTrip.dc.html` Continue |
| `/apply/[orderId]/trip` | Step 1: email, dates, trip fields | Dynamic | `ApplyTrip.dc.html` |
| `/apply/[orderId]/travelers` | Step 2: one traveler at a time | Dynamic | `ApplyTravelers.dc.html` |
| `/apply/[orderId]/documents` | Step 3: uploads per traveler | Dynamic | `ApplyDocuments.dc.html` |
| `/apply/[orderId]/review` | Step 4: review, declarations, go to payment | Dynamic | `ApplyReview.dc.html` |
| `/apply/[orderId]/pay` (POST) | Record consents, create the charge, redirect to the gateway | Handler | Replaces the card fields in `ApplyReview.dc.html` |
| `/apply/[orderId]/pay/return` | Landing after the gateway | Dynamic | New; centred `dv-screen` like `Confirmation.dc.html` |
| `/apply/[orderId]/confirmation` | Payment received, what happens next, receipt | Dynamic | `Confirmation.dc.html` |
| `/api/payments/webhook` (POST) | Gateway event to service layer | Handler | None |
| `/sign-in`, `/sign-in/code` | Email, then 6-digit code | Dynamic | New; `dv-field` and `dv-btn` in a 640 column |
| `/sign-out` (POST) | End the session | Handler | None |
| `/trips` | My trips: drafts, orders, actions, downloads | Dynamic, session required | `MyTrips.dc.html` |
| `/trips/[orderNo]/fix/[requestId]` | Fix what the agent asked for | Dynamic, session required | New; form parts from `ApplyTravelers.dc.html`, tiles from `ApplyDocuments.dc.html` |
| `/trips/[orderNo]/decisions/[decisionId]/download` (POST) | Issue the 60-second link | Handler, session required | `MyTrips.dc.html` download button |
| `/stub-gateway/checkout`, `/stub-gateway/complete` | The payments package's fake payment page and its completion | Handlers, only with the stub gateway | None (HTML comes from `@evisa/payments`) |

Shared chrome: `SiteHeader.dc.html` and `SiteFooter.dc.html` on every page. Header links: Destinations (`/#destinations`),
Pricing, Help, and the My trips button. Footer links: Pricing, Refund policy, Privacy and your data, Terms,
Sub-processors, Accessibility, Help and contact. The footer line with company details reads
`POLICY.brand.legalName`, `companyNumber`, `address`; while they are placeholders they print as they are.

Every dynamic page sets `robots: noindex`. `sitemap.ts` lists home, pricing, help, legal pages and every
country page whose state is Live or whose availability is `comingSoon`. A Draft offered country is `noindex`
and absent from the sitemap.

### 2.2 Home `/`

- **Purpose**: say what the service is and is not; let a traveler check a destination and date; show
  destinations with both fees.
- **Server**: everything except the gallery behaviour and the menu. Reads `listCountries()`,
  the country state per offered country, the pure core `quoteOrder(config, …)` for one traveler per Live
  country for the cards and for the "Two fees" example (the first Live country, 2 travelers).
- **Client**: `Gallery` only (search filter, scroll-snap dots; behaviour as the script in `Main.dc.html`:
  dots count pages from the track width, dot click scrolls by one card, `behavior: 'auto'` under reduced
  motion). `CheckForm` is a plain GET form and needs no client code. The header menu needs none either.
- **Check form** (`Main.dc.html` first section, form on the right at 1440): Destination (select: Live
  countries, then coming-soon ones marked " (coming soon)"), Passport (select: "Israel" and "Another
  country"; new field, see 3.9), Arrival date (date parts, section 4.4), Travelers (select 1 to 10). Submit
  goes to `/check`, which validates and answers 303 to
  `/visa/[slug]?arrive=YYYY-MM-DD&n=2&passport=ISR#check-result`. If the date is missing or malformed the
  redirect omits `arrive` and the country page shows no notice.
- **Destination cards** (`dv-gallery__card`): three variants.
  - Live: as designed, fees in shekels (3.3), footer text `home.card.cta`.
  - Offered but Draft: no fees, a neutral line `home.card.notOpen`, links to the country page.
  - Coming soon: no fees, line `home.card.comingSoon`, links to the country page.
- **States**: search with no match shows `home.search.none` (`role="status"`). No Live country at all (true
  before the first watched filing): the check form and gallery still render; cards show the Draft variant; the
  "Two fees" example is replaced by `home.fees.noLive`. Quote failure for a card: that card renders the Draft
  variant, and the error is logged server-side.
- **How it works** copy changes: step 3 no longer says we send the document (3.7).

### 2.3 Country page `/visa/[slug]`

- **Purpose**: one indexable page per country: what the visa is, what is needed, both fees, the official
  link, and the start button.
- **Server**: `getCountryBySlug(slug)`; unknown slug is `notFound()`. For offered countries also the country state
  and a one-traveler quote. `generateStaticParams` from `listCountries()`. `generateMetadata` uses
  `meta.country`, `meta.country.description` and `meta.country.soon`; canonical is the clean URL without query. JSON-LD: `FAQPage` from the fixed question plus
  `content.faqs`, and `BreadcrumbList`. JSON-LD is emitted as a `<script type="application/ld+json">` with the
  CSP nonce.
- **Client**: `RequirementNotice` only. It reads `arrive`, `n`, `passport` with `useSearchParams` inside a
  `Suspense` boundary and calls `lib/requirements.ts` (core's `checkApplyWindow`) with the public projection passed as props. This keeps the
  page static. It renders nothing when `arrive` is absent.
- **Variant A, offered and Live** (`Country.dc.html` as designed): breadcrumb; H1 `{country} {product}`;
  summary from `content.summary`; the private-service line `country.private` directly under the summary;
  facts list (Entries, Valid for, Stay, Typical decision) from `products[0]` and `timing`; "Who needs it";
  "What you need" built from `timing.passportValid*`, `documents` and a fixed last item; "Questions" with the
  fixed first question open, then `content.faqs`. Aside: `FeeSummary` for one traveler, the rate footnote
  (3.3), the start form, the apply-by line when a date is known, and below it the official-site notice.
  The start control is a `<form method="get" action="/apply/new">` with hidden `country`, `arrive`, `n` and
  one primary button. With more than one product, a Visa select (`product`) sits above the button. Nothing
  is created by pressing it, so crawlers and link previews cannot create orders.
- **Variant B, offered but Draft**: same page, `noindex`. The aside shows `FeeSummary` only if a quote is
  available, no start button, and the notice `country.draft.*`. `createDraftOrder` refuses a Draft country
  on its own (`country_not_live`). Staging runs the full flow by switching the country Live in its own
  database, not by a bypass in the site.
- **Variant C, coming soon** (`ComingSoonCountry`): breadcrumb; H1 `country.soon.title`; `content.summary`;
  a `Notice` (info) `country.soon.notice.*`; one secondary button linking to `officialUrl`
  (`rel="noopener noreferrer external"`, opens in the same tab); the fixed "Is this the official government
  site?" question; `content.faqs` if any; a link back to destinations. No fees, no prices, no form, no email
  capture, no "notify me". Indexable.
- **Requirements-check notice** (`id="check-result"`, first element inside the main column, above the H1's
  container; `role="status"`):

  | Result | Component | Start button |
  |---|---|---|
  | `needed`, inside the window | `Notice` success, `check.needed.*`, shows the apply-by date | Shown |
  | `too_early` | `Notice` info, `check.early.*`, shows the opening date | Shown; the order can be filled in and saved, payment opens on that date (2.9) |
  | `too_late` | `Notice` action (warning), `check.late.*`, official link | Hidden; replaced by a "Choose another date" link to `/#check` |
  | `not_needed` | `Notice` info, `check.notNeeded.*` | Hidden |
  | `not_served` (other passport) | `Notice` info, `check.notServed.*`, official link | Hidden |
  | Coming-soon country with a date | No notice; variant C already says it | n/a |

  The aside's apply-by line uses the same result. Without a date it reads `country.applyBy.generic`.
- **States**: quote unavailable: the aside shows `fees.unavailable` and no start button. Nothing on this page
  is saved, so there is no saved state.

### 2.4 Pricing `/pricing`

- **Purpose**: both fees for every Live country in one place, the rules for fee changes, the refund link.
- **Server**: `listCountries()`, state, one-traveler quote per Live country.
- **Layout**: H1, lead `pricing.lead`, then one `dv-card` per Live country containing the country name as H2,
  product line, a `FeeSummary` for one traveler, a link to the country page and the official link. Then a
  prose block `pricing.rules.*`. Coming-soon and Draft countries are listed by name under `pricing.soon.title`
  with no numbers.
- **States**: no Live country: `pricing.empty`. Quote failure for one country: that card shows
  `fees.unavailable`.

### 2.5 Help `/help` and legal `/legal/[doc]`

- **Help**: static prose. Sections: how to reach us (`POLICY.brand.supportEmail`, working days from
  `POLICY.workWeek`), "We are a private company" (`help.private.*`), common questions (`help.q.*`), and how to
  ask for a copy, correction or deletion of data (`help.data.*`). No contact form in release 1; the address is
  a `mailto:` link.
- **Legal**: `doc` must be a slug from `listLegalPages('public')` (today: `terms`, `privacy`, `refunds`,
  `pricing`, `sub-processors`, `accessibility`, `not-government`, `collection-notice`); anything else,
  including the internal slugs, is `notFound()`. `getLegalPage(slug, params)` is called with `POLICY.brand`,
  `retention`, `refunds`, `vat`, `chargeCurrency` and the list of Live countries with their official links.
  It returns Markdown: render it to React with a Markdown renderer that does not pass raw HTML through
  (add `react-markdown` to `apps/site`), headings starting at H2 under the page's H1 (`title`). While the
  page is a draft (`draft: true`, always today) show its `banner` in a `Notice` (warning) above the text.
  `/legal/pricing` is linked from `/pricing`, not from the footer.
- **Layout**: one column, `--container-form` wide, serif H1, sans body, the "prose" class (7.1).
- **States**: package export missing at build time: the page renders the H1 and `legal.missing`, so links
  never 404.

### 2.6 Step one before an order exists: `/apply/new` and `/apply/start`

`/apply/new?country=MA&product=…&arrive=YYYY-MM-DD&n=2` renders the Trip step (2.8) with no order behind it.
Unknown or Draft country, or a coming-soon one: redirect to the country page with `?start=unavailable`.
Nothing is saved while the traveler types here, and the save line says so (`save.notYet`). The page needs
no JavaScript; with it, fields validate on blur as in 4.5.

> **Changed after review (B1, section 11.1).** No `ensureUser`, no `createDraftOrder` and no answers in the
> database before the code is verified. The steps below are kept for history; what the site does now is in 11.1.

Continue posts the whole form to `/apply/start`. Steps: Origin check; rate limit; validate email, dates and
required trip fields with the country's validator (failure: re-render `/apply/new` with the values, the
error summary and field messages; values travel in the POST response, never in the URL); requirement is not
`too_late` or `not_served`; `ensureUser({ email })`; `createDraftOrder` as that user with country, product,
email, dates and traveler count; `saveTripAnswers` for the trip-level answers; then:

- if a session for the same email already exists: 303 to `/apply/[orderId]/travelers`;
- otherwise send the sign-in code (`sign_in_code` email), remember the email being verified in a short-lived
  HttpOnly cookie, and 303 to `/sign-in/code?next=/apply/[orderId]/travelers` (2.14, with the apply wording).

Failures of the service answer back on `/apply/new` with `country.start.unavailable` (country not live or
not offered) or `country.start.limit` (rate limit). An order whose code is never entered holds trip details
only and is deleted with the other unpaid drafts.

### 2.7 Apply shell (layout for the four steps)

From the top of `ApplyTrip.dc.html`: site header, the decorative band image (`alt=""`, `aria-hidden`),
then `main.dv-wrap` containing the stepper and the two-column area.

- **Stepper** (`Stepper` from `@evisa/ui`): Trip, Travelers, Documents, Review and pay. A step is `done` when
  the server's `completeness` says so; done steps are links; the current step has `aria-current="step"`;
  upcoming steps are text. The compact line `apply.stepper.compact` shows under 480 px of stepper width.
- **Aside** on Trip, Documents, Review: order summary card (H2 `{country} {product}`, line
  `apply.summary.line`, `FeeSummary` from `quoteOrder` with the rates from `lib/fx.ts`), then `SaveStatus`,
  then the "Email me a link" control, then the signed-in line with Sign out. On Travelers the aside is the
  traveler list instead (2.9); `SaveStatus` and the two controls follow it. On `/apply/new` the aside shows
  the summary from the pure core quote and `save.notYet`; no other controls.
- **Guard** (in the layout, every request): no session redirects to sign-in; `resumeOrder` refusing gives
  the no-access state; paid order redirects to confirmation; a step whose predecessors are incomplete redirects to the first incomplete step
  with `?notice=finish-first`, which renders `apply.finishFirst` as a `Notice` above the H1.
- **Config changed**: `resumeOrder` re-pins an unpaid draft to the newest config. The layout keeps the last
  seen `configVersion` in a plain cookie per order (a number, nothing personal); when the returned version is
  higher it shows a `Notice` (warning) `apply.repinned.*` above the H1 for that visit. Fields that are now
  required and empty, or whose saved value now fails validation, show up through the normal completeness and
  error paths; fields with no saved value that are new get `field.new` under them.

### 2.8 Step 1, Trip: `/apply/new` and `/apply/[orderId]/trip`

- **Purpose**: capture the email, the dates and the trip-level answers; check the apply window.
- **Two modes, one form.** New (`/apply/new`, 2.6): nothing saved until Continue. Existing
  (`/apply/[orderId]/trip`, session required): values come from `resumeOrder`, every field saves on blur.
- **Server**: config; in existing mode `resumeOrder` and `quoteOrder`; in new mode the pure core quote for
  `n` travelers.
- **Client**: `FormRenderer` in trip mode, `SaveStatus`.
- **Fields, in this order** (`FieldsGrid`: two columns at 1440, one at 390):
  1. **Email** (full width, first; section 3.1). It is the config's shared trip field `email`; the renderer
     moves it to the top. New mode: editable. Existing mode: read-only text with `trip.email.fixed`.
  2. Destination: read-only text `{country}` with a link `trip.changeDestination` to `/#destinations`. Not a
     select: an order belongs to one country.
  3. Visa: a select when the config has more than one product; otherwise read-only text. Saved with
     `updateTrip`.
  4. Arrival date and departure date: the two config fields named by `tripDateKeys(config)`, with the config's
     labels. The apply-window message sits under the arrival date (`FieldMessage` ok or error). Saved with
     `updateTrip` (order columns) and `saveTripAnswers` in one Server Action.
  5. Every other config field with `level: 'trip'`, shared scope first, then country scope under the
     sub-heading `form.onlyFor`.
- **Continue**: new mode, 2.6. Existing mode (`POST trip/continue`): the server validates dates (exit on or
  after arrival; stay not longer than `stayDays`; arrival not `too_late`) and required trip fields. Failure:
  303 back with `?errors=1`; the page renders the error summary and messages from validating the saved
  values. Success: 303 to travelers.
- **States**
  - New and empty: fields blank except what the country page passed (`arrive`, `n`); `save.notYet`.
  - Signed in already when opening `/apply/new`: the email is prefilled with the session's address and
    read-only (`trip.email.signedIn`); Continue goes straight to Travelers.
  - Existing: saving, saved, failed, conflict: sections 4.6 to 4.8.
  - Window: inside (`trip.window.ok`), too early (`trip.window.early`, Continue allowed), too late
    (`trip.window.late`, Continue refused), stay too long (`trip.stay.tooLong`).
  - The number of travelers is not asked here. The summary line shows it.

### 2.9 Step 2, Travelers `/apply/[orderId]/travelers`

- **Purpose**: collect each traveler's answers, one traveler on screen at a time.
- **URL**: `?t=<applicationId>` selects the traveler. Without it, the first incomplete traveler, or the first.
- **Server**: `resumeOrder`; the collection notice from `@evisa/legal`; the notice-shown record the first
  time this step is rendered for the order (requested call).
- **Client**: `ScanPrefill`, `FormRenderer` in traveler mode, `TravelerList` (only for the remove dialog),
  `SaveStatus`.
- **Order of content** (DOM order, which is also the visual order; placement in 7.2):
  1. Traveler list (aside, first in the DOM: left column at 1440, above the heading at 390, as the design's
     `order: -1` intends but without the `order` property): each row is a link to `?t=`, shows the name, `travelers.child` when the date of
     birth makes them under 18 on the arrival date, and `travelers.fieldsLeft` or `travelers.complete`. The
     current row has `aria-current="true"`. Under the list: "Add a traveler" (`POST travelers/add`, 303 to the
     new traveler) and, per row except when only one traveler remains, a "Remove" button that opens the
     confirm dialog (`POST travelers/remove`).
  2. H1 `travelers.title`, lead `travelers.lead`.
  3. Data collection notice (3.6).
  4. Passport scan notice (4.9), for the selected traveler.
  5. The form: one `fieldset` whose legend is `travelers.legend`, with sections as in 4.1.
  6. Actions: Back (link to trip), Continue.
- **Continue** (`POST travelers/continue?t=`): server validates the selected traveler. Invalid: back with the
  error summary. Valid and another traveler is incomplete: 303 to that traveler, and the button on the page
  was labelled `travelers.next` to say so. All complete: 303 to documents.
- **States**: empty traveler; partly filled; complete; scan states (4.9); conflict (4.7); maximum travelers
  reached (the Add button is replaced by `travelers.max`); remove confirmation; removal refused by the server
  (`travelers.remove.refused`).

### 2.10 Step 3, Documents `/apply/[orderId]/documents`

- **Purpose**: collect the files the country config lists, per traveler.
- **Server**: `resumeOrder`, the order's documents (requested call), config `documents`.
- **Client**: one `UploadTile` per traveler per document spec; upload goes to `POST documents/upload`
  (multipart, fields `applicationId`, `kind`, `file`), which calls the document-register service. Without JavaScript the
  same form posts and the handler answers 303 back to the page.
- **Layout** (`ApplyDocuments.dc.html`): H1 `docs.title`; lead chosen by what the config asks
  (`docs.lead.gov`, `docs.lead.checkOnly`, `docs.lead.mixed`); the storage notice `docs.storage` with the lock
  icon; one section per traveler (H2 name) with a two-column grid of tiles at 1440, one column at 390;
  actions Back and Continue.
- **Continue**: refused while a required document is missing or rejected; the error summary links to each
  tile.
- **States**: per tile, section 5. Page-level: nothing required and nothing optional (cannot happen while the
  passport page is collected for every country, but if `documents` is empty the step renders `docs.none` and
  Continue).

### 2.11 Step 4, Review `/apply/[orderId]/review`

- **Purpose**: let the traveler read everything back, make the declarations, see the total, and leave for the
  payment page. No card fields (3.4).
- **Server**: `resumeOrder` (answers and `missingConsents`), `quoteOrder`, config `declarations`. Entirely server-rendered; the only
  client code is the pending state on the button and client-side required-checkbox validation.
- **Order of content**: H1, lead; Trip section with Edit link; one section per traveler with Edit link
  (`?t=`), showing every answered field in the form's section order as a `DefinitionList` (label, value;
  sensitive values in `Data`; documents as a comma list of labels); the email row `review.email` (read-only); Declarations
  (3.5); the order summary; the redirect notice; actions Back and the pay button. The order summary is in
  the aside at 1440 as designed; at 390 the aside would wrap below the pay button, so on this step the same
  `FeeSummary` is also rendered in the main column under the H2 `review.fees.title`, directly above Payment,
  and each copy is hidden at the other width (`dv-only-wide`, `dv-only-narrow`, section 7.1). The total is
  therefore always above the pay button. The declarations,
  the hidden `shownTotalMinor`, and the pay button are one `<form method="post" action="pay">`.
- **States**
  - Ready: as above.
  - Too early to pay: the pay button is replaced by `Notice` info `review.early.*`; declarations are hidden.
  - Became too late since the order started: `Notice` action `review.late.*`; no pay button.
  - Returned from the gateway without paying: `Notice` info `review.pay.back` at the top, focus on it. The
    site is not told why (declined or cancelled), so one message covers both.
  - Declarations missing on submit: error summary plus `review.decl.required` under each unticked box.
  - Total changed (rate moved between page load and submit): back on review with `review.total.changed` and
    the new summary.
  - Gateway unavailable: `review.pay.unavailable`.
  - Country switched to Draft after the order started: `review.paused`; no pay button.

### 2.12 Pay `/apply/[orderId]/pay` (POST) and return

Handler steps, in order; any failure answers 303 to review with the matching state from 2.11:

1. Origin and session; `resumeOrder`; order unpaid; every step complete; window state is `open`.
2. Every declaration key of the pinned config is present in the form. `recordConsents` with key, version and
   locale; `missing` must come back empty.
3. `freezePriceSnapshot` with the current rates. If its `totalMinor` differs from the form's
   `shownTotalMinor`, stop and return to review with `review.total.changed` (nothing is charged).
4. `gateway.createCharge`: `orderPublicNo`, `currency: 'ILS'`, `payerEmail` = order email, one
   `government_fee` and one `service_fee` line per traveler from the snapshot (`travelerRef` = application
   id; `description` from `pay.line.gov` / `pay.line.service`; `original` with the rate, its source and date
   on government lines), `successUrl` and `cancelUrl` = `/apply/[orderId]/pay/return` (the cancel one with
   `?back=1`), `webhookUrl` = `/api/payments/webhook`, `locale: 'en'`.
5. 303 to `redirectUrl`.

`/apply/[orderId]/pay/return` (page). The webhook, not this page, marks the order paid. The page reads the
order and:

| Situation | What it does |
|---|---|
| `paidAt` set | Redirect to confirmation. |
| Not paid and `?back=1` (the gateway's cancel URL; an untrusted hint used only to pick copy) | Redirect to review with `?payment=back`. |
| Not paid, no hint, fewer than 10 checks so far | "Confirming your payment" (`payreturn.pending.*`) with a spinner, a `<meta http-equiv="refresh" content="4">` to the same URL with `?n=` increased, and a "Check now" link. |
| Still not paid after 10 checks | `payreturn.slow.*`: no auto refresh, a "Check again" button, the order number, the support address. It says plainly: do not pay again. |

`/api/payments/webhook`: `await request.text()` for the raw body, `gateway.verifyWebhook`. On
`payment.succeeded` call the mark-paid service with a system actor (idempotent on `providerRef` + event
`id`); on `payment.failed` do nothing to the order; answer 200. `WebhookVerificationError` with code
`replayed` answers 200, every other code 400, and nothing is written. The payment-received email is sent
from the outbox (`order.paid`), not by this handler.

Stub gateway (development and staging only; both routes answer 404 unless `PAYMENT_GATEWAY=stub`):
`/stub-gateway/checkout?ref=` returns `gateway.renderCheckoutPage(ref, { actionUrl: '/stub-gateway/complete',
nonce })` as a full HTML document. It is the payments package's page, titled "Test payment page, no real card
is charged", with both fee sections and three buttons and no card fields. `/stub-gateway/complete` (POST
`ref`, `outcome`) calls `completeStubCharge`, POSTs the returned `rawBody` with its `headers` to the
returned `url` (our own webhook), then redirects the browser to `redirectTo`. One gateway instance per
process; set `PAYMENT_STUB_STORE_DIR`.

### 2.13 Confirmation `/apply/[orderId]/confirmation`

- **Purpose**: confirm payment, set expectations, show the two-line receipt, explain how to come back.
- **Server**: `resumeOrder` (must be paid, otherwise redirect to review); the receipt is `OrderView.price`,
  the frozen snapshot that was charged, never a fresh quote.
- **Layout** (`Confirmation.dc.html`, one centred column): success mark; H1; order number and receipt email;
  "What happens next" timeline (Paid: done with time; We check: current; Filed: upcoming; Decision:
  upcoming); Receipt (`FeeSummary` from the paid lines, with the rate line); the "How to track this order"
  notice (replaces "Save your details for next time"); one primary button "Track this order" to `/trips`. The "Create an account" button is removed:
  saved travelers are release 2, and an email code is the account.
- **States**: only "paid". No passport-grade data appears on this page.

### 2.14 Sign in `/sign-in`, `/sign-in/code`

- **Purpose**: email-code sign-in for anyone with an order or a draft. No passwords, no Google button.
- **Step 1** `/sign-in`: H1, lead, Email field (`type="email"`, `autocomplete="email"`,
  `inputmode="email"`), button "Send me a code". POST to the auth library; always answers 303 to
  `/sign-in/code` whether or not the email has orders. The email being verified is kept server-side in a
  short-lived HttpOnly cookie, not in the URL.
- **Step 2** `/sign-in/code`: H1, line naming the email (`signin.code.lead`, or `signin.code.lead.apply`
  when `next` starts with `/apply/`, which explains why we ask before the traveler details) with a "Use another email" link, Code field (one
  input, `inputmode="numeric"`, `autocomplete="one-time-code"`, `maxlength="6"`, `dv-input--latin`), button
  "Sign in", and a "Send a new code" button. Success: 303 to the validated `next` or `/trips`.
- **States**: wrong code (`signin.code.wrong`), expired code (`signin.code.expired`), too many attempts
  (`signin.code.locked`), new code sent (`signin.code.resent`, `role="status"`), asked again too soon
  (`signin.code.tooSoon`), mail transport failure (`signin.sendFailed`). No visible timer anywhere.
- Already signed in: `/sign-in` redirects to `next` or `/trips`.

### 2.15 My trips `/trips`

- **Purpose**: every order for the signed-in email: continue a draft, see status, fix what is needed,
  download decisions.
- **Server**: session required (otherwise 303 to `/sign-in?next=/trips`); `listMyOrders`, then `resumeOrder` and the
  order-detail call per order. No client code.
- **Layout** (`MyTrips.dc.html`): H1; signed-in line `trips.signedInAs` with a Sign out button; action
  notices, one per open info request, newest first (`dv-notice--action`, `role="status"`); then one `article`
  per order, in this order: orders with an action, other open orders by arrival date, drafts, finished orders.
- **Order card**: H2 `{country} {product}`; line with arrival (or `trips.arrived` once in the past) and order
  number; traveler list with a badge per traveler (labels in 6.12); one timeline per filing; per decision a
  download form button; for a refusal the notice `trips.refused.*`.
- **Draft card**: H2; `trips.draft.line`; primary link "Continue application" to the first incomplete step;
  the deletion date line `trips.draft.expires`.
- **States**: empty (`trips.empty.*` with a link to destinations); draft only; paid and being checked; action
  needed; ready; filed (reference shown in `dv-data`); approved; refused; mixed (travelers in different
  states); purged (`trips.purged`: no downloads, no traveler names beyond what the service returns); download
  error returned via `?download=expired|unavailable` (notice at the top of that card).

### 2.16 Fix flow `/trips/[orderNo]/fix/[requestId]`

- **Purpose**: the traveler replaces exactly what the agent asked for, then sends it back. Reached from the
  action-needed email (via sign-in) and from My trips.
- **Server**: session required; `resumeOrder({ publicNo })`; the request is the `infoRequest` of one
  application (`requestId` = its `id`; items are `{ type: 'field' | 'document', key, replaced }`); config for
  the listed fields and documents.
- **Client**: `FormRenderer` in subset mode (only the requested keys, grouped by traveler, same save-on-blur),
  `UploadTile` for requested documents.
- **Layout**: breadcrumb back to My trips; H1 `fix.title`; order line; the agent's message, when there is one, in a
  bordered block headed `fix.message.title` (rendered as plain text, line breaks kept, no HTML); then per traveler an
  H2 and the requested items; a line `fix.disagree`; the button "Send to our team"
  (`POST fix/[requestId]/send`, calls the resolve service). Saving a requested field or uploading a requested
  document marks its item `replaced` on the server; the page shows `fix.item.done` from that flag.
- **States**: nothing done yet (button present; pressing it lists what is still open in the error summary);
  some done (each done item shows `fix.item.done`); all done; sent (303 to `/trips?sent=1`, success notice
  `trips.sent`); already resolved (`fix.resolved` with a link back); the server's checks fail again on send
  (stay on the page, the item shows the check's message); request belongs to another email (no-access state).

### 2.17 Decision download (POST)

Session required. The decision-link service; on success 303 to the signed URL, so the browser downloads the
government's file byte for byte with its original file name. Refusals: 303 to
`/trips?download=unavailable#DV-…`. The button is a form, not a link, so link previews and prefetch never
issue a file link. Nothing about the file is cached by the site.

### 2.18 Not found and errors

- `not-found.tsx`: `notfound.*`, links to home and My trips.
- `error.tsx` (per segment) and `global-error.tsx`: `error.*`, a "Try again" button (`reset()`), the support
  address. The message never includes an error string from the server. Inside `/apply` it adds
  `error.apply.saved`.

---

## 3. Design changes the plan requires, resolved

Each item names the design file it changes, what is built instead, and the message keys that carry the copy.

### 3.1 Email capture at step one

- **Where**: the first field of the Trip step, full width, above the two-column grid (`ApplyTrip.dc.html`
  form). It is the config's shared trip-level field `email`, moved to the top by the renderer. Label
  `trip.email.label`, hint `trip.email.hint`. `type="email"`, `autocomplete="email"`, `inputmode="email"`,
  `spellcheck="false"`, `autocapitalize="none"`, `dir="ltr"`.
- **Required**, and **confirmed with a 6-digit code before the Travelers step.** Continue on step one creates
  the order under that email, sends the code and shows the code page (`signin.code.title`,
  `signin.code.lead.apply`). Entering the code signs the traveler in and opens Travelers.
- **Why confirm here.** The service layer ties an order to the user who owns the email. An unconfirmed,
  mistyped address would put a family's passport details in a stranger's account, and would also mean the
  receipt and the decision email never arrive. One code, asked before the first passport field, removes
  both. It also makes "come back on any device" true from this point: there is no second, device-only way
  into an order.
- **Typing help**: on blur, if the domain is a near miss of a common one (`gmial.com`, `gmail.co`,
  `hotmial.com`, `yaho.com`, `walla.co`), show the neutral message `trip.email.suggest` with a button that
  applies the suggestion. Never auto-correct.
- **Not editable after the order exists.** The Trip step then shows the address as text with
  `trip.email.fixed`. A wrong address is fixed on the code page ("Use another email" returns to `/apply/new`
  with the values; the first draft is left to expire).
- **No marketing opt-in** in release 1, so there is no checkbox; the hint says "No marketing".
- **Effect on other screens**: the "Email for the receipt" field in `ApplyReview.dc.html` is removed; Review
  shows the email as a read-only row. The aside's saved line names the address to sign in with.
- **Resume**: the aside button `save.resume.button` sends the `resume_link` email with
  `resumeUrl = {SITE_URL}/sign-in?next=/apply/[orderId]/trip`; the apply guard then sends the traveler to the
  first incomplete step.

### 3.2 Missing fields in the Travelers form

The four fields the Morocco form needs are now shared fields in `@evisa/countries` (`SHARED_FIELDS`), so
every offered country's Travelers form has them. The renderer shows whatever the config lists; placement is
by section (4.1) and config order. Where they land:

| Field key | Section and position | Type and control | Label and hint |
|---|---|---|---|
| `sex` | Passport details, after Date of birth | `select`, options from config | From config; fallback hint `field.sex.hint` |
| `passport.issueDate` | Passport details, after Passport number | `date` | From config; fallback hint `field.passport.issueDate.hint` |
| `passport.issuingAuthority` | Passport details, last (after Passport expiry date) | `latinText` | From config; fallback hint `field.passport.issuingAuthority.hint` |
| `mobile` | Contact and home address, first | `phone` | From config; fallback hint `field.mobile.hint` |

The resulting Passport details order is the shared-field order: Given names, Surname, Date of birth, Sex,
Nationality, Passport type, Passport number, Passport issue date, Passport expiry date, Issuing authority.
Contact and home address: Mobile number, the `home.*` lines, then "Address in English letters"
(`homeAddress`, full width). Place of birth and Occupation are country-scope fields
(`placeOfBirth()`, `occupation()` helpers), so they appear under "Only for {country}" for the countries
that ask for them, which is a change from the designed form where they sit among the passport fields.

The passport's machine-readable lines do not carry issue date, issuing authority or place of birth, so
those are always typed (4.9 says so on screen).

### 3.3 Shekel pricing with the original currency as a sub-line

Applies to every `dv-fees` block: home cards, home "Two fees" example, country aside, pricing, apply aside,
review, confirmation receipt, My trips is not affected (it shows no prices).

- The amount column is always shekels (`formatMoney`, ILS). The dollar amounts in the design are gone.
- `FeeSummary` (`@evisa/ui`) takes `governmentFee` and `serviceFee` as two required, differently typed
  props plus `total`, and throws if the total is not their sum. Each fee has a `note` (the sub-line under the
  label) and the government fee has `original: { amountMinor, currency }`, which the component prints as a
  muted sub-line under the shekel amount. The site sums the quote's per-traveler lines into the two rows.
- **Government fee row**: label "Government fee"; `original` = the sum of the travelers' fees in the
  government's own currency; `note`:
  - one traveler: `fees.gov.note` ("Paid to the Moroccan government");
  - several: `fees.gov.note.count` ("Paid to the Moroccan government · 2 travelers");
  - zero fee: `fees.gov.note.zero`; the amount shows ₪0.00 and `original` is omitted. The row is never
    omitted.
- **Service fee row**: label "Our service fee"; note `fees.service.note`, or `fees.service.note.count`
  ("Checking and filing · 2 travelers").
- Row labels and the "Total" word are passed from the messages module (`fees.gov.label`,
  `fees.service.label`, `fees.total`) through the component's label props.
- **Total row**: `fees.total`.
- **Rate footnote**, directly under the block, `dv-fees__sub` styling, only when the government fee's
  currency is not ILS and the fee is not zero:
  - before payment: `fees.rate.before` (names the rate date; says the shekel amount is fixed when you pay);
  - on the receipt: `fees.rate.paid` (names the rate used).
- **VAT line** under the footnote: `fees.vat` (pending the accountant; the key exists so the wording changes
  in one place).
- **Service fee placeholder**: while `fees.service.placeholder` is true the site shows the number as it is;
  on non-production builds a small `fees.placeholder` line follows the block so nobody mistakes it for a set
  price. Production with a placeholder fee and a Live country is a release blocker the reviewer checks.
- The pay button carries the shekel total only.

### 3.4 Review and pay without card fields

Removed from `ApplyReview.dc.html`: the "Card payment" heading, Card number, Expiry date, Security code and
"Email for the receipt". Added in their place, in this order, inside the pay form:

1. H2 `review.pay.title`: "Payment".
2. `Notice` (info, not dismissable) with title `review.pay.notice.title` and body `review.pay.notice.body`.
   `{provider}` is `gateway.describe().displayName`; when the gateway is not live it is
   `review.pay.provider.generic`.
3. When `gateway.describe().live` is false: `Notice` `review.pay.testMode`.
4. Actions row: Back (secondary) and the pay button (primary).

Exact copy:

| Element | Text |
|---|---|
| Pay button | **Continue to payment · ₪1,052.00** (`review.pay.button`, the amount is the quoted total) |
| Pay button while submitting | **Taking you to the payment page…** (`review.pay.button.pending`) |
| Redirect notice, title | **You pay on our payment provider's page** |
| Redirect notice, body | **When you continue, we send you to {provider}, the company that processes card payments for us. You enter your card details there, not here. We never see or store your card number. After you pay, you come back to this site and we email your receipt.** |
| Under the button | **You are charged ₪1,052.00 once. It covers the government fee and our service fee shown above.** (`review.pay.below`) |

The words "secure", "safe" and "guaranteed" are not used: we do not make claims about a third party's page.
No card-brand logos unless the gateway requires them.

### 3.5 Declarations per country

- **Source**: `declarations` of the order's pinned config. The site adds none of its own. Nothing is
  pre-ticked (the design shows two ticked boxes; that is sample state, not a default).
- **Grouping** inside the pay form, H2 `review.decl.title`:
  - `source: 'service'` first, under H3 `review.decl.service.title`;
  - `source: 'government'` second, under H3 `review.decl.gov.title` with the intro `review.decl.gov.intro`,
    which explains that our agent ticks the same statements on the government form on the traveler's behalf.
    The group is omitted when the country has no government statements.
- **Control**: one `dv-check` checkbox per declaration, `required`, `name="decl.<key>"`, the label is
  `text.en` exactly as written in config. Declaration text is plain text; the site does not parse links in
  it. Under the last box: `review.decl.links` with links to Terms, Privacy and your data, and the Refund
  policy.
- **No "select all"**: each statement is confirmed on its own.
- **Recording**: on submit the handler calls `recordConsents` with the accepted keys and versions; the
  server stores key, version, text hash and time. If it returns anything in `missing` (the config's
  declarations changed between render and submit), the handler returns to review, which now shows the
  current text, with `review.decl.changed`. Declarations already recorded for the current versions
  (`OrderView.missingConsents` does not list them) are still shown and must be ticked again on each attempt:
  the page never renders a pre-ticked box.
- The five service statements exist in config for every country (`detailsTrue`, `authorisedByTravelers`,
  `submitToGovernment`, `privateService`, `dataHandling`); the government group is the country's own.
- **Validation**: client-side `required` plus the server check. Error under each unticked box
  `review.decl.required`; the summary lists them.

### 3.6 Data collection notice on the Travelers step

- **Where**: directly under the H1 and lead of the Travelers step, above the traveler list, the scan notice
  and the form, for every traveler view. It is the first thing after the heading because the scan upload is
  also collection. `ApplyTravelers.dc.html` has no equivalent; it uses the `dv-notice` block.
- **Form**: `Notice` (info), not dismissable, not collapsed. Content from
  `COLLECTION_NOTICE(params)` in `@evisa/legal`: its `title`, then its `items` as a short list in this order:
  `purpose`, `recipients`, `required`, `saving`, `accessAndCorrection`, `controller`; then a link to
  `privacyPolicyUrl` (`travelers.notice.link`). While the notice is a draft, its `banner` is shown as a small
  muted line under the list on non-production builds only. The `travelers.notice.*` messages in 6.9 are the
  fallback wording if the package call fails.
- **Record**: the notice's `contentHash` is stored once per order when the step is first rendered
  (requested call, 1.5).
- **Not consent**: there is no checkbox here. Consent to the declarations is taken on Review.
- **Trip step**: the email hint links to the same privacy page; the full notice is not repeated there.
- **Documents step**: keeps the designed storage notice with the retention placeholder filled from `POLICY`.

### 3.7 Decision email wording as a sign-in link

The email is `decision_ready` in `@evisa/emails`. Its payload is `{ orderPublicNo, destinationName,
signInUrl }` and refuses keys such as `outcome` or `fileUrl`, so the rule is enforced in code: it says a
decision is ready, never the outcome, and attaches nothing. Whoever sends it (the outbox consumer) must
build `signInUrl` as below. The wording in the table is what the site's copy is written to match; if the
package's template differs in detail, the package wins and the table is a request.

| Part | Text |
|---|---|
| Subject | A decision is ready for your {country} order {orderNo} |
| Heading | The {adjective} government has decided |
| Body | The {adjective} government has made a decision on order {orderNo}. To read it and download the government's document, sign in to My trips. |
| Button | Sign in to see the decision |
| Link target | `{SITE_URL}/sign-in?next=%2Ftrips%23{orderNo}` |
| After the button | We will email a 6-digit code to this address so you can sign in. There is no password. |
| Why no attachment | We do not attach the document or state the decision in this email, because the document contains passport details. |
| Footer | {brand} is a private company. We check and file applications; the government decides and issues the visa. |

Site copy that promised an emailed document changes to match: home step 3 (`home.how.3.body`), confirmation
timeline (`confirm.timeline.filed.meta`, `confirm.timeline.decision.meta`), the country FAQ about refusals.
The other order emails link the same way: `payment_received.orderUrl` and `filed.orderUrl` are
`/sign-in?next=%2Ftrips%23{orderNo}`; `action_needed.fixUrl` is
`/sign-in?next=/trips/{orderNo}/fix/{requestId}`. The action-needed email carries field labels only, no
free text, so the agent's message is read on the fix page after sign-in.

### 3.8 Coming-soon pages for Tanzania and India

Variant C in 2.3. They are `ComingSoonCountry` configs with `officialUrl`. Summary of what is and is not on
the page:

| On the page | Not on the page |
|---|---|
| H1 "{country}: coming soon" | Fees or any price |
| What the visa is (`content.summary`) | A form, a waiting list, an email field |
| Notice: we do not file for this country yet; you can apply yourself on the official site | Decision times, validity or stay facts (unverified for these countries) |
| Button "Go to the official {adjective} government site" | Any wording that suggests we are the official route |
| The fixed private-company question | A launch date |

Home gallery cards for these countries carry `home.card.comingSoon` in place of the fee block. The check
form lists them with " (coming soon)"; choosing one leads to the page with no result notice.
`trip`-step destination is never one of them because `/apply/start` refuses.

### 3.9 Smaller changes that follow from the above

| Design element | Change | Why |
|---|---|---|
| Home check form | Adds a Passport select (Israel, Another country) | Launch serves Israeli passports only; without it "needed" cannot be stated honestly |
| Home card fee text "$77.00" | Shekels; card footnote `home.card.rate` once under the gallery heading | 3.3 |
| Home "How it works" step 3 | New wording | 3.7 |
| Country FAQ "You can download or delete your data at any time" | Replaced by `faq.data.a`: we delete on a schedule and you can ask us for a copy, correction or deletion | There is no self-service tool in release 1 |
| Travelers "Matches your passport scan" | Shown only when the server check says so (4.9) | Honesty of the message |
| Documents "Background, brightness and face position all pass" | `upload.photo.ok`: says brightness and size passed and that the agent checks the rest | The browser checks only brightness and resolution in release 1 |
| Documents "Readable. The details match what you typed." | Only when the server check returns a match; otherwise `upload.passport.ok` | Same |
| Documents notice "[RETENTION PERIOD]" | Filled from `POLICY.retention.afterTripEndDays` | Decision 5 default |
| Review declarations ticked by default | Unticked | 3.5 |
| Confirmation "Thank you, Noa" | "Thank you." without a name | The site does not ask who is ordering |
| Confirmation "Create an account" notice and button | "How to track this order" notice, one button | Accounts with saved travelers are release 2 |
| Confirmation "usually within one working day" | Wording from `timing.filingPromiseHours` | Config is the promise |
| My trips badge "Ready to submit" | Traveler wording "Checked, ready to file" | Internal status name is not traveler language |
| Header "My trips" for a signed-out visitor | Same label; leads to sign-in | One entry point |
| Theme | Light only; `data-theme="light"` fixed on `<html>` (the UI package otherwise follows the device setting) | Dark theme is release 2 |

---

## 4. The config-driven form renderer

One component, `FormRenderer`, renders any list of config fields. It is used in three modes: `trip` (fields
with `level: 'trip'`), `traveler` (fields with `level: 'traveler'` for one application) and `subset` (the
keys an info request lists). A new country adds no component and no page.

### 4.1 Grouping

Fields are rendered in **sections**. Section membership is computed in `src/lib/sections.ts` from the field's
scope and key; order inside a section is the order of the config's `fields` array.

| Order | Section heading | Which fields |
|---|---|---|
| 1 | `form.section.passport` "Passport details" | `scope: 'shared'` and key is one of `givenNames`, `surname`, `dateOfBirth`, `sex`, `nationality`, or starts with `passport.` (the reserved `passport.mrz` is never rendered) |
| 2 | `form.section.contact` "Contact and home address"; `form.section.contact.noAddress` "Contact details" when no home address is asked (Morocco) | `scope: 'shared'` and key is `mobile`, `homeAddress`, or starts with `home.` |
| 3 | `form.section.about` "More about this traveler" | every other `scope: 'shared'` traveler field (none today; the section exists so a new shared field has a home) |
| 4 | `form.onlyFor` "Only for {country}" | every `scope: 'country'` field, whatever its key |

Rules:

- Shared sections always come before "Only for {country}". An empty section is not rendered.
- "Only for {country}" has a one-line intro `form.onlyFor.intro`.
- Each section is a `<section>` with an H2 (H3 inside the Trip form, where the page's H2 level is taken),
  containing one `dv-fields` grid. The traveler form as a whole is one `<fieldset>` with the legend
  `travelers.legend` ("{name} · details").
- A field with `when` is rendered only when the other field (same traveler, or a trip field) currently equals
  the value. Hidden fields are not validated and not counted in "fields left". When it becomes visible it
  appears in place without moving focus.
- Width: every field takes one grid column, except `textarea`, the email field and `homeAddress`, which
  span both.

### 4.2 Per-traveler repetition, add and remove

- The order has N applications. The Travelers step shows one at a time, selected by `?t=`. The traveler list
  is the switcher. There is no accordion and no long page with every traveler.
- **Add**: the list's last control, `travelers.add`. It posts, the server creates an empty application, and
  the page reloads on the new traveler with focus on the H1. Fees in the summary update because the next
  render re-quotes. At the maximum (10 unless the service returns a lower number) the control is replaced by
  the text `travelers.max`.
- **Remove**: a ghost button `travelers.remove` at the end of each row (hidden when one traveler remains).
  It opens a native `<dialog>` with `dv-dialog` classes: title `travelers.remove.title`, body
  `travelers.remove.body`, buttons `travelers.remove.confirm` (`dv-btn--danger`) and `travelers.remove.keep`.
  Without JavaScript the button posts to `travelers/remove?confirm=1` after an intermediate confirm page
  using the same messages. After removal the page shows the first traveler and a `role="status"` line
  `travelers.removed`.
- **Row text**: name; `travelers.child` when under 18 on arrival; then `travelers.complete` with the check
  icon, or `travelers.fieldsLeft` (plural), or `travelers.notStarted`.
- Unsaved edits are flushed before switching traveler (4.6).

### 4.3 Field type to component

All controls use `Field` from `@evisa/ui` (label, optional hint, control, message), which wires `for`/`id`,
`aria-describedby` (hint id then message id), `aria-invalid` and `aria-required`. Ids are
`f-<applicationId or "trip">-<key with dots as dashes>`.

| Config `type` | Control | Attributes and behaviour |
|---|---|---|
| `text` | `<input type="text" class="dv-input">` | `autocomplete="off"`, `spellcheck="false"`; `dir="auto"` |
| `latinText` | `<input type="text" class="dv-input dv-input--latin">` | `dir="ltr"`, `autocapitalize="characters"` for `passport.number`, otherwise `words`; `autocorrect="off"`, `spellcheck="false"`; typing a non-Latin letter is not blocked, it produces the `rule.latinOnly` error on blur |
| `date` | `DateParts` (4.4) | |
| `select` | `<span class="dv-select"><select class="dv-input">` | first option is the empty prompt `form.select.prompt`; it stays selectable only for optional fields |
| `country` | Same select, options are ISO alpha-3 countries with English names, Israel first, then alphabetical | value is the alpha-3 code |
| `phone` | `<input type="tel" class="dv-input dv-input--latin">` | `inputmode="tel"`, `dir="ltr"`, placeholder `form.phone.placeholder`; `autocomplete="tel"` only for the first traveler |
| `email` | `<input type="email" class="dv-input">` | `inputmode="email"`, `dir="ltr"`, `autocapitalize="none"` |
| `boolean` | `role="radiogroup"` labelled by the field label (same `div.dv-field` structure as `DateParts`), two radio buttons Yes / No with `dv-check` styling | never a single checkbox: an untouched checkbox cannot be told from "No" |
| `number` | `<input type="text" inputmode="numeric" class="dv-input dv-input--latin">` | not `type="number"` (no spinners, no scroll changes) |
| `textarea` | `<textarea class="dv-input">`, 4 rows | shows `form.textarea.count` only when a `maxLength` rule exists and fewer than 20 characters remain |

- Required fields have no asterisk. Optional fields have ` (optional)` appended to the label
  (`form.optional`). Most fields are required, so marking the exception is quieter and clearer.
- Labels and hints: `label.en`, `hint.en` from config.
- `autocomplete="off"` on passport fields is deliberate: one person fills in several travelers, and browser
  autofill would copy the first traveler's details into the others.
- **Address lookup enhancement**: when the service layer offers a city search, `home.city` becomes a
  combobox (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` on a `listbox`;
  arrow keys move, Enter selects, Escape closes and keeps the typed text; results show the English spelling,
  with the Hebrew name as secondary text). A typed value that is not in the list is accepted with the
  neutral message `field.address.notListed`. Without the service it is the plain `latinText` input the
  config describes. The designed Street combobox has no matching field (`home.line1` is free text for house
  number and street), so street lookup is not built in release 1.

### 4.4 Dates

`DateParts` is a group (`role="group"`, `aria-labelledby` the label, `aria-describedby` hint and message) with
three controls in the order Day, Month, Year. It is a `div.dv-field` with a `span.dv-label`, not a
`fieldset`, because `dv-fields` lays its children out on a four-row subgrid (label, hint, control, message)
and a `legend` cannot take part in it. The three controls sit in one wrapper on the control row:
Day (`inputmode="numeric"`, 2 characters), Month (select with month names), Year (`inputmode="numeric"`,
4 characters). Each has a visually hidden label (`form.date.day`, `.month`, `.year`). No calendar pop-up:
birth and passport dates are far from today, and the same control is used for trip dates for consistency.

- The value is saved as `YYYY-MM-DD` when focus leaves the whole group with all three parts filled.
- Leaving the group with one or two parts filled shows `form.date.incomplete` and saves nothing.
- An impossible date (31 Feb) shows `form.date.invalid`.
- Two-digit years are not expanded; they produce `form.date.yearDigits`.
- Layout: the three controls share one grid column; Day and Year are fixed width, Month takes the rest.

### 4.5 Validation

Rules are data in the config (`rules: [{ name, params, message }]`), compiled by the shared function in
`@evisa/core` and run identically in the browser and on the server. The site adds no rule of its own.

**Timing**

| Moment | What happens |
|---|---|
| While typing in a field that has no error | Nothing. No error appears mid-word. |
| Leaving a field (blur) with a value | Client rules run. A failure shows under the field. The value is still sent to the server (4.6). |
| Leaving a required field empty, never typed in | Nothing yet. |
| Typing in a field that is showing an error | Rules re-run on each input; the error disappears the moment the value passes. |
| Server answer to a save | A `check` result replaces the client message: fail shows the error, pass may show an ok message, unverified shows nothing. |
| Pressing Continue | All visible fields of the current view are validated, empty required fields included. With errors: the page does not move, the error summary appears above the form, focus goes to the summary heading. |
| Continue without JavaScript | The server validates saved values and renders the same summary and messages. |

**Error summary** (`ErrorSummary`): a `Notice` with `role="alert"`, `tabindex="-1"`, title
`form.errors.title` (plural), and a list of links, one per field, text = label and message, each moving focus
to the control. It is the first element after the lead paragraph.

**Message under a field**: `dv-msg dv-msg--error` with the error icon, `role="alert"` only when it appears as
a result of the traveler's last action. Positive results use `dv-msg--ok` (not announced).

**Error copy pattern.** Every error says what is wrong and what to do, in one or two short sentences, in this
shape: *"{What we need or what is wrong}. {How to fix it}."* It names the thing ("passport number"), never
says "invalid", "illegal", "error" or "oops", never blames ("you entered"), and never says "please". Source
order for a `ValidationIssue { fieldKey, rule, code, message? }` from `@evisa/core`: the issue's own
`message.en` (the config's wording); else the site message `rule.<rule>` (6.7) with the rule's params; else
`rule.fallback`. The built-in rule `required` uses `rule.required` with the lowercase label, or for selects
and dates `rule.required.choose`; the built-in `type` uses `rule.email`, `rule.phone`, `form.date.invalid`
or `rule.fallback` by field type. The passport-validity message does not come from a rule: the form calls
`checkPassportValidity` when the expiry date and trip dates are known and shows `rule.passportValidity.ok`
or `rule.passportValidity`.

### 4.6 Save on blur

The server is the only store. Nothing is written to browser storage.

- **Trigger**: blur of a control (for `DateParts`, focus leaving the group; for selects and radios, change)
  when the value differs from the last value the server confirmed. Also flushed before: Continue, Back, a
  traveler switch, Sign out, and on `visibilitychange` to hidden.
- **Call**: a Server Action that calls `saveAnswers` (traveler fields) or `saveTripAnswers` (trip fields)
  with the changed keys and the last known version of that traveler's answers (or of the trip answers). The
  version is one number per traveler, so there is **one request in flight per traveler at a time**; edits
  made meanwhile are collected and sent together in the next call with the version the previous call
  returned.
- **Invalid values are sent too.** The service stores them and returns `issues` for the keys just saved; a
  half-right answer is better kept than lost. A field with an issue shows its error and counts as not
  complete.
- **Empty values**: clearing a field saves the empty value.
- **Failure** (network or 5xx): the value stays in the control; `SaveStatus` shows `save.failed`; automatic
  retries after 2, 5 and 15 seconds, then stop; a "Try again" button retries all unsaved fields. While
  anything is unsaved a `beforeunload` prompt is armed and Continue is blocked with `save.blocked`.
- **Session lost** (401/403 from the action): `save.signedOut` with a sign-in link; values stay on screen.

### 4.7 Version conflicts

A save that carries an old version is refused with `version_conflict` and the current version number, not
the current values. The client then reloads that traveler's answers (a Server Action over `resumeOrder`)
and compares, per key it was trying to save, three values: what the page last received from the server
(base), what the server has now (theirs), and what the traveler typed (mine).

1. Theirs equals base (another field changed elsewhere, not this one): no real conflict. Send again with
   the new version, silently.
2. Theirs equals mine: treat as saved.
3. Otherwise it is a conflict: keep the traveler's text in the control and show under the field a
   `FieldMessage` (warning tone, `role="alert"`): `conflict.field` with the other value, and two small
   buttons: `conflict.keepMine` (saves again with the new version) and `conflict.useOther` (puts the
   server's value in the control). For a `select`, `date` or `boolean` the other value is shown formatted as
   the control shows it.
4. Fields the traveler was not editing whose server value changed are updated in place and show
   `conflict.updated` for that view.
5. `SaveStatus` shows `conflict.status` until every conflict on the page is resolved. Continue is blocked
   with `conflict.blocked` while one is open.
6. Never overwrite silently in either direction.
7. To pick up changes from another device without a conflict: when the tab becomes visible again and no
   field is dirty or focused, the page reloads its data the same way.
8. A traveler added or removed on another device: the reload returns a different list; the page shows
   `conflict.travelers` as a status line. If the traveler being edited was removed elsewhere
   (`not_found`): `conflict.removed` and a link to the remaining travelers.

### 4.8 The "Saved" indicator (`SaveStatus`)

One line with an icon, in the aside at 1440 and directly under the stepper at 390 (two instances, one
displayed; see 7.2). It reports the page, not a single field.

| State | Icon | Text | Announced |
|---|---|---|---|
| Step one before the order exists (`/apply/new`) | none | `save.notYet` | no |
| Nothing changed in this visit | check | `save.idle` | no |
| A save is in flight | spinner | `save.saving` | no |
| All saved | check | `save.saved` with the time of the last confirmed save, as a clock time ("Saved at 14:02"), followed by `save.saved.device` on its own line | no |
| Not saved | warning | `save.failed` plus the "Try again" button | yes, once, `role="alert"` |
| Saved again after a failure | check | `save.recovered` | yes, `role="status"` |
| Conflict open | warning | `conflict.status` | yes, once |
| Signed out | warning | `save.signedOut` | yes |

The time is the server's `savedAt` shown in the browser's local time. It is a fixed clock time, not "a moment
ago", so it never goes stale on screen and needs no timer. Routine saves are not announced to screen readers:
an announcement on every field would drown the form. The visible line is enough for sighted users, and
failures are announced for everyone.

Under the status line: the button `save.resume.button`. After pressing: `save.resume.sent` (`role="status"`),
or `save.resume.tooSoon`, or `save.resume.failed`. Below it the line `trips.signedInAs` with the Sign out
button (`signout`).

### 4.9 Passport scan prefill

Built (2026-12-03). The photo is read **in the browser** (`src/client/passportOcr.ts`: tesseract.js with an OCR-B
MRZ model, served from `/ocr` on this site), so the photo is not uploaded to be read; only the two MRZ lines go to
`recordPassportScan`. A reading is accepted only when every MRZ check digit matches. States 2 and 7 (uploading the
photo to be read) therefore do not exist; the photo is uploaded as the passport page only after the traveler
chooses "Use these details" or "Do not use them". Tal (2026-12-03): nobody on staff checks passport details
against the passport; the traveler is responsible, and the confirm step says so.

The interaction is per traveler, in place, with no modal. `ScanPrefill` occupies the slot of the designed
"Scan the passport to fill this in" notice and moves through these states:

| # | State | What is shown | Controls |
|---|---|---|---|
| 1 | Offer | `scan.offer.title`, `scan.offer.body` | Two file inputs styled as buttons: `scan.take` (`accept="image/*" capture="environment"`, primary at 390, hidden at 1440 where there is usually no camera) and `scan.upload` (`accept` from the passportPage document spec) |
| 2 | Uploading | `scan.uploading` with a `dv-progress` bar | `scan.cancel` |
| 3 | Reading | `scan.reading` with the spinner | none (typically a few seconds) |
| 4 | Confirm | Heading `scan.confirm.title` (focus moves here), intro `scan.confirm.intro`, a `dl` of what was read: label, value in `dv-data`. A row whose field already holds a different typed value adds `scan.confirm.replaces`. A row without a passing check digit adds `scan.confirm.careful`. Then `scan.confirm.missing` listing the fields the scan cannot provide. | `scan.use` (primary), `scan.keepTyped` (secondary) |
| 5 | Applied | Compact success line `scan.applied` with `scan.again` as a text button | Focus moves to the first field that is still empty |
| 6 | Unreadable | `Notice` action: `scan.unreadable.title`, `scan.unreadable.body` | `scan.tryAnother`, `scan.type` (dismisses to state 1 collapsed to one line) |
| 7 | Failed to upload | `scan.failed` | `scan.tryAgain` |
| 8 | File refused in the browser | `upload.type` or `upload.size` (section 5) | back to state 1 |

Rules:

- **Upload once.** A scan that was read (state 4) is registered by the server as that traveler's
  `passportPage` document, and the two machine-readable lines are saved as the reserved answer
  `passport.mrz` (never shown as a field), which is what the agent's "matches scan" check compares against. The Documents step then shows that tile as done with `upload.fromScan`. An
  unreadable scan is not kept; the traveler adds the passport page on the Documents step.
- **Nothing is filled until the traveler confirms.** `scan.use` writes the read values into the fields and
  saves each through the normal `saveAnswer` path (so versions and checks apply). `scan.keepTyped` writes
  nothing; the document is still kept.
- **After applying**, each prefilled field shows `scan.field.read` (`dv-msg--ok`) until the traveler edits it
  or the server's check answers. When the server check says the value equals the scan, the message is the
  designed `scan.field.matches`. When the traveler edits a prefilled field to something else, the message
  becomes the neutral `scan.field.differs`; it is not an error and does not block: the agent decides.
- **Partial read**: only fields that were read are listed in state 4; the rest are named in
  `scan.confirm.missing`.
- **Fallback to typing** is always one action away (`scan.type`, or simply typing in the form below; the
  form is never disabled or hidden while a scan is in progress).
- The scan image is never shown back as a preview after the page is reloaded and is never stored in the
  browser.
- **Which fields**: `surname`, `givenNames`, `passport.number`, `nationality`, `dateOfBirth`, `sex`,
  `passport.expiryDate`. Never place of birth, issue date or issuing authority.

---

## 5. Documents and uploads

One `UploadTile` (`@evisa/ui`) per traveler per entry in the config's `documents`, in config order. Title is
`label.en`, hint is `hint.en`, the accepted types and size come from `accept` and `maxBytes`.

### 5.1 Tile states

| State | Class | Content | Controls |
|---|---|---|---|
| Empty | `dv-upload` | Title; hint; `upload.requirements` (types and size); for a document with `sentToGovernment: false`, the line `upload.notSent`; optional documents add `form.optional` to the title | `upload.take` (file input with `capture="user"` for `photo`, `capture="environment"` for `passportPage`; shown at 390, hidden at 1440) and `upload.choose` (file input, `accept` from config). The tile is also a drop target at 1440 (`data-dragover="true"` while dragging) |
| Checking in the browser | `dv-upload` | `upload.checking` with the spinner | none |
| Uploading | `dv-upload` | File name; `dv-progress`; `upload.uploading` (percent as text for screen readers) | `upload.cancel` |
| Processing on the server | `dv-upload` | `upload.processing` with the spinner | none |
| Done | `dv-upload--done` | Thumbnail slot; title; `dv-msg--ok` with the message for the kind (below) | `upload.replace` |
| Done, from the passport scan | `dv-upload--done` | As done, message `upload.fromScan` | `upload.replace` |
| Refused in the browser | `dv-upload--error` | Title; `dv-msg--error` with `role="alert"`: one of `upload.dark`, `upload.bright`, `upload.small`, `upload.type`, `upload.size`, `upload.unreadableFile` | `upload.retake` (photo kinds, 390) and `upload.chooseAnother` |
| Rejected by the server | `dv-upload--error` | Title; the server check's message (`upload.server.<rule>`, fallback `upload.server.fallback`) | same |
| Upload failed | `dv-upload--error` | `upload.failed` | `upload.tryAgain` (re-sends the same file from memory), `upload.chooseAnother` |
| Asked for again by the agent (fix flow) | `dv-upload--error` border with the action tone | `upload.requested` and the agent's reason | as empty |

Messages on a done tile:

| Kind | Condition | Message |
|---|---|---|
| `photo` | browser checks passed, server accepted | `upload.photo.ok` |
| `passportPage` | server check found the details match the typed answers | `upload.passport.match` |
| `passportPage` | accepted, no automatic comparison available | `upload.passport.ok` |
| `passportPage` | accepted, comparison found a difference | `upload.passport.differs` (neutral tone, `dv-msg` without the error class; not blocking; links to that traveler's form) |
| `supportingPdf` | accepted | `upload.pdf.ok` |

### 5.2 Checks in the browser (release 1)

Run before upload, on a canvas, for image types the browser can decode. They are advisory gates for the
obvious cases only; the server and the agent decide.

| Check | Rule | Message |
|---|---|---|
| Type | MIME type or extension is in `accept` | `upload.type` |
| Size | not above `maxBytes` | `upload.size` |
| Resolution, `photo` | at least `photo.widthPx` × `photo.heightPx` | `upload.small` |
| Resolution, `passportPage` image | long edge at least 1000 px | `upload.small` |
| Brightness | mean luminance of a downscaled copy below 60 of 255 is too dark; above 235 is too bright | `upload.dark`, `upload.bright` |

Not checked in the browser, and the copy must not claim otherwise: background colour, face position, glare,
whether the passport is readable. If the browser cannot decode the file (HEIC outside Safari, PDF), the
resolution and brightness checks are skipped and the file is uploaded.

### 5.3 Other rules

- A file being checked or uploaded lives in memory only. Leaving the page cancels it; the `beforeunload`
  prompt is armed during an upload.
- The thumbnail of a done tile is made from the local file while the page is open. After a reload the slot
  shows the generic document or person icon, not the image: the site issues no file links to travelers for
  their own uploads in release 1.
- Replace keeps the old document until the new one is accepted.
- Status changes inside a tile are announced through one `role="status"` element per tile; refusals use
  `role="alert"`. After a successful upload focus stays on (or returns to) the tile's Replace button.
- The progress bar's value is set through the CSS custom property `--value` from script
  (`element.style.setProperty`), not through a `style` attribute in markup, to stay inside the content
  security policy.
- Continue is blocked while any upload is in flight (`docs.blocked.uploading`).

---

## 6. Copy: the messages table

All traveler-facing text lives in `apps/site/src/messages/en.ts` under the keys below. A Hebrew file later
provides the same keys. Text that comes from the country config (`label`, `hint`, `summary`, `faqs`,
declaration `text`, document `label`) is already `{ en, he }` and is not repeated here.

Conventions for the module and for translators:

- `{name}` is a placeholder. Every sentence is one message; nothing is assembled from translated fragments.
  The only joins are lists of amounts (`2 × USD 77.00 + 1 × USD 40.00`) and lists of names, made with
  `Intl.ListFormat`.
- `<tag>…</tag>` marks a link or emphasis inside a sentence; the component maps the tag to an element. Tags
  used: `official` (the government's site), `refunds`, `privacy`, `terms`, `signin`, `fix`, `edit`, `change`,
  `strong`.
- Plurals have `.one` and `.other` keys (Hebrew will add `.two` and `.many` where needed).
- `{brand}`, `{supportEmail}`, `{legalName}` come from `POLICY.brand`; `{days}` for retention from
  `POLICY.retention`; `{country}`, `{adjective}`, `{product}` from config.
- Tone: plain words, short sentences, no "please", no exclamation marks, no "simply" or "just", no promises
  about what a government will do. Sentence case everywhere.
- Hebrew note on `{label}` inside rule messages: the label is inserted lowercased in English. Hebrew will
  need the label in a form that fits the sentence, so those messages accept an optional per-field override
  (`rule.required@passport.number`), looked up before the generic key.

### 6.1 Chrome, titles, system pages

| Key | English |
|---|---|
| `skip` | Skip to main content |
| `header.nav.label` | Main |
| `header.nav.destinations` | Destinations |
| `header.nav.pricing` | Pricing |
| `header.nav.help` | Help |
| `header.trips` | My trips |
| `header.menu.open` | Open menu |
| `footer.tagline` | We check and file eVisa applications for you. The government decides and issues the visa. |
| `footer.private` | {brand} is a private company. This is not a government site. |
| `footer.company` | {legalName} · {companyNumber} · {address} |
| `footer.nav.label` | Footer |
| `footer.pricing` | Pricing |
| `footer.refunds` | Refund policy |
| `footer.privacy` | Privacy and your data |
| `footer.terms` | Terms |
| `footer.subprocessors` | Companies that process data for us |
| `footer.accessibility` | Accessibility |
| `footer.help` | Help and contact |
| `meta.home` | eVisa applications checked and filed for you · {brand} |
| `meta.home.description` | {brand} is a private service. We check your eVisa application and file it for you on the government's official site. Government fee and service fee shown separately. |
| `meta.country` | {country} {product} for Israeli passports: requirements and fees · {brand} |
| `meta.country.description` | What you need for the {country} {product}, both fees, the last safe day to apply, and the link to the official government site. |
| `meta.country.soon` | {country} visa: coming soon · {brand} |
| `meta.pricing` | Pricing · {brand} |
| `meta.help` | Help and contact · {brand} |
| `meta.legal` | {title} · {brand} (title from `@evisa/legal`) |
| `meta.apply` | {step} · {country} application · {brand} |
| `meta.confirm` | Payment received · {brand} |
| `meta.payreturn` | Confirming your payment · {brand} |
| `meta.signin` | Sign in · {brand} |
| `meta.trips` | My trips · {brand} |
| `meta.fix` | We need something from you · {brand} |
| `notfound.title` | We can't find that page |
| `notfound.body` | The link may be old, or the address may have a typo. |
| `notfound.home` | See destinations |
| `notfound.trips` | Go to My trips |
| `error.title` | Something went wrong on our side |
| `error.body` | Nothing you did caused this. Try again in a moment. If it keeps happening, write to {supportEmail}. |
| `error.retry` | Try again |
| `error.apply.saved` | Answers that showed as saved are still saved. |

### 6.2 Fees and formats

| Key | English |
|---|---|
| `fees.title.one` | Fees for one traveler |
| `fees.gov.label` | Government fee |
| `fees.gov.note` | Paid to the {adjective} government |
| `fees.gov.note.count` | Paid to the {adjective} government · {travelers} |
| `fees.gov.note.zero` | The {adjective} government currently charges no fee for Israeli passports |
| `fees.service.label` | Our service fee |
| `fees.service.note` | Checking and filing |
| `fees.service.note.count` | Checking and filing · {travelers} |
| `fees.total` | Total |
| `fees.rate.before` | The government sets its fee in {currency}. The shekel amount uses the exchange rate of {rateDate} ({rateSource}) and is fixed when you pay. |
| `fees.rate.paid` | The government fee of {original} was converted at the exchange rate of {rateDate} ({rateSource}): 1 {currency} = {rate}. |
| `fees.vat` | Prices include VAT where it applies. |
| `fees.placeholder` | Sample service fee. The real price is not set yet. |
| `fees.unavailable` | We can't show prices right now. Try again in a few minutes. |
| `format.dateRange` | {from} to {to} |
| `format.israelTime` | {dateTime} Israel time |
| `count.travelers.one` | 1 traveler |
| `count.travelers.other` | {count} travelers |
| `time.workingDays.one` | 1 working day |
| `time.workingDays.other` | {count} working days |
| `time.workingHours.one` | 1 working hour |
| `time.workingHours.other` | {count} working hours |
| `product.entries.single` | Single entry |
| `product.entries.double` | Double entry |
| `product.entries.multiple` | Multiple entry |

### 6.3 Home

| Key | English |
|---|---|
| `home.hero.title` | Your eVisa application, checked and filed for you |
| `home.hero.lead` | Fill in your details once, for everyone traveling. A person on our team checks every field and files the application on the government's official site. The government decides. |
| `home.hero.private` | {brand} is a private company, not a government site. You can also apply yourself on each government's official site. |
| `home.check.title` | Check what you need |
| `home.check.destination` | Destination |
| `home.check.destination.soon` | {country} (coming soon) |
| `home.check.passport` | Passport |
| `home.check.passport.isr` | Israel |
| `home.check.passport.other` | Another country |
| `home.check.arrival` | Arrival date |
| `home.check.travelers` | Travelers |
| `home.check.submit` | Check requirements |
| `home.dest.title` | Destinations |
| `home.dest.lead` | Both fees are shown for one traveler. You always see them separately. |
| `home.card.rate` | Government fees are shown in shekels at the exchange rate of {rateDate}. |
| `home.search.label` | Search destinations |
| `home.search.placeholder` | For example: Morocco |
| `home.search.none` | We do not file for that destination yet. Clear the search to see all destinations. |
| `home.gallery.label` | Destinations |
| `home.gallery.dot` | Destinations, position {n} |
| `home.card.facts` | {entries} · stay up to {stayDays} days · decision in about {decision} |
| `home.card.cta` | See requirements |
| `home.card.notOpen` | Not open for orders yet |
| `home.card.comingSoon` | Coming soon. We do not file for this destination yet. |
| `home.how.title` | How it works |
| `home.how.1.title` | You fill it in once |
| `home.how.1.body` | Scan the passport, add everyone on the trip, and upload a photo if your destination asks for one. We ask only for what your destination needs. |
| `home.how.1.body.noScan` | Enter the passport details, add everyone on the trip, and upload a photo if your destination asks for one. We ask only for what your destination needs. |
| `home.how.2.title` | We check and file |
| `home.how.2.body` | A person on our team checks every detail against the passport, then files the application by hand on the government's official site. |
| `home.how.3.title` | The government decides |
| `home.how.3.body` | We email you when there is a decision. You sign in and download the government's document exactly as issued, or read what the government said and what you can do next. |
| `home.fees.title` | Two fees, always separate |
| `home.fees.body1` | The government fee goes to the government. Our service fee pays for checking and filing. You see both on every page, before you pay and on your receipt. |
| `home.fees.body2` | You can also apply yourself and pay only the government fee. Every destination page links to the official government site. |
| `home.fees.refunds` | Read the refund policy |
| `home.fees.example` | {country} {product} · {travelers} |
| `home.fees.noLive` | Prices appear here when the first destination opens for orders. |

### 6.4 Country page and requirements check

| Key | English |
|---|---|
| `country.breadcrumb.label` | Breadcrumb |
| `country.breadcrumb.root` | Destinations |
| `country.title` | {country} {product} |
| `country.private` | {brand} is a private company, not the {adjective} government. We check your application and file it for you. The government decides. |
| `country.facts.entries` | Entries |
| `country.facts.validity` | Valid for |
| `country.facts.validity.value` | {days} days |
| `country.facts.stay` | Stay |
| `country.facts.stay.value` | Up to {days} days |
| `country.facts.decision` | Typical decision |
| `country.facts.decision.value` | About {workingDays} |
| `country.who.title` | Who needs it |
| `country.who.body` | We file {country} {product} applications for travelers with an Israeli passport. Enter your arrival date in <change>Check what you need</change> and we show the last safe day to apply. |
| `country.need.title` | What you need |
| `country.need.passport.arrival` | A passport valid for at least {period} after you arrive |
| `country.need.passport.exit` | A passport valid for at least {period} after you leave {country} |
| `country.need.photo` | A face photo on a plain {background} background. You can take it with your phone. |
| `country.need.passportPage.gov` | A photo or scan of the passport's photo page |
| `country.need.passportPage.checkOnly` | A photo or scan of the passport's photo page. The government does not ask for it; we use it to check your details. |
| `country.need.answers` | A few details about each traveler and the trip, such as home address and where you will stay |
| `country.need.answers.noAddress` | A few details about each traveler and the trip, such as phone number and where you will stay |
| `country.faq.title` | Questions |
| `faq.official.q` | Is this the official government site? |
| `faq.official.a` | No. {brand} is a private company. We check your details, and a person on our team files the application for you on the official site. Only the {adjective} government decides and issues the {product}. You can apply yourself on the <official>official {adjective} government site</official>. |
| `faq.official.a.soon` | No. {brand} is a private company, and we do not file {country} applications yet. Only the {adjective} government decides and issues its visas. You can apply on the <official>official {adjective} government site</official>. |
| `faq.refusal.q` | What happens if the government refuses? |
| `faq.refusal.a` | We email you that there is a decision. You sign in to read what the government said and download its document. The <refunds>refund policy</refunds> says which fees are returned. |
| `faq.data.q` | What do you do with my passport details? |
| `faq.data.a` | We use them to check and file your application. Documents and answers are deleted {days} days after your trip ends. You can ask us for a copy, a correction or deletion at any time: {supportEmail}. |
| `country.start` | Start application |
| `country.start.product` | Visa |
| `country.applyBy.dated` | Arriving {arrival}? Apply by <strong>{applyBy}</strong> to be safe. |
| `country.applyBy.generic` | Apply at least {days} days before you arrive. |
| `country.official.notice` | Rather apply without us? <official>Apply on the official {adjective} government site</official>. |
| `country.draft.title` | Not open for orders yet |
| `country.draft.body` | We are not taking {country} orders yet. You can apply yourself on the <official>official {adjective} government site</official>. |
| `country.start.unavailable` | We can't start a {country} application right now. Nothing was saved or charged. Try again later, or apply on the official site. |
| `country.start.limit` | Too many applications were started from this connection in the last hour. Try again later. |
| `country.soon.title` | {country}: coming soon |
| `country.soon.notice.title` | We do not file for {country} yet |
| `country.soon.notice.body` | We are still checking the {adjective} government's form before we offer this. Until then, you can apply yourself on the official site. |
| `country.soon.official` | Go to the official {adjective} government site |
| `country.soon.back` | See the destinations we file for |
| `check.needed.title` | You can apply now |
| `check.needed.body` | With an Israeli passport you need the {product} to enter {country}. For arrival on {arrival}, apply by {applyBy} to be safe. |
| `check.early.title` | The apply window opens on {opensOn} |
| `check.early.body` | For arrival on {arrival}, the {adjective} government accepts applications from {opensOn}. You can fill in your details now and pay from that date. |
| `check.late.title` | It is probably too late for us to file in time |
| `check.late.body` | For arrival on {arrival}, the last safe day to apply was {applyBy}. We do not take orders we may not be able to file in time. You can still try the <official>official {adjective} government site</official>, or <change>choose another date</change>. |
| `check.notNeeded.title` | You do not need this visa |
| `check.notNeeded.body` | {note} Rules change, so check the <official>official {adjective} government site</official> before you travel. |
| `check.notServed.title` | We file for Israeli passports only, for now |
| `check.notServed.body` | We can't take this order. You can apply on the <official>official {adjective} government site</official>. |

### 6.5 Pricing, help, legal

| Key | English |
|---|---|
| `pricing.title` | Pricing |
| `pricing.lead` | Every order has two fees, shown separately: the government's fee, which we pass on without adding anything, and our service fee for checking and filing. Prices are for one traveler with an Israeli passport. |
| `pricing.card.link` | {country} requirements |
| `pricing.card.official` | Official {adjective} government site |
| `pricing.rules.title` | How prices work |
| `pricing.rules.charge` | You pay once, in shekels, on our payment provider's page. |
| `pricing.rules.rate` | Government fees set in another currency are converted at the exchange rate of the day, with nothing added by us. The shekel amount is fixed when you pay. |
| `pricing.rules.change` | If a government changes its fee after you pay, we absorb small changes. If the change is more than {pct}%, we contact you before filing. |
| `pricing.rules.diy` | You can always apply yourself on the official site and pay only the government fee. |
| `pricing.rules.refund` | The <refunds>refund policy</refunds> says what is returned if you cancel or if the government refuses. |
| `pricing.soon.title` | Not open yet |
| `pricing.empty` | No destination is open for orders yet. |
| `help.title` | Help and contact |
| `help.contact.title` | Write to us |
| `help.contact.body` | Email {supportEmail}. We answer Sunday to Thursday, {start}:00 to {end}:00 Israel time. Include your order number if you have one. Do not send passport photos or passport numbers by email. |
| `help.private.title` | Who we are |
| `help.private.body` | {brand} is a private company. We are not a government and are not connected to one. We check your details and file your application by hand on the government's official site. The government decides and issues the visa. |
| `help.q.title` | Common questions |
| `help.q.resume.q` | How do I get back to an application I started? |
| `help.q.resume.a` | Open My trips and sign in with the email you gave at the first step. We email you a 6-digit code. There is no password. |
| `help.q.code.q` | I did not get the code |
| `help.q.code.a` | Check your spam folder and the spelling of the address, then ask for a new code. A code works for 10 minutes. |
| `help.q.mistake.q` | I found a mistake after paying |
| `help.q.mistake.a` | Write to us with your order number and say which detail is wrong, without putting the passport number in the email. We then ask for the correction through My trips. |
| `help.q.refund.q` | How do refunds work? |
| `help.q.refund.a` | The <refunds>refund policy</refunds> lists what is returned in each case, fee by fee. |
| `help.data.title` | Your data |
| `help.data.body` | To get a copy of your data, correct it or have it deleted, write to {supportEmail} from the email address on your order. <privacy>Privacy and your data</privacy> has the details. |
| `legal.updated` | Last updated {date} |
| `legal.draft` | Draft, not reviewed by a lawyer. Details in square brackets are not final. |
| `legal.missing` | This page is being written. Write to {supportEmail} if you need it now. |

### 6.6 Apply shell, saving, conflicts

| Key | English |
|---|---|
| `apply.stepper.label` | Application progress |
| `apply.step.trip` | Trip |
| `apply.step.travelers` | Travelers |
| `apply.step.documents` | Documents |
| `apply.step.review` | Review and pay |
| `apply.stepper.compact` | <strong>Step {n} of 4</strong> · {step} |
| `apply.step.done` | {step}, done |
| `apply.summary.label` | Order summary |
| `apply.summary.line` | {entries} · arriving {arrival} · {travelers} |
| `apply.summary.line.noDate` | {entries} · {travelers} |
| `apply.back` | Back |
| `apply.continue` | Continue |
| `apply.finishFirst` | Something is still missing on this step. Finish it, then continue. |
| `apply.repinned.title` | The {country} form changed since you started |
| `apply.repinned.body` | The {adjective} government's form changed, so some questions are new or need another look. They are marked on each step. |
| `field.new` | New question. |
| `apply.noAccess.title` | We can't open this application here |
| `apply.noAccess.body` | To keep passport details private, an application opens only for the email address it was started with. Sign out and sign in with that address. |
| `apply.noAccess.signin` | Sign in with another email |
| `save.notYet` | Nothing is saved yet. Saving starts when you continue, after you confirm your email. |
| `save.idle` | Your answers are saved as you go. |
| `save.saving` | Saving… |
| `save.saved` | Saved at {time} |
| `save.saved.device` | You can leave and come back on any device. Sign in with {email}. |
| `save.failed` | Not saved. Check your connection. We keep trying. |
| `save.failed.retry` | Try again |
| `save.recovered` | Saved. Everything is up to date. |
| `save.blocked` | Some answers are not saved yet. Wait for "Saved", or press Try again. |
| `save.signedOut` | You were signed out, so we can't save. <signin>Sign in again</signin>. What you typed stays on this page. |
| `save.resume.button` | Email me a link to continue |
| `save.resume.sent` | We sent a link to {email}. |
| `save.resume.tooSoon` | We sent a link a moment ago. Check your inbox and spam folder. |
| `save.resume.failed` | We could not send the email. Try again in a minute. |
| `conflict.field` | This answer was changed on another device to "{value}". |
| `conflict.keepMine` | Keep what I typed |
| `conflict.useOther` | Use the other answer |
| `conflict.status` | An answer was changed on another device. Choose which one to keep. |
| `conflict.blocked` | Choose which answer to keep before you continue. |
| `conflict.updated` | Updated from another device. |
| `conflict.travelers` | The list of travelers was changed on another device. |
| `conflict.removed` | This traveler was removed on another device. |

### 6.7 Form: generic, dates, rules, the four added fields

| Key | English |
|---|---|
| `form.optional` | {label} (optional) |
| `form.select.prompt` | Choose |
| `form.yes` | Yes |
| `form.no` | No |
| `form.phone.placeholder` | +972 50 123 4567 |
| `form.textarea.count.one` | 1 character left |
| `form.textarea.count.other` | {count} characters left |
| `form.date.day` | Day |
| `form.date.month` | Month |
| `form.date.year` | Year |
| `form.date.incomplete` | Enter the day, month and year. |
| `form.date.invalid` | That date does not exist. Check the day and month. |
| `form.date.yearDigits` | Enter the year with four digits, for example 1986. |
| `form.section.passport` | Passport details |
| `form.section.contact` | Contact and home address |
| `form.section.contact.noAddress` | Contact details |
| `form.section.about` | More about this traveler |
| `form.onlyFor` | Only for {country} |
| `form.onlyFor.intro` | The {adjective} government asks for these as well. |
| `form.errors.title.one` | There is 1 thing to fix |
| `form.errors.title.other` | There are {count} things to fix |
| `form.errors.item` | {label}: {message} |
| `rule.required` | Enter the {label}. |
| `rule.required.choose` | Choose the {label}. |
| `rule.latinOnly` | Use English letters only, as in the lines of letters at the bottom of the passport's photo page. |
| `rule.maxLength` | This is too long. Use {max} characters or fewer. |
| `rule.latinName` | Use English letters, spaces, hyphens and apostrophes only, as the name is printed in the passport. |
| `rule.min` | This is too low. The smallest value the form accepts is {min}. |
| `rule.oneOf` | The form cannot be filed with this answer. Check it, or write to {supportEmail} before you continue. |
| `rule.maxDaysAfter` | This date is too far ahead. It can be at most {days} days after the date it is counted from. |
| `rule.passportNumber` | A passport number is 6 to 9 letters and digits, with no spaces. Copy it from the top right of the photo page. |
| `rule.notFuture` | This date is in the future. Check the year. |
| `rule.notPast` | This date has passed. Enter a date from today onwards. |
| `rule.afterField` | This must be after the {other}. Check both dates. |
| `rule.notBeforeField` | This cannot be earlier than the {other}. Check both dates. |
| `rule.passportValidity` | This passport expires too soon for the trip. {country} asks for one valid until at least {date}. Renew the passport before you apply. |
| `rule.passportValidity.ok` | Valid long enough for this trip |
| `rule.phone` | Enter the number with its country code, for example +972 50 123 4567. |
| `rule.email` | Enter an email address like name@example.com. |
| `rule.fallback` | Check the {label}. It does not fit what the form accepts. |
| `field.sex.label` | Sex |
| `field.sex.hint` | As printed in the passport. |
| `field.passport.issueDate.label` | Passport issue date |
| `field.passport.issueDate.hint` | Printed on the photo page as "Date of issue". |
| `field.passport.issuingAuthority.label` | Issuing authority |
| `field.passport.issuingAuthority.hint` | Printed on the photo page as "Authority". Copy it as written. |
| `field.mobile.label` | Mobile number |
| `field.mobile.hint` | With the country code. For a child, use a parent's number. |
| `field.address.city.hint` | Start typing and pick from the list. |
| `field.address.city.ok` | In the official list of cities |
| `field.address.notListed` | Not in the official list. We use it as you typed it. |
| `field.address.noResults` | No match. Keep typing, or use what you typed. |
| `field.address.results.one` | 1 suggestion |
| `field.address.results.other` | {count} suggestions |

### 6.8 Trip step

| Key | English |
|---|---|
| `trip.title` | Your trip |
| `trip.lead` | Tell us where and when. We use the dates to check the apply window. |
| `trip.email.label` | Your email |
| `trip.email.hint` | We save your application under this address and send your receipt and order updates to it. When you continue, we email you a 6-digit code to confirm it. No marketing. <privacy>How we use your data</privacy> |
| `trip.email.required` | Enter your email so we can save your application. |
| `trip.email.suggest` | Did you mean {suggestion}? |
| `trip.email.suggest.use` | Use {suggestion} |
| `trip.email.fixed` | Your application is saved under this address. It cannot be changed here. |
| `trip.email.signedIn` | You are signed in with this address. |
| `trip.destination` | Destination |
| `trip.changeDestination` | Start an application for another destination |
| `trip.product` | Visa |
| `trip.product.option` | {product} · {entries} |
| `trip.arrival` | Arrival date |
| `trip.departure` | Departure date |
| `trip.window.ok` | Inside the apply window. Apply by {applyBy}. |
| `trip.window.early` | The apply window opens on {opensOn}. You can fill everything in now and pay from that date. |
| `trip.window.late` | It is too late for us to file for this date: the last safe day to apply was {applyBy}. Choose a later arrival date, or apply on the official site. |
| `trip.departure.before` | The departure date is before the arrival date. Check both. |
| `trip.stay.tooLong` | This visa allows a stay of up to {days} days and your dates cover {actual}. Check the dates. |

### 6.9 Travelers step and passport scan

| Key | English |
|---|---|
| `travelers.title` | Who is traveling? |
| `travelers.lead` | Add everyone on this order. You can fill in the details for your family. Enter a child's details only if you are the parent or guardian. |
| `travelers.notice.title` | Before you enter passport details |
| `travelers.notice.purpose` | We use these details only to check and file your {country} {product} application. |
| `travelers.notice.recipients` | They go to the {adjective} government when we file, and to the companies that host and process data for us. We do not sell them or use them for marketing. |
| `travelers.notice.required` | You do not have to give them, but we cannot file without the details the government asks for. |
| `travelers.notice.retention` | We delete documents and answers {days} days after your trip ends. |
| `travelers.notice.rights` | You can ask for a copy, a correction or deletion at any time: {supportEmail}. |
| `travelers.notice.link` | Privacy and your data |
| `travelers.list.label` | Travelers on this order |
| `travelers.list.title` | Travelers |
| `travelers.unnamed` | Traveler {n} |
| `travelers.legend` | {name} · details |
| `travelers.child` | Child |
| `travelers.complete` | Complete |
| `travelers.notStarted` | Not started |
| `travelers.fieldsLeft.one` | 1 field left |
| `travelers.fieldsLeft.other` | {count} fields left |
| `travelers.add` | Add a traveler |
| `travelers.max` | An order can have up to {max} travelers. Start a second order for more. |
| `travelers.remove` | Remove |
| `travelers.remove.aria` | Remove {name} |
| `travelers.remove.title` | Remove {name}? |
| `travelers.remove.body` | Their details and documents are deleted from this application. This cannot be undone. |
| `travelers.remove.confirm` | Remove traveler |
| `travelers.remove.keep` | Keep |
| `travelers.removed` | {name} was removed. |
| `travelers.remove.refused` | We could not remove this traveler. An order needs at least one. |
| `travelers.next` | Continue to {name} |
| `scan.offer.title` | Scan the passport to fill this in |
| `scan.offer.body` | Take a photo of the passport's photo page. We read the two lines of letters at the bottom on our own server, and you confirm the details before anything is filled in. We keep the photo as this traveler's passport page. |
| `scan.take` | Take a photo |
| `scan.upload` | Upload a photo |
| `scan.uploading` | Uploading the photo… |
| `scan.cancel` | Cancel |
| `scan.reading` | Reading the passport… |
| `scan.confirm.title` | Check what we read |
| `scan.confirm.intro` | Compare each line with the passport. Nothing is filled in until you confirm. |
| `scan.confirm.replaces` | Replaces what you typed: {typed} |
| `scan.confirm.careful` | Check this one carefully. |
| `scan.confirm.missing` | The passport's machine-readable lines do not include {fields}. Type those in the form. |
| `scan.use` | Use these details |
| `scan.keepTyped` | Do not use them |
| `scan.applied` | Filled in from the passport scan. Check each field. |
| `scan.again` | Scan again |
| `scan.unreadable.title` | We could not read this photo |
| `scan.unreadable.body` | Try again with the whole photo page in the frame, no glare, and the two lines of letters at the bottom sharp. Or type the details in the form. |
| `scan.tryAnother` | Try another photo |
| `scan.type` | Type the details |
| `scan.failed` | The photo did not upload. Check your connection. |
| `scan.tryAgain` | Try again |
| `scan.field.read` | Read from the passport scan. Check it. |
| `scan.field.matches` | Matches your passport scan |
| `scan.field.differs` | Different from the passport scan. A person on our team will check it. |

### 6.10 Documents step and upload tiles

| Key | English |
|---|---|
| `docs.title` | Documents for {country} |
| `docs.lead.gov` | {country} asks for {list} for each traveler. We crop and convert them to the format the government accepts. |
| `docs.lead.checkOnly` | {country} does not ask for uploads. We ask for the passport's photo page so the person checking your application can compare it with what you typed. It is not sent to the government. |
| `docs.lead.mixed` | {country} asks for {list} for each traveler. We also ask for the passport's photo page to check your details. That one is not sent to the government. |
| `docs.storage` | Your documents are stored encrypted and deleted {days} days after your trip ends. <privacy>What we keep and why</privacy> |
| `docs.unavailable` | We can't take documents right now. Your answers are saved. Try again in a few minutes. |
| `docs.none` | {country} needs no documents from you. Continue to the next step. |
| `docs.missing` | {name}: add the {document}. |
| `docs.blocked.uploading` | Wait for the uploads to finish, then continue. |
| `upload.requirements` | {types}, up to {size} MB |
| `upload.notSent` | For our check only. Not sent to the government. |
| `upload.take` | Take a photo |
| `upload.choose` | Choose a file |
| `upload.checking` | Checking the photo… |
| `upload.uploading` | Uploading… {percent}% |
| `upload.cancel` | Cancel |
| `upload.processing` | Preparing the file… |
| `upload.replace` | Replace |
| `upload.replace.aria` | Replace {document} for {name} |
| `upload.fromScan` | Added when you scanned the passport. |
| `upload.photo.ok` | Uploaded. Brightness and size are fine. A person on our team checks the background and face position before filing. |
| `upload.passport.match` | Readable. The details match what you typed. |
| `upload.passport.ok` | Uploaded. A person on our team compares it with what you typed. |
| `upload.passport.differs` | Uploaded. Some details look different from what you typed. <edit>Check {name}'s details</edit>, or leave it and our team will check. |
| `upload.pdf.ok` | Uploaded. |
| `upload.dark` | The photo is too dark. Face a window or turn on a light, then try again. |
| `upload.bright` | The photo is too bright. Move out of direct light, then try again. |
| `upload.small` | The photo is too small to use. Take it again from closer, or choose the original file instead of a screenshot. |
| `upload.type` | This file type is not accepted. Use {types}. |
| `upload.size` | This file is larger than {size} MB. Choose a smaller one or take a new photo. |
| `upload.unreadableFile` | We could not open this file. Choose another one. |
| `upload.retake` | Retake |
| `upload.chooseAnother` | Choose another file |
| `upload.failed` | The upload did not finish. Check your connection. |
| `upload.tryAgain` | Try again |
| `upload.requested` | Our team asked for a new one. |
| `upload.server.passportUnreadable` | We could not read the passport page in this photo. Retake it with all four corners visible and no glare. |
| `upload.server.notAnImage` | This file is not a photo we can use. Choose a JPEG or PNG. |
| `upload.server.tooLargeAfterConvert` | We could not make this file small enough for the government's form. Try a photo with a plainer background. |
| `upload.server.fallback` | We could not use this file. Try another photo or file. |

### 6.11 Review, payment, return

| Key | English |
|---|---|
| `review.title` | Review and pay |
| `review.lead` | Check every detail against the passports. After you pay, a person on our team checks the application and files it with the {adjective} government. |
| `review.trip.title` | Trip |
| `review.edit` | Edit |
| `review.edit.aria` | Edit {section} |
| `review.visa` | Visa |
| `review.dates` | Dates |
| `review.documents` | Documents |
| `review.email` | Email for your receipt and updates |
| `review.fees.title` | What you pay |
| `review.decl.title` | Declarations |
| `review.decl.service.title` | Your declarations |
| `review.decl.gov.title` | Statements the {adjective} government asks for |
| `review.decl.gov.intro` | The {adjective} government's form asks every applicant to confirm these. When we file, a person on our team ticks them on your behalf, exactly as you confirm them here. |
| `review.decl.links` | Read the <terms>terms</terms>, <privacy>privacy and your data</privacy> and the <refunds>refund policy</refunds>. |
| `review.decl.required` | Tick this box to confirm the statement. We cannot file without it. |
| `review.decl.changed` | The declarations were updated while this page was open. Read them again and confirm. |
| `review.pay.title` | Payment |
| `review.pay.notice.title` | You pay on our payment provider's page |
| `review.pay.notice.body` | When you continue, we send you to {provider}, the company that processes card payments for us. You enter your card details there, not here. We never see or store your card number. After you pay, you come back to this site and we email your receipt. |
| `review.pay.provider.generic` | our payment provider |
| `review.pay.testMode` | Test mode. No real payment is taken. |
| `review.pay.button` | Continue to payment · {total} |
| `review.pay.button.pending` | Taking you to the payment page… |
| `review.pay.below` | You are charged {total} once. It covers the government fee and our service fee shown above. |
| `review.refund` | If the government refuses, the <refunds>refund policy</refunds> says which fees are returned. |
| `review.early.title` | You can pay from {opensOn} |
| `review.early.body` | The {adjective} government accepts applications for your dates from {opensOn}. Everything here is saved. Come back on that day to confirm and pay. We do not send a reminder. |
| `review.late.title` | It is now too late for us to file for {arrival} |
| `review.late.body` | The last safe day to apply was {applyBy}. Nothing was charged. Change the arrival date on the Trip step, or apply on the <official>official {adjective} government site</official>. |
| `review.pay.back` | You came back from the payment page and we have no payment for this order. You can try again, with another card if the first was declined. If your bank shows a charge, write to {supportEmail} before you try again. |
| `pay.line.gov` | {country} {product}: government fee |
| `pay.line.service` | {country} {product}: our service fee |
| `review.total.changed` | The exchange rate changed the government fee while this page was open. The new total is {total}. Check the fees, then continue. |
| `review.pay.unavailable` | We can't reach the payment page right now. Nothing was charged. Try again in a few minutes. |
| `review.paused` | We have paused new {country} orders, so you can't pay yet. Your application is saved. Write to {supportEmail} if your trip is soon. |
| `payreturn.pending.title` | Confirming your payment |
| `payreturn.pending.body` | We are waiting for the payment provider to confirm. This usually takes a few seconds. This page checks again by itself. |
| `payreturn.pending.check` | Check now |
| `payreturn.slow.title` | We have not had confirmation yet |
| `payreturn.slow.body` | The payment provider has not confirmed your payment to us. Do not pay again. Check again in a minute, or look for the receipt email. If money left your account and no receipt arrives within an hour, write to {supportEmail} with order number {orderNo}. |
| `payreturn.slow.check` | Check again |

### 6.12 Confirmation

| Key | English |
|---|---|
| `confirm.title` | Payment received |
| `confirm.body` | Thank you. Your order number is {orderNo}. We sent the receipt to {email}. |
| `confirm.next.title` | What happens next |
| `confirm.timeline.paid.title` | Paid |
| `confirm.timeline.check.title` | We check your application |
| `confirm.timeline.check.meta` | A person on our team checks every detail against the passport. We aim to file within {promise} of your payment, Sunday to Thursday. If something needs fixing, we email you. |
| `confirm.timeline.filed.title` | Filed with the government |
| `confirm.timeline.filed.meta` | We email you when it is filed. The government's reference then appears in My trips. |
| `confirm.timeline.decision.title` | Decision |
| `confirm.timeline.decision.meta` | The {adjective} government decides, typically in about {decision}. We email you when it is ready. You sign in and download its document exactly as issued. |
| `confirm.receipt.title` | Receipt |
| `confirm.track.title` | How to track this order |
| `confirm.track.body` | Open My trips and sign in with {email}. We email you a 6-digit code each time. There is no password to remember. |
| `confirm.track.button` | Track this order |

### 6.13 Sign in

| Key | English |
|---|---|
| `signin.title` | Sign in to My trips |
| `signin.lead` | Enter the email you used for your order. We send a 6-digit code to it. There is no password. |
| `signin.email.label` | Email |
| `signin.send` | Send me a code |
| `signin.sendFailed` | We could not send the email. Try again in a minute. |
| `signin.code.title` | Enter the code |
| `signin.code.lead` | We sent a 6-digit code to {email}. It works for 10 minutes. |
| `signin.code.lead.apply` | We sent a 6-digit code to {email}. Enter it to continue to the traveler details. This confirms we can reach you, and it means only you can open the passport details you are about to enter. The code works for 10 minutes. |
| `signin.code.label` | 6-digit code |
| `signin.code.submit` | Sign in |
| `signin.code.other` | Use another email |
| `signin.code.resend` | Send a new code |
| `signin.code.resent` | We sent a new code. The earlier one no longer works. |
| `signin.code.tooSoon` | We sent a code a moment ago. Check your inbox and spam folder, then try again in a minute. |
| `signin.code.format` | Enter the 6 digits from the email. |
| `signin.code.wrong` | That code is not right. Check the latest email from us and try again. |
| `signin.code.expired` | That code has expired. Send a new code. |
| `signin.code.locked` | Too many wrong codes. Send a new code and try again. |
| `signout` | Sign out |

### 6.14 My trips, fix flow, download

| Key | English |
|---|---|
| `trips.title` | My trips |
| `trips.signedInAs` | Signed in as {email} |
| `trips.empty.title` | No orders for this email |
| `trips.empty.body` | Orders appear here once you start an application with {email}. If you used another address, sign out and sign in with that one. |
| `trips.empty.cta` | See destinations |
| `trips.order.line` | Arriving {arrival} · Order {orderNo} |
| `trips.arrived` | Arrived {arrival} · Order {orderNo} |
| `status.unpaid` | Not paid |
| `status.checking` | Being checked |
| `status.needsInfo` | Needs your action |
| `status.ready` | Checked, ready to file |
| `status.filed` | Filed |
| `status.approved` | Approved |
| `status.refused` | Refused |
| `tl.state.done` | Done |
| `tl.state.current` | In progress |
| `tl.state.upcoming` | Not yet |
| `tl.state.action` | Needs your action |
| `tl.paid.title` | Paid |
| `tl.checking.title` | We are checking your application |
| `tl.checking.meta` | A person on our team checks every detail against the passport. |
| `tl.ready.title` | Checked. We file it next. |
| `tl.action.meta.together` | We file everyone on this order together, once this is fixed. |
| `tl.action.meta.separate` | The other travelers on this order are not held up. |
| `tl.filed.title` | Filed with the government |
| `tl.filed.meta` | {dateTime} · Reference {reference} |
| `tl.decision.title` | Decision |
| `tl.decision.meta` | The {adjective} government decides. |
| `tl.approved.title` | Approved by the {adjective} government |
| `tl.approved.meta` | {date} · the document below is exactly as issued |
| `tl.refused.title` | Refused by the {adjective} government |
| `tl.refused.meta` | {date} · the government's document is below |
| `trips.action.document.title` | We need a new {document} for {name} |
| `trips.action.fields.title.one` | We need you to check 1 detail for {name} |
| `trips.action.fields.title.other` | We need you to check {count} details for {name} |
| `trips.action.general.title` | We need something from you for your {country} order |
| `trips.action.body` | Until this is done we can't file your {country} application. <fix>See what is needed</fix> |
| `trips.download` | Download the government's document |
| `trips.download.aria` | Download the government's document for {name}, {country} {product} |
| `trips.download.note` | The file is exactly as the government issued it. It contains passport details, so keep it private. |
| `trips.download.expired` | The download did not start. Press Download again. |
| `trips.download.unavailable` | We can't offer this file right now. Write to {supportEmail} with order number {orderNo}. |
| `trips.refused.title` | The {adjective} government refused {name}'s application |
| `trips.refused.body` | Download the government's document to read what it said. Write to {supportEmail} to talk about what you can do next. |
| `trips.refused.refund.service_fee_kept_one_free_refiling_if_fixable` | Under our <refunds>refund policy</refunds>, the service fee is not returned after a refusal. If the reason can be fixed, we file once more without a second service fee. |
| `trips.draft.line` | Not paid · started {date} |
| `trips.draft.continue` | Continue application |
| `trips.draft.expires` | We delete unpaid applications after {days} days. This one is deleted on {date}. |
| `trips.purged` | The documents and answers for this order were deleted on {date}, as <privacy>Privacy and your data</privacy> describes. |
| `trips.sent` | Thank you. We check the application again. We email you when it is filed, or if anything else is needed. |
| `fix.title` | We need something from you |
| `fix.order` | {country} {product} · Order {orderNo} |
| `fix.message.title` | Message from our team |
| `fix.item.done` | Done |
| `fix.item.open` | {name}: {item} is still needed. |
| `fix.disagree` | If you think what you gave is already correct, do not change it. Write to {supportEmail} with your order number and say which item, without putting the passport number in the email. |
| `fix.send` | Send to our team |
| `fix.unavailable` | We can't send this right now. What you changed is saved. Try again in a few minutes. |
| `fix.resolved` | This was already sent. There is nothing more to do here. |
| `fix.back` | Back to My trips |

### 6.15 Emails the site depends on

All email wording lives in `@evisa/emails`. The site sends two of its kinds itself, through
`createMailer(env)` with `from = MAIL_FROM`:

- `sign_in_code` `{ code, expiresInMinutes: 10 }`, from the auth library's send hook. The code is in the
  body, not the subject.
- `resume_link` `{ resumeUrl, destinationName, expiresInHours }`, from the "Email me a link" control;
  `expiresInHours` is the time left before the unpaid draft is deleted, capped at the schema's maximum.

The order emails (`payment_received`, `action_needed`, `filed`, `decision_ready`) are sent from the outbox;
the site's part is the URL contract in 3.7.

| Key | English |
|---|---|
| (none) | The site holds no email wording. |

---

## 7. Responsive behaviour, focus, keyboard, screen readers, motion

### 7.1 Layout system

The design responds to the width of `.dv-page` (a size container), not to the viewport, and the build keeps
that: `<body>` carries `dv-page`. The two reference widths are 390 and 1440. There are three thresholds, all
from the design CSS: the page goes "narrow" at a container width of 700 px or less (`dv-hide-narrow`,
`dv-show-narrow`, `dv-stack-narrow`, smaller display type, 16 px side padding); the stepper goes compact
when its own width is under 480 px; the gallery shows 1, 2, 3 or 4 cards at 560, 840 and 1080 px.

The UI squad has already turned the design's inline styles into classes and components
(`UI-DESIGN.md`, section 3). The site uses those and adds nothing that duplicates them. What each part of a
screen is built from:

| Part of a screen | Use (`@evisa/ui`) | Notes |
|---|---|---|
| Page frame | `PageShell`, `SiteHeader`, `Main` (`dv-main`, `--top-lg` on Confirmation), `SiteFooter` | |
| Two columns: content and aside | `Split`, `SplitMain` (`flex: 999 1 520px`), `SplitAside` (`flex: 1 1 320px`); `dv-split__aside--first` on Travelers (280 px, first in the DOM) | Two columns while both fit, otherwise the aside wraps |
| Centred single column | `Narrow` (640), `Narrow --lg` (880, My trips and fix) | |
| Boxes: aside summary, check form, review sections, order cards | `Card` with `dv-card--raised` | |
| Headings and text | `Heading` (`dv-h1` serif 32/38, `dv-h2` serif 24/30, `dv-h3` 18/26), `Text` (`dv-lead`, `dv-text-sm`, `dv-muted`, `dv-measure`) | Home H1 keeps `dv-display` |
| Vertical rhythm, rows | `Stack`, `Cluster`, `RowBetween`, `dv-gap-*` | |
| Back / Continue row | `Actions` (`dv-actions`) | At narrow the site adds `dv-actions--stack` (below) |
| Decorative image behind the apply header | `Backdrop` (`dv-backdrop`, image through `--dv-backdrop-image`) | The design images are not shipped. Release 1 renders `Backdrop` with no image unless image files are supplied; if they are, set the variable from a per-country class in `site.css`, not from a `style` attribute |
| Country facts, review rows | `DefinitionList variant="facts"` (`dv-facts`), `DefinitionList` (`dv-deflist`) | |
| Traveler list rows | `PersonPick` (`dv-pick`) with `Avatar` | Current row has the `brand-soft` background |
| Document tiles grid | `GridAuto` (`dv-grid-auto`) | |
| How it works | `Tiles` with `Avatar` numbers | |
| Questions | `Faq` (`dv-faq`) | |
| Remove-traveler dialog | `ModalDialog` | |
| Empty My trips | `EmptyState` | |

Classes the site still needs, requested from the UI squad (section 9, request 8):

| Class | Purpose | Behaviour |
|---|---|---|
| `dv-prose` | Help and legal text | Max-width 640, paragraph and list spacing, underlined links |
| `dv-dateparts` | Date control | Three controls on the control row of `dv-field`; widths 4.5em, flexible, 6em |
| `dv-country` | Country page arrangement | Grid: `minmax(0, 1fr) 320px` at wide, aside in column 2 spanning both rows; one column when narrow, in DOM order |
| `dv-only-wide`, `dv-only-narrow` | Show a block at one width only | `display: none` when the page container is narrow / not narrow |
| `dv-actions--stack` | Buttons at 390 | Column-reverse and full-width when narrow, so the primary button is on top |
| `dv-sticky` | Aside at 1440 | `position: sticky; inset-block-start: var(--space-6)`; off when narrow |

No `style` attribute is shipped. Dynamic values (progress, stagger index) are set as CSS custom properties
from script (`style.setProperty`) or by `:nth-child` rules. Layout uses logical properties only
(`margin-inline`, `padding-block`, `inset-inline-start`, `text-align: start`); a lint rule for physical
properties is welcome but not required for release 1.

### 7.2 Per-screen behaviour at 390 and 1440

| Screen | 1440 | 390 |
|---|---|---|
| Header | Brand, three links, spacer, My trips button | Brand, My trips button, menu button. The menu is the `details` element shipped in `SiteHeader`: a panel under the header with the three links, each a full-width row at least 44 px tall. No design exists for it; the reviewer checks it against the header's own styles |
| Footer | Company block left, link column right | Stacked: company block, then links in one column |
| Home | Hero: text left, check form panel right. Gallery: 4 cards visible, dots when more. How it works: three columns. Two fees: text left, example panel right | Hero text, then the check form full width. Gallery: one card with the next one peeking, swipe, dots. Steps stacked. Example panel under the text. Display type 32/38 |
| Country | Main column plus a 320 aside (fees, start, official link); aside is sticky under the header | Requirement notice, H1, summary, facts in two columns, then the aside (fees, start button, official link), then Who needs it, What you need, Questions. Implemented with `dv-country`: three children in DOM order (top block, aside, rest); a two-column grid at wide where the aside takes the second column across both rows, one column when narrow |
| Pricing | Cards in a grid, three across | One card per row |
| Help, legal | One 640 column | Same, 16 px padding |
| Apply: Trip, Documents | Stepper with labels; form column plus aside (summary, save status, resume link, sign out); two-column field grid | Compact stepper line; save status line directly under it; one-column fields; aside wraps under the actions; buttons full width, primary on top |
| Apply: Travelers | Traveler list in a 280 left column, form on the right | Traveler list first, full width, then heading and form. Save status under the stepper |
| Apply: Review | Sections in the main column, summary in the aside | Summary rendered in the main column above Payment; aside copy hidden; `dl` rows stacked |
| Pay return, confirmation, sign-in | One centred 640 column | Same, full width; confirmation buttons stacked (`dv-stack-narrow`) |
| My trips, fix | One centred 880 column; traveler rows on one line (name, badge, link) | Traveler rows wrap: name and badge on one line, link below |

The country page row above changes the DOM order compared with `Country.dc.html` (aside after the facts
instead of last) so that fees and the start button are not at the bottom of a long phone page. At 1440 the
result looks the same as the design. On this page `.dv-screen` is the `dv-country` grid itself.

`SaveStatus` is rendered twice from the same state: in the aside (`dv-only-wide`) and as a compact line
directly under the stepper (`dv-only-narrow`). Only one is displayed at a time, so only one is exposed to
assistive technology. The resume and exit controls exist once, in the aside.

General rules at both widths: no horizontal scrolling at 320 px and up (the gallery track is the one
intended horizontal scroller); text reflows at 200% zoom; every control is at least `--tap-min` (44 px) tall,
`--control-height` (48 px) for inputs and primary buttons; hover effects only inside
`@media (hover: hover) and (pointer: fine)` as in the design CSS; inputs use 16 px text so iOS does not zoom.

### 7.3 Focus

- A "Skip to main content" link is the first focusable element on every page; `<main id="main" tabindex="-1">`.
- **After a navigation inside `/apply`, `/sign-in`, `/trips`**: focus goes to the page's H1
  (`tabindex="-1"`, no visible outline on the heading itself is acceptable, but the browser's caret position
  must follow). `FocusHeading` does this on load when the navigation came from the same origin. On a first
  visit from outside, focus is left alone.
- **When a page reloads with something to report**, focus goes to that instead of the H1, in this priority:
  error summary; a returned-from-payment notice; a success notice (`trips.sent`, `travelers.removed`).
- **In-page changes**: opening the remove dialog moves focus to its title and returns it to the Remove
  button on close; the scan confirm panel takes focus on its heading; after "Use these details" focus goes
  to the first empty field; after an upload finishes focus is on the tile's Replace button; a conflict
  message does not steal focus.
- The focus ring is the design's (`--focus`), never removed, visible on every interactive element including
  the gallery track, cards, step links and checkboxes.

Focus order per screen (it equals DOM order everywhere):

| Screen | Order |
|---|---|
| Any page | Skip link, brand, nav links (or menu button at 390), My trips, then main, then footer links |
| Home | Check form: destination, passport, day, month, year, travelers, submit. Search field. Gallery track (one stop, arrow keys scroll), each visible card link, dots. Refund link. |
| Country | Breadcrumb link, requirement notice links, product select if any, Start application, official link, questions (each `summary`), links inside open answers |
| Trip | Stepper links (done steps only), email, change-destination link, visa, arrival (3 stops), departure (3 stops), config trip fields, Back is absent on this step, Continue, then aside: resume button, Sign out |
| Travelers | Stepper, traveler links, each Remove, Add a traveler, privacy link in the notice, scan buttons, form fields in section order, Back, Continue, resume button, Sign out |
| Documents | Stepper, privacy link, per traveler per tile: its buttons, Back, Continue, aside controls |
| Review | Stepper, each Edit link in page order, each declaration checkbox, the three policy links, Back, pay button, refund link |
| Pay return | Check now / Check again link, support address |
| Confirmation | Track this order |
| Sign in | Email, Send me a code. Code page: Use another email, code, Sign in, Send a new code |
| My trips | Sign out, action notice links, then per order: fix links, download buttons |
| Fix | Back link, each requested item in order, support address, Send to our team |

### 7.4 Keyboard

Everything works with Tab, Shift+Tab, Enter and Space, plus:

| Element | Keys |
|---|---|
| Header menu (390) | Native `details`/`summary`: Enter or Space toggles; the links follow in tab order |
| Gallery track | Focusable region; Left and Right scroll by one card (reversed in RTL); dots are buttons |
| Questions | Native `details`/`summary`: Enter or Space toggles |
| Selects | Native |
| Date parts | Tab moves between the three parts; no auto-advance between parts (auto-advance traps correction) |
| Address combobox (when on) | Down and Up move through suggestions, Enter selects, Escape closes, typing continues to filter; Tab leaves and keeps the typed text |
| File buttons | Each is a `label` wrapping a visually hidden input; the input takes focus and the label shows the ring (`:focus-within`); Enter or Space opens the picker |
| Drop target | Drag and drop is an addition at 1440; the Choose a file button is always there |
| Remove dialog | Native `dialog.showModal()`: focus is trapped, Escape cancels |
| Code field | One input; paste of 6 digits works; Enter submits |
| Continue with errors | Focus lands on the error summary; each entry is a link to its field |

No keyboard shortcut is added. No control depends on hover, drag or a multi-finger gesture.

### 7.5 Screen readers

Applies everywhere:

- One `h1` per page; headings do not skip levels. Landmarks: `header`, `nav` (labelled Main, Footer,
  Breadcrumb, Application progress), `main`, `aside` (labelled), `footer`.
- `<html lang="en" dir="ltr">`. Hebrew text inside an English page (street names) carries `lang="he"`.
- Icons are `aria-hidden`. Status is never carried by colour or icon alone: badges have text, `dv-msg` has
  text, timeline items carry a visually hidden state word (`tl.state.*`) before the title.
- Prices are read as written; the multiplication sign is the character `×` with spaces. Amounts use
  `font-variant-numeric: tabular-nums`.
- Live regions are few and deliberate: per-field errors and upload refusals (`role="alert"`), the error
  summary (`role="alert"`), save failures and recoveries, requirement notice, search-no-result, resume-email
  result, upload progress milestones (`role="status"`). Routine saves are silent (4.8).
- `autocomplete` is set where it helps the person ordering (`email`, `one-time-code`, `tel` on the first
  traveler) and `off` on passport fields.

Per screen:

| Screen | Notes |
|---|---|
| Header | The menu `summary` is named `header.menu.open`; its expanded state is announced natively. The current page link has `aria-current="page"` |
| Home | Gallery region is labelled `home.gallery.label`; hidden cards (search filter) use the `hidden` attribute; the dot for the current position has `aria-current="true"`; card images are decorative (`alt=""`). Each card is one link whose accessible name is the country and visa name; the fees inside are read as a description list after it |
| Country | Requirement notice is `role="status"` so it is read when it appears after load. The official link's text names the government; it never says only "here". The fee block is a `dl`; sub-lines are inside the `dt` |
| Apply shell | Stepper: `nav` labelled, `ol`, current item `aria-current="step"`, done items read as `apply.step.done`; the compact line is the only step text at 390 and is not `aria-hidden` |
| Trip | The apply-window message is tied to the arrival group with `aria-describedby` and announced (`role="status"`) when it changes |
| Travelers | The traveler list is a `nav`-less `aside` with a list; the current row has `aria-current="true"`; each Remove button's name includes the traveler (`travelers.remove.aria`). The traveler `fieldset` legend names the person, so every field is read in that context. Section headings are real headings. The collection notice is plain content, read in order before the form |
| Scan | State changes are announced through one `role="status"` region ("Uploading the photo…", "Reading the passport…"); the confirm panel takes focus; values in the confirm list are read label then value; "Replaces what you typed" and "Check this one carefully" are text in the same row |
| Documents | Each tile is a `group` labelled by its title plus the traveler's name; Replace buttons carry `upload.replace.aria`; progress has `role="progressbar"` with `aria-valuenow`; done and error messages are text |
| Review | Each Edit link's name includes its section (`review.edit.aria`); passport numbers are read character by character only if the screen reader chooses so (no `aria-label` rewriting); declarations are native checkboxes in two labelled groups (`role="group"` with the H3 as label); the pay button's name includes the amount; the redirect notice precedes the button in reading order |
| Pay return | Title and body in a `role="status"` region; the automatic refresh is announced by the body text ("This page checks again by itself") and a manual link is present |
| Confirmation | Timeline is an `ol`; the order number is plain text in `dv-data` |
| Sign in | Errors are tied to the field; the code page states the email address in text |
| My trips | Each order is an `article` labelled by its H2 and has `id` = order number for deep links; action notices come before the list and are `role="status"`; the download control is a button inside a form with the name `trips.download.aria` |
| Fix | The agent's message is a `blockquote` with a heading; each requested item is the same control as in the apply flow |

A manual pass with VoiceOver (iOS Safari) and TalkBack (Chrome) at 390, and NVDA (Firefox) at 1440, is part
of the launch checklist in the plan; the automated axe run covers every screen at both widths.

### 7.6 Motion

The design's motion is CSS. It is already in `bundle.css` and is not re-implemented:

| Motion | Where | Mechanism | Timing |
|---|---|---|---|
| Press | Buttons, cards | `:active` scale via `transform` | `--duration-press` 140 ms, `--ease-out` |
| Colour and border changes | Buttons, inputs, tiles, cards on hover and focus | `transition` | `--duration-fast` 160 ms |
| Stepper connector fill | `.dv-step::after` scales from the start edge when a step becomes done or current | `transition: transform` | `--duration-screen-in` 280 ms |
| Stepper dot colour | `.dv-step__dot` | `transition` | `--duration-base` 220 ms |
| Progress bar | `.dv-progress__bar` | `transform: scaleX(var(--value))` | `--duration-base`, linear |
| Spinner | `.dv-spinner` | `dv-spin` keyframes | 700 ms loop |
| Screen change | The element with `.dv-screen`; header, stepper and footer hold still | Cross-document view transition (`@view-transition { navigation: auto }`): old screen fades out, new one fades and slides in | out 180 ms, in 280 ms |
| Direction of the slide | Forward in the apply flow slides from the end side, back from the start side, anything else rises 8 px | `data-nav="forward" \| "back"` on `<html>` sets `--dv-shift-x` / `--dv-shift-y`; mirrored for `dir="rtl"` | |
| Reveal on scroll | Home and country sections with `.dv-reveal` | Opacity and 12 px rise, once; delay by `--i` × 50 ms, at most 6 items per group | `--duration-reveal` 500 ms |
| Gallery | `.dv-gallery__track` | CSS scroll snap; dots animate with `transition` | |

What the build adds is one small static script, `public/dv-nav.js`, loaded in `<head>` with
`blocking="render"` and no inline code. It does three things and no animation:

1. adds `dv-js` to `<html>` (the reveal styles only apply with it, so content is visible without script);
2. on `pagereveal`, when the navigation is between two steps of the same `/apply/[orderId]/`, compares the
   step order of the previous and current URL and sets `data-nav` to `forward` or `back`; removes it when the
   transition finishes;
3. observes `.dv-reveal` elements with one `IntersectionObserver` and adds `is-visible` once.

Rules:

- `.dv-screen` is on exactly one element per page: the main content column. The stepper and aside are
  outside it, so they hold still during a step change. This is why step changes must be document
  navigations (1.3); a client-side route change would not run the transition.
- Browsers without cross-document view transitions change screens instantly. That is acceptable; nothing is
  polyfilled.
- No animation library, no JavaScript-driven animation, no parallax, no autoplaying movement, no animated
  numbers on prices, no attention-seeking pulses on buttons.
- Motion is never the only signal: a saved state has text, an error has text.

**Reduced motion** (`prefers-reduced-motion: reduce`), as the design CSS already defines and the build must
not undo: slides and rises are removed (shift variables are zero) and the screen change is a short fade;
press scale is off; reveals become a 220 ms fade with no stagger; stepper, progress and gallery dots change
without transition; the spinner becomes a slow opacity pulse. In addition the site: scrolls the gallery with
`behavior: 'auto'`; never uses smooth scrolling for focus moves; keeps the pay-return refresh (it is not
motion).

---

## 8. Acceptance checklists

A reviewer ticks these per screen at 390 and 1440. "No axe violations" means the Playwright axe run reports
none of impact serious or critical on that screen in that state.

### 8.1 Every page

- [ ] Header and footer present; footer shows the tagline, the private-company line and the company details line.
- [ ] The words "government" and "official" never describe this site; no flag, crest or portal styling.
- [ ] Every string comes from the messages module or from config; no literal copy in components.
- [ ] No `style` attribute in the rendered HTML; no Tailwind classes.
- [ ] No horizontal scroll at 390 or at 320; readable at 200% zoom.
- [ ] Skip link works; one `h1`; headings in order; landmarks labelled.
- [ ] Every interactive element shows the focus ring and is at least 44 px tall.
- [ ] With reduced motion set, nothing slides or scales.
- [ ] No passport-grade value in the URL, in cookies, in web storage, in the page's console output or in any request other than the save and upload calls.
- [ ] No countdown, timer, stock or visitor counter, or pre-ticked box anywhere.
- [ ] No axe violations.

### 8.2 Home

- [ ] Hero states that this is a private company and that the government decides.
- [ ] Check form has Destination, Passport, Arrival date (three parts), Travelers; submitting lands on the country page with the notice.
- [ ] Coming-soon destinations are marked in the select and on their cards and show no price.
- [ ] Each Live card shows two fee rows in shekels, never one merged price.
- [ ] Search filters cards; no match shows the status line; clearing restores all.
- [ ] Gallery scrolls by touch and by arrow keys; dots match the position; works in reduced motion.
- [ ] "How it works" step 3 speaks of signing in to download, not of an emailed document.
- [ ] The "Two fees" example shows both rows, the total, the rate footnote and the refund link.

### 8.3 Country page

- [ ] Offered and Live: summary, private-company line, four facts, requirements, questions, fees for one traveler, Start application, apply-by line, official link.
- [ ] The first question is "Is this the official government site?" and is open by default.
- [ ] Government fee row shows shekels with the original-currency amount under it; a zero fee shows ₪0.00 with the no-fee note.
- [ ] Rate footnote present when the fee currency is not ILS.
- [ ] `?arrive=` inside the window shows the success notice with the apply-by date.
- [ ] A date before the window shows the opening date and keeps the start button.
- [ ] A date past the last safe day shows the too-late notice, hides the start button and offers the official link.
- [ ] "Another country" passport shows the not-served notice and hides the start button.
- [ ] Draft country: `noindex`, no start button in production, the not-open notice.
- [ ] Coming soon (Tanzania, India): "coming soon" H1, notice, official-site button, no price, no form, no email field; indexable.
- [ ] Canonical URL has no query string; FAQ and breadcrumb structured data validate.
- [ ] At 390 the fees and start button come before the long text.

### 8.4 Pricing, help, legal

- [ ] Pricing lists every Live country with two fee rows, the total and both links; others listed without numbers.
- [ ] Pricing rules mention the single shekel charge, the rate, fee changes, applying yourself and the refund policy.
- [ ] Help shows the support address, working days and hours, and the "do not email passport details" line.
- [ ] Every public page of `@evisa/legal` renders with its draft banner; an unknown or internal slug is a 404; no raw HTML passes through the Markdown renderer.

### 8.5 Trip

- [ ] Email is the first field, required to continue, with the hint that explains its use and the code.
- [ ] On `/apply/new` nothing is saved and the status line says so; pressing Continue creates the order, sends a 6-digit code and shows the code page; entering it opens Travelers.
- [ ] No Travelers, Documents or Review URL opens without a session for the order's email.
- [ ] A near-miss domain (`gmial.com`) shows the suggestion; it is never applied automatically.
- [ ] Destination is not editable; the link to start another application is present.
- [ ] Arrival message shows inside / too early / too late correctly for three test dates; too late blocks Continue.
- [ ] Departure before arrival, and a stay longer than the visa allows, produce their messages.
- [ ] Trip-level config fields appear after the dates, shared before "Only for {country}".
- [ ] On an existing order, leaving a field saves it; the status line goes Saving… then "Saved at HH:MM".
- [ ] Order summary shows two fee rows from the server quote; no fee is calculated in the browser (check the network panel: amounts arrive formatted from the server render).
- [ ] With JavaScript off, typing values and pressing Continue saves and validates on the server.
- [ ] "Email me a link to continue" sends the `resume_link` email and reports sent / too soon.
- [ ] After the order exists the email is shown as text and cannot be edited; Sign out is in the aside.

### 8.6 Travelers

- [ ] The data collection notice is directly under the heading, above the scan offer and the form, on every traveler view, with the privacy link.
- [ ] Sections appear in the order Passport details, Contact and home address, More about this traveler, Only for {country}; empty sections are absent.
- [ ] Sex, Passport issue date and Issuing authority are in Passport details at the positions in 3.2; Mobile number is first in Contact; Place of birth and Occupation are under "Only for {country}".
- [ ] Dates are three-part controls; an incomplete or impossible date shows its message and is not saved.
- [ ] No error appears while typing a first value; an error appears on leaving the field; it clears as soon as the value is fixed.
- [ ] Continue with errors shows the summary, moves focus to it, and each entry jumps to its field.
- [ ] Add a traveler creates one and opens it; the summary's fees change after the reload; the maximum replaces the button with the sentence.
- [ ] Remove asks for confirmation naming the traveler; the last traveler cannot be removed.
- [ ] The list shows "Complete", "N fields left" or "Not started", and "Child" where it applies.
- [ ] Continue goes to the next incomplete traveler (button says so) and to Documents only when all are complete.
- [ ] Two browsers on the same order: changing the same field in both produces the conflict message with both choices; changing different fields saves both without a message; nothing is overwritten silently.
- [ ] With the network blocked: "Not saved" appears and is announced, Continue is blocked, Try again works when the network is back.
- [ ] Scan: upload, reading state, confirm list, "Use these details" fills and saves; "Do not use them" fills nothing; an unreadable photo offers retry and typing; the form stays usable throughout.
- [ ] After a scan, issue date, issuing authority and place of birth are named as fields to type.
- [ ] With `PASSPORT_SCAN` off the offer is absent and the page is otherwise identical.
- [ ] Passport fields have `autocomplete="off"`; Latin fields are left-to-right.

### 8.7 Documents

- [ ] Tiles match the country config per traveler; Sri Lanka shows only the passport page with the "not sent to the government" line and the check-only lead.
- [ ] The storage notice shows the retention days from policy, not a bracketed placeholder.
- [ ] Empty, checking, uploading with progress, processing, done, browser-refused, server-rejected and failed states all render with the copy in 6.10.
- [ ] A dark test image is refused with the too-dark message; an oversized file and a wrong type are refused before upload.
- [ ] The done photo message does not claim the background or face position were checked.
- [ ] A passport page added by the scan shows as done with "Added when you scanned the passport."
- [ ] At 390 "Take a photo" opens the camera; at 1440 a file can be dropped on the tile.
- [ ] Continue is blocked while a required document is missing or an upload is running.
- [ ] After a reload no uploaded image is displayed, only the icon.

### 8.8 Review and pay

- [ ] No card number, expiry or security-code field exists on the page.
- [ ] Every answered field of the trip and of each traveler is shown, with an Edit link to the right place.
- [ ] Declarations come from the order's config, service statements first, then the government's with the intro; all unticked on load; no "select all".
- [ ] Morocco shows its government statements; a country without any shows no government group.
- [ ] The pay button reads "Continue to payment · ₪…" with the quoted total, and the redirect notice with the exact copy in 3.4 sits above it.
- [ ] The fee summary with both rows is above the pay button at 390 and in the aside at 1440; never both visible.
- [ ] Submitting with a box unticked shows the summary and the message under that box; nothing is charged or recorded.
- [ ] Submitting records consents, freezes the price, and then redirects to the gateway page with two fee lines per traveler.
- [ ] Returning from the payment page without paying shows the notice with focus on it.
- [ ] A changed total sends the traveler back with the new total before any charge.
- [ ] Too early shows the "You can pay from" notice instead of the button; too late and paused show theirs.
- [ ] The words "secure", "safe", "guaranteed" do not appear.

### 8.9 Payment return and confirmation

- [ ] The return page never marks an order paid; only the webhook does (verify by returning without the webhook: the pending state shows).
- [ ] Pending state refreshes by itself, offers "Check now", and after about 40 seconds becomes the slow state that says not to pay again and shows the order number.
- [ ] Once the webhook arrives the return page forwards to confirmation.
- [ ] Confirmation shows the order number, the receipt email, the four-step timeline, the two-row receipt in shekels with the rate line, and one "Track this order" button.
- [ ] No traveler name, passport number or date of birth on confirmation.
- [ ] The timeline says we email when filed and when a decision is ready; it does not say a document is emailed.
- [ ] After payment the four step URLs redirect to confirmation.
- [ ] The stub gateway routes answer 404 unless `PAYMENT_GATEWAY=stub`; the page is labelled as a test page and has no card fields.

### 8.10 Sign in

- [ ] Email then code; the code field accepts a pasted 6-digit code and offers the SMS/mail autofill hint (`one-time-code`).
- [ ] The response is the same whether or not the email has orders.
- [ ] Wrong, expired, too many attempts, resend and resend-too-soon each show their message; no timer is displayed.
- [ ] `next` accepts only `/trips…` and `/apply/…`; anything else falls back to `/trips`.
- [ ] The email address is not in the URL.

### 8.11 My trips

- [ ] Signed-out access redirects to sign-in and returns afterwards.
- [ ] Empty state names the signed-in email and links to destinations.
- [ ] A draft shows "Continue application" and its deletion date; it opens at the first incomplete step.
- [ ] Each paid order shows travelers with a text badge and a timeline whose items carry a hidden state word.
- [ ] An open info request shows the action notice at the top and the fix link on the traveler row.
- [ ] A filed order shows the date and the government reference.
- [ ] An approved order shows the download button; the downloaded file's hash equals the uploaded decision file's hash.
- [ ] A refused order shows the refusal notice, the refund sentence from policy and the download.
- [ ] A purged order shows the deletion sentence and no download.
- [ ] Another account cannot see the order or download the file (expect the no-access state or a 404).

### 8.12 Fix flow

- [ ] Opens only for the order's email; the action-needed email link lands here after sign-in.
- [ ] Shows the agent's message as plain text and exactly the requested fields and documents, nothing else.
- [ ] Each item saves or uploads with the same behaviour as in the apply flow and then shows "Done".
- [ ] "Send to our team" with open items lists them; with all done it resolves the request and returns to My trips with the thank-you notice.
- [ ] The application's badge changes from "Needs your action" to "Being checked" afterwards.
- [ ] A resolved request shows the already-sent message.

### 8.13 Decision email (review together with the emails squad)

- [ ] Subject and body do not state the outcome and attach nothing.
- [ ] The button opens `/sign-in?next=…` and, after the code, the order in My trips.
- [ ] The email explains why the document is not attached and carries the private-company footer.

---

## 9. Assumptions and requests to other squads

Written against the packages as they stood at the end of this work (`@evisa/ui`, `@evisa/payments`,
`@evisa/emails`, `@evisa/legal`, `@evisa/countries`, `@evisa/core` present; `@evisa/db` services partly
present). The coder copies this list into `docs/squads/traveler-frontend/ASSUMPTIONS.md` and keeps it
current.

| # | To | Request or assumption | Default if it does not arrive |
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

## 10. Open questions for Tal

None of these blocks the build. Each has the default the site is built with; changing one is a copy or
config change unless noted.

| # | Question | Default built | What changes if you decide otherwise |
|---|---|---|---|
| 1 | Travelers confirm their email with a 6-digit code at the end of step one, before entering passport details. Keep that, or let them go on unconfirmed? | Confirmed with a code. A mistyped address cannot then receive someone's passport details, and the receipt and decision emails are known to arrive | Skipping the code removes one step at the top of the flow but needs a second, device-only way into an order and accepts that risk; about two days of extra build and a lawyer's view |
| 2 | Someone wants to apply before the government's window opens. Take the order and file later, or make them wait? | They can fill in and save everything, but pay only from the opening date; no reminder is sent | Taking payment early needs a "we file on {date}" promise and a deadline rule in the back office |
| 3 | Past the last safe day, do we refuse the order or offer it at the traveler's risk? | Refused, with the official link | An "at your risk" order needs a declaration and a refund rule |
| 4 | Is a separate tick for each declaration acceptable, including each of Morocco's government statements? | Yes, every statement has its own box, nothing pre-ticked, no "select all" | One combined box is quicker but weaker evidence in a dispute; lawyer's call |
| 5 | Should the decision email say "approved" or "refused"? | No. It says a decision is ready and links to sign-in | Stating the outcome is friendlier for approvals; the file still stays behind sign-in |
| 6 | Do we show the government's reference number to the traveler? | Yes, in My trips after filing; not in emails | Hide it if you would rather travelers not contact the government directly |
| 7 | What do travelers see on a refusal about money? | The sentence generated from the placeholder refund rule (service fee kept, one free refiling if fixable) | Follows decision 4 automatically once the policy value changes |
| 8 | Maximum travelers per order? | 10, or the country's group limit if lower | A site constant and a service check |
| 9 | Do we ask who is placing the order (a name), for example a parent ordering for children only? | No. The order has an email only; the first traveler is the lead; the confirmation says "Thank you." | Adds one field on Trip and a name on the receipt; the accountant may require it for the invoice |
| 10 | Prices before VAT is settled: show "Prices include VAT where it applies"? | Yes, as one line under every fee block | Wording follows the accountant's answer (decision 1) |
| 11 | Coming-soon pages: add "tell me when it opens"? | No. No email capture on those pages | Needs a consent text and a mailing list; out of release 1 |
| 12 | Marketing emails opt-in at step one? | None. The email is used for the order only, and the hint says "No marketing" | Adding it later needs a separate unticked checkbox and the lawyer's wording |
| 13 | Working-hours wording on Help and in the filing promise (Sunday to Thursday, 09:00 to 17:00 Israel time)? | Taken from `POLICY.workWeek` | Policy change only |
| 14 | Is "Discovery Visas" allowed to appear as the sender and page title while it is a placeholder? | Yes, from `POLICY.brand`; nothing is indexed until a country is Live | Decision 7 replaces it everywhere at once |


## 11. Changes after review (`docs/reviews/site.md`)

### 11.1 B1: the order is created only after the code is verified

Choice: the reviewer's "better still" option, recorded as Q1 for Tal in ASSUMPTIONS.md. Before the code, the
site writes nothing to its database for the typed address: no `users` row, no order, no answers. The only
write is better-auth's hashed code row in `site_auth.verification`, and that happens after the rate limit.

Flow without a session (`src/actions/start.ts`, `src/lib/pendingStart.ts`, `app/sign-in/verify/route.ts`):

1. Origin check (Next's Server Action check), country live, validation with the country's rules, requirement
   not `too_late` / `not_served`. A refusal answers with the values in the POST response, as before.
2. `sendSignInCode`: the rate limits first (address, client IP, process ceiling, failed codes); refused:
   `country.start.limit`, nothing written. Then the code is created and mailed.
3. The trip-level answers (`tripOnly`: only keys of the Trip step's fields, never a traveler-level key) plus
   country, product and traveler count go into a sealed cookie `dv_site_pending_start`: AES-256-GCM, key
   derived from the auth secret, HttpOnly, SameSite=Lax, `Path=/sign-in`, 15 minutes. A sealed value over
   3 500 characters is refused (`country.start.tooLong`) rather than truncated. The browser cannot read or
   change it; a changed, foreign or expired value is ignored.
4. 303 to `/sign-in/code?next=/apply/new?country=…&product=…&n=…`.
5. `/sign-in/verify`: after the code is accepted, and only when `next` is that `/apply/new?…` path and the
   sealed start belongs to the address just verified, `createStartedOrder` runs (`ensureUser`,
   `createDraftOrder`, `saveTripAnswers`) and answers 303 to `/apply/[orderId]/travelers`. The cookie is
   cleared on every successful verify. If the order cannot be created, the traveler lands on `/apply/new`
   signed in with `trip.start.failed`; if the cookie expired, on `/apply/new` signed in (answers retyped).

With a session the order is created at once, as before. Unverified drafts can therefore never appear in
anyone's My trips. Cost: trip answers wait in a cookie for up to 15 minutes, and a traveler who takes longer
retypes them.

### 11.2 Rate limits (S1, S2)

`src/lib/ratelimit.ts`. The client IP is the `X-Forwarded-For` entry appended by the outermost trusted proxy:
`TRUSTED_PROXY_HOPS` (default 0). With 0 nothing a client sends is believed; Next.js keeps a client-supplied
header unchanged and does not expose the socket address to route handlers, so the per-IP limit is skipped and
the address limits plus a per-process ceiling (300 code emails an hour) apply; production logs a warning when
the variable is unset. The store prunes a key whenever it is read, sweeps expired keys at most every ten
minutes, and drops the oldest keys above 20 000. It is per process (ASSUMPTIONS, Q7). A refused request takes
no slot from the other rules. Failed codes (wrong or locked) count per address: 10 in 24 hours stop both
sending and checking codes for that address; tries while locked are not counted, so an attacker cannot extend
the owner's lockout. A code locked by better-auth stays "locked" until a new one is sent (N6).

### 11.3 Other fixes

- S3: the fix page sends only the requested answers plus what their rules read (`src/lib/fixAnswers.ts`);
  the passport number and date of birth are never sent, and start empty when requested. Its conflict reload
  is a separate action (`loadFixAnswersAction`) that recomputes the allowed keys on the server.
- S4: the step guard lets Review open when the dates are too late or the passport is not served; Review shows
  `review.late.*` or `check.notServed.*` with the official link and no pay button.
- S5: `app/apply/[orderId]/error.tsx` shows `error.apply.saved`.
- S6: uploads check `Content-Length` against the country's largest document before reading, and a body that
  cannot be parsed answers `size` instead of a 500.
- S7: copy says what the code does (documents prepared by a person; private storage, not "encrypted"; the
  photo's done message mentions brightness only when the browser check ran; the receipt "is being emailed").
- S8: production refuses to start (`instrumentation.ts`) without an https `SITE_URL`, a `DATABASE_URL` that
  is a non-owner, non-superuser member of `evisa_app`, and an auth secret; the auth pool has no owner fallback;
  the placeholder fee note shows whenever the fee or `POLICY.brand` is a placeholder, in every environment.
- S9: drop a file on a tile; a "Take a photo" button with `capture` on narrow screens.
- S10: the email hint renders its privacy link; a config label's own "(optional)" is not doubled.
- S11: `/files` keeps `Referrer-Policy: no-referrer`; HSTS is left out when `SITE_URL` is plain http (N13).
