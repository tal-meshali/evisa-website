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
