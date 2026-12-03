# Pricing squad: design

Tal's decision: "I wish to have a platform to decide for each country and for each modification (urgent, young
age...)". The service fee is no longer a fixed number in the country config; an admin sets it per country in
the back office, with modifiers. The government fee is untouched (ground rule 2).

## 1. Model (core, `packages/core/src/pricing.ts`)
- **Rule** = `baseMinor` (integer ILS agorot, 0..₪100,000) charged `per` `traveler` or `order`, plus up to 12
  **modifiers**. Each modifier is a **flat** amount (agorot, may be negative where the kind allows) or a
  **percent** of the base (whole percent, -100..200).
- Kinds (registry `MODIFIER_DEFS`):

  | kind | applies when | sign | tiers | per-order base |
  |---|---|---|---|---|
  | `minor` | traveler's age on the **arrival date** < `underAge` (1..21) | either | yes, youngest fitting tier wins | no |
  | `group_size` | order has ≥ `minTravelers` (2..50) travelers | ≤ 0 (discount per traveler) | yes, highest tier reached wins | no |
  | `urgent` | the order opted in | ≥ 0 | no | yes (once per order) |

- **Stacking order (fixed, documented):** base → minor → group_size → urgent. Every percent is of the
  **base**, never of a running subtotal, so the order never changes amounts, only the order of sub-lines.
  Percent amounts are rounded to whole agorot, half away from zero, with exact integer (BigInt) arithmetic.
- **Never negative:** `validateServiceRule` checks every reachable combination (one tier or none of each kind)
  and refuses `negative_total` / `too_large`; `priceServiceUnit` still floors at zero with a `floor` sub-line.
- Unknown date of birth or no arrival date → priced as an adult (same rule as the government child price).
- **Fallback:** `serviceRuleFromConfig(config)` turns `fees.service` into a rule (`source: 'config'`,
  `placeholder` as the file says, no modifiers). No change to the countries schema was needed.
- **Quote:** `quoteOrder(config, { …, serviceRule?, urgent? })`. Government lines are built exactly as before.
  Each service line gets `components` (its explained sub-lines; they add up to the line). The quote carries
  `serviceRule { source, ruleId, version, per, urgentOffered, urgentApplied }` and `servicePlaceholder`
  (now the rule's placeholder flag). `urgent` is ignored (not priced) when the rule has no urgent modifier.
- Adding a kind: a Zod object in `PriceModifier`, an entry in `MODIFIER_DEFS`, an explanation in `explain()`,
  and messages in both apps (`fees.sub.*`, `pricing.mod.*`, `pricing.sub.*`).

## 2. Storage (db, `migrations/0006_pricing.sql`, `services/pricing.ts`)
- `service_price_rules`: one row per saved version (`country_code`, `version` consecutive from 1, `base_minor`,
  `per`, `modifiers jsonb`, `note`, `created_by` staff, `created_at`). Insert-only: grants revoked + trigger;
  a trigger also requires `version = max + 1`; `UNIQUE (country_code, version)`. The newest version is active.
- `order_price_options (order_id PK, urgent)`: the traveler's choice; a trigger refuses any change once the
  order is paid.
- `price_snapshots` gains `service_rule_id/version/source`, `service_placeholder`, `urgent` (CHECK: admin
  source ⇔ rule id; an admin rule is never a placeholder). `order_lines` gains `components jsonb` (CHECK:
  empty on government lines).
- **Immutability:** a trigger refuses any UPDATE of `price_snapshots` except setting `superseded_at` once;
  `order_lines` can no longer be updated at all. So a rule change can never alter an already-frozen or paid
  price; the paid order keeps its snapshot (lines, sub-lines, rule version). Unpaid drafts are quoted with the
  active rule; `startPayment` already refuses `price_changed` when the total moved since the review page.
- One `service_fee` order line per traveler is kept (the payment event, refunds, receipts and emails all work
  per traveler per kind); the modifiers live in that line's `components`, not in extra rows. This keeps
  ground rule 2 and the gateway contract unchanged.
- Services: `getServicePricing` (any actor, public prices), `listPricing` / `getPricingDetail` (staff),
  `saveServiceRule` (admin + second factor ≤ 15 min old = step-up; optimistic `expectedVersion`; advisory
  lock per country; writes `pricing.rule_saved` with changed field names and non-personal meta),
  `setOrderUrgent` / `getOrderPricingChoices` (owner, unpaid). `buildQuote` passes the active rule and the
  urgent choice to core; `freezeIn` stores rule id/version/source, placeholder, urgent and components.

## 3. Back office (`/pricing`, `/pricing/[code]`)
- Nav item "Pricing". List: base, modifiers, version or "sample price" badge per offered country.
- Country page: current rule; **preview calculator** (GET form: visa, number of travelers, ages on arrival,
  arrival date, urgent → a table with each traveler's government line and service line with sub-lines, and
  totals; uses core's quote, so it is exactly what a traveler would pay; government fees without a configured
  `FX_RATES_JSON` rate are shown in their own currency); **edit form** (admins only: base, per, urgent
  on/off + flat/percent, 3 child tiers, 3 group tiers, note); **version history** (who, when, reason).
- Save = server action: admin check, `mfaFresh` (15 min) else the shared step-up form (same as the
  Live/Draft switch); the service checks admin and step-up again. Agents view, never edit (no form; the
  action and service refuse). Only `dv-`/`bo-` classes and UI components; fieldsets with legends, labelled
  controls, errors tied to fields, `role=status`/`alert` notices; axe-checked in e2e.

## 4. Site
- `marketingFees` (home, country, pricing pages, /apply/new) is async and uses the active rule.
- Order pages use the service quote (active rule + urgent). `FeeView` gains `serviceSubLines` (summed per
  kind) and `placeholder` (from the quote, or from the frozen snapshot on the receipt). `Fees` lists the
  sub-lines inside the service fee row's note (no new CSS) and shows the "sample service fee" note while the
  rule is a placeholder or the brand is (`POLICY.brand.placeholder`). Pages no longer pass
  `config.fees.service.placeholder` (it would have kept the note after an admin set a real price).
- Review shows "How fast we file" (Standard / Urgent, plain POST form → `/apply/[id]/urgent`) only when the
  active rule has an urgent modifier; the server saves and Review re-quotes, so the shown total is the
  server's (the pay step's `shownTotalMinor` check still applies).
- Receipts: confirmation uses the frozen lines (`paidFees`) with their sub-lines; emails and the payments
  receipt still get one government and one service line per traveler (unchanged).

## 5. Round 2 (2026-12-01): government urgent track, government child bands, public adjustments
Tal's answers: (1) "urgent" = the visa is submitted on the government's urgent track, so its answer should arrive
earlier; (2) "some governments change the price according to children (cheaper)"; (3) show the adjustments.

### 5.1 Country config (additive schema change, `packages/countries/src/schema.ts`)
- `Product.track?: 'standard' | 'urgent'` (absent = standard) and `Product.urgentProduct?: string` on a standard
  product, naming the same visa on the government's urgent track. Refinements: the link must point to another
  product with `track: 'urgent'` serving the same nationalities; every urgent product is linked by exactly one
  standard product; at least one standard product. Pure helpers next to the schema (zod-only module, so client
  code can use them): `selectableProducts`, `standardProductOf`, `urgentProductOf`, `isUrgentTrack`.
- `GovernmentFee.ageBands?: [{ underAge 1..21, amount }]` (1..6 bands, distinct ages, each ≤ the adult amount,
  per-traveler fees only). The old `child` stays readable (deprecated; a fee may not set both);
  `governmentAgeBands(fee)` reads either, youngest first; `governmentAgeBandFor(fee, age)` = youngest band with
  `age < underAge`. Both new keys are public in the projection (allow-list updated, closed-list test updated).
- Configs: **MA v2** — `evisa-standard` links `urgentProduct: 'evisa-express'`, `evisa-express` is `track: 'urgent'`
  (the portal's Processing = Express); product names no longer carry day counts (no promised date). **LK v3** —
  `ageBands: [{ underAge: 12, amount: 0 }]` from the local mock (illustrative). VN has no express option
  (vietnam-evisa-family README) and LK none in the mock: no urgent choice there. Old versions moved to
  `configs/history/ma.v1.ts`, `lk.v2.ts`; `published.json` updated (MA v2 re-hashed with `--force` after the
  name change: no order was ever paid under it).

### 5.2 Core (`fees.ts`, `pricing.ts`)
- `resolveTrack(config, productCode, urgent?)` → the filed product, `track`, `standardProductCode`,
  `urgentProductCode`. `urgent` is ignored where the government has no urgent track; naming the urgent product
  is the same as urgent; `urgent: false` on an urgent product goes back to standard.
- `quoteOrder` prices the **filed** product: its government fee (and its bands) and `quote.productCode` = filed
  product; `quote.government = { track, standardProductCode, urgentProductCode }`. Our service rule's urgent
  modifier applies only when the order is on the urgent track (`serviceRule.urgentApplied`); it is optional.
- Government lines: age on arrival (`ageOnArrival` if given, else date of birth + arrival date; unknown = adult);
  a band line gets `child: true, ageBand: { underAge }`, amount `min(band, adult)` (never negative: amounts are
  non-negative integers by schema).
- ~~`URGENT_TRACK_FILING_PROMISE_HOURS = 4` and `filingPromiseHoursFor`~~ removed in round 3 (5.6).
- The service sub-line explanation reads "Urgent track" (was "Urgent filing").

### 5.3 Database (`migrations/0009_government_track.sql`, services)
- `orders.product_code` is always the product we file (the urgent product when urgent). The traveler's choice is
  still stored in `order_price_options.urgent`.
- `price_snapshots.product_code` (frozen product; NULL before 0009) and, from 0009 on, `urgent` = filed on the
  government's urgent track. `order_lines.age_band_under` (government lines only, CHECK). Both are covered by the
  existing immutability triggers.
- `setOrderUrgent` switches `orders.product_code` between the standard product and its `urgentProduct`
  (refuses `not_offered` where the government has none), drops any unpaid frozen price, logs
  `order.urgent_set { urgent, productCode }`. `getOrderPricingChoices` →
  `{ urgent, urgentOffered, standardProductCode, urgentProductCode, surcharge }`. `updateTrip` keeps the stored
  urgent choice when the product changes; `createDraftOrder` with an urgent product stores urgent.
- `freezeIn` syncs `orders.product_code` to the quote, stores product, track and bands. `markPaidFromPaymentEvent`
  pins the order to the snapshot's product and used the urgent filing promise for urgent orders (round 3: the country promise on both tracks, 5.6).
- `queryQueue`: `urgentTrack` per row (from the active snapshot) and the fileBy sort puts urgent orders first
  within the same filing deadline (round 3: urgent first, 5.6). `OrderOverview.urgentTrack` (from the pinned config's product).
- `PriceSnapshotView` gains `government { productCode, track }` and `lines[].ageBand`.
- Seed: one more order at the end (MA, ready, urgent track) so the numbers of the earlier seeded orders stay.

### 5.4 Site
- Product selects (country page, /apply/new, trip step, start action) list `selectableProducts` only; the trip
  step shows an urgent order's standard product in the select.
- Review: "Standard or urgent" card (`UrgentChoice`) only where the government has an urgent track. Copy: we file
  on the government's urgent track, at its higher urgent fee; the government usually answers sooner, but it
  decides (no promised date); plus our surcharge when the admin set one.
- Fees: the government row is labelled "Government fee, urgent track" on the urgent track and, when a child band
  applied, lists its own lines ("Government fee, child under 12"); the service row keeps its sub-lines.
- Confirmation: urgent-track copy for "filed" and "decision" (no date) and the urgent filing promise (round 3: the country promise; the decision line quotes the government's stated urgent time, 5.6).
- `/pricing` (per country: a fee card per standard product, then "What can change the price") and
  `/visa/[slug]` (same section): `lib/adjustments.ts` + `components/PriceAdjustments.tsx`. Two plain tables with
  captions and row headers (government fee per product and track with bands; our service fee with modifiers in
  plain words: "Children under 12: 50% less", "Urgent track: +₪50.00", "Groups of 4 or more: ₪10.00 less each").
  Our urgent amount is listed only where an urgent track exists. The sample-fee note logic is unchanged.
  Styling: `site-price-table` (site layer; `dv-table` is the unlayered back-office table and scrolls).

### 5.5 Back office
- `UrgentTrackBadge` ("Urgent track", clock icon) on the queue row (country cell) and the application header.
- Submission tab: an "Urgent track" notice naming the product to file; the assist sheet title is the urgent
  product and it carries an "choose the urgent (express) processing" notice; the payment step reads "Urgent
  track fee: MAD 1,100.00 …" (from the frozen lines).
- Pricing pages: the preview's visa select lists standard products; urgent switches the government line to the
  urgent product ("Filed as …"), or says the government has no urgent track; band lines are named. The admin
  form's urgent section is "our amount on the urgent track".

### 5.6 Round 3 (2026-12-01): the government's stated time, researched child prices, no refund for slowness
Tal: the urgent-track timing is "the time that the government states, for example in Morocco regular is 72 hours
and urgent is 24"; Sri Lanka and Vietnam have no urgent track; "you need to find it yourself" (child fees); no
refund if the government is slower than its urgent track.
- **Schema (additive):** `Product.governmentProcessing?: { amount, unit: hours|workingHours|days|workingDays,
  sourceUrl, checkedAt, note? }` and `GovernmentFee.childPricing?: { finding: bands|none|notStated, sourceUrl,
  checkedAt, note? }` (a refinement keeps `finding` and `ageBands` in agreement). Both public (allow-list +
  closed-list test). Adult `sourceUrl`/`checkedAt` stay on the fee; the child finding has its own source.
- **Configs:** MA v3 (72 / 24 working hours from the official conditions of use; child `notStated`), LK v4 (adult
  0 from the immigration.gov.lk 40-country notice; under 12 free from its Visa Fees page), VN v3 (3 working days
  from the Ministry of Public Security procedure page; single USD 25 `none`; multiple USD 50 with under-14 band USD
  25 from Circular 28/2026/TT-BTC). History ma.v2, lk.v3, vn.v2; published.json by `publish-hashes` (no --force).
  Product names keep no day counts.
- **Core:** the placeholder constant and `filingPromiseHoursFor` are gone. `orders.file_by` (promise and hard
  deadline) uses the country's `timing.filingPromiseHours` on both tracks.
- **DB:** `markPaidFromPaymentEvent` uses `config.timing` as is. Queue deadline sort: done last, then **urgent
  first**, then filing deadline (Tal: "urgent orders still sort first"; before, urgent only won ties).
  `QueueRow.governmentProcessing` and `OrderOverview.governmentProcessing` (pinned version, else latest config).
- **Site:** `lib/governmentTime.ts` words every mention as the government's statement ("The Moroccan government
  states about 24 working hours for urgent processing. The government decides."). Country page (below the facts,
  both tracks in one sentence), adjustments table (a "Government states about …" sub-line on each government row
  plus a note "Processing times are what the … government states, not our promise"), Review's urgent choice
  (each option's hint), confirmation (urgent decision line). No statement where no official source states one
  (Sri Lanka).
- **Back office:** `UrgentTrackBadge({ stated })` shows "Government states about 24 working hours" next to the
  badge (queue row, application header).
- **Refund line:** one sentence in the refund policy template (`packages/legal`, section "If the government
  refuses the application", which holds the refund-rule placeholders): "Urgent track: the government also decides
  how long it takes. If it takes longer than the time it states for its urgent track, no fee is refunded for
  that." Existing markers untouched; `policy.ts` untouched.
