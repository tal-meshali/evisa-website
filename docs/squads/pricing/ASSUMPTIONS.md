# Pricing squad: assumptions and questions for Tal

## Assumed (change on Tal's word)
1. ~~Urgent = we file first, nothing else.~~ **Answered 2026-12-01:** urgent = filed on the government's urgent
   track (see "Round 2" below).
2. **Urgent is per order** (all travelers of the order or none). With a per-traveler base, a flat urgent amount
   is added per traveler; with a per-order base, once per order.
3. **Child age is counted on the arrival date** (same as the government child price); unknown date of birth or
   no arrival date = adult price. Tiers 1..21 years.
4. **Group discount** is per traveler, applies to every traveler once the order reaches the tier; discount only.
5. **Percent is of the base**, whole percent, -100..200; modifiers never compound. Rounding half away from zero.
6. **An admin-saved rule is never a placeholder** (even if the admin re-enters the sample amount). The "sample
   fee" note still shows everywhere while `POLICY.brand.placeholder` is true (brand not decided).
7. Until an admin saves a rule, the config's `fees.service` applies, marked placeholder. No migration of the
   config amounts into rules (so the history starts empty and the first save is version 1).
8. **Step-up window for saving = 15 minutes** (the back office's `STEP_UP_SECONDS`, as the Live/Draft switch);
   repeated in the service as `PRICING_STEP_UP_MAX_AGE_MS`.
9. A rule change applies to unpaid drafts on their next quote. A traveler on the review page when the price
   changes gets the existing "the total changed" notice at Pay.
10. Removing the urgent modifier while a draft had urgent chosen: the choice stays stored but is not priced or
    shown (re-adding urgent re-activates it on that draft). Acceptable while orders are short-lived.
11. VAT: amounts are VAT-inclusive as before (`POLICY.vat`); the rule does not split VAT.
12. Back office preview converts government fees only with `FX_RATES_JSON`; otherwise it shows them in their
    own currency (no fake rates in the back office).

## Round 2 (2026-12-01): assumed after Tal's answers
13. **Urgent track exists only where a source shows one.** Morocco: the portal's Processing select (Standard 72 /
    Express 24 working hours, local mock and capture), so `evisa-express` is the urgent track of `evisa-standard`.
    Vietnam: "No express option on the official site" (vietnam-evisa-family README). Sri Lanka: no express or
    priority option in the local mock. So only Morocco offers urgent. **Needs Tal:** confirm LK and VN.
14. **Urgent filing promise = `URGENT_TRACK_FILING_PROMISE_HOURS` = 4 working hours** after payment (or the
    country's own promise when shorter), in `packages/core/src/pricing.ts`. Placeholder. **Needs Tal.**
15. **Queue order:** urgent orders first only within the same filing deadline (exact instant); their shorter
    promise already moves them up. No separate urgent deadline column.
16. **No refund rule for urgent** (the government decides; we promise no date). The site never states a decision
    date for the urgent track (the Morocco product names no longer say "about 1 business day").
17. **Our urgent amount is optional**: urgent switches the government fee even with no admin surcharge. An urgent
    modifier on a country without an urgent track is never applied nor shown.
18. **Government child bands: unverified.** Only Sri Lanka has one: under 12 free, from `srilanka-eta-mock`
    (`CHILD_FREE_AGE = 12`, marked illustrative there); the Israeli adult fee is 0 too, so it changes no amount.
    Morocco and Vietnam: no source gives a child price, so none. `fieldsVerified` stays false everywhere.
    **Needs Tal:** the real child prices per country and product (and whether Morocco's Express has any).
19. Band ages count in completed years on the arrival date (same as our child modifier); unknown = adult.
20. `price_snapshots.urgent` changed meaning at 0009 (was "our surcharge applied", now "urgent track"); only dev
    data had it set before. Snapshots before 0009 have `product_code` NULL and count as standard.
21. Seed gains an 8th order (Morocco, urgent track, ready) at the end, so earlier order numbers are unchanged.

## Questions for Tal
- ~~Q1~~ answered (government urgent track). New: **Q1a** our filing promise on the urgent track (placeholder 4
  working hours); **Q1b** do Sri Lanka or Vietnam have an urgent/express track we missed; **Q1c** any refund if
  the government is slower than its urgent track.
- **Q7. Government child prices:** the real bands per country and product (Sri Lanka's under-12 band comes from
  an illustrative mock; Morocco and Vietnam have none recorded).
- **Q2. Prices:** base fee per country, urgent amount, child tiers (under 2 free? under 12 half?), group tiers.
  Per traveler or per order for each country?
- **Q3. "Young age":** is it a discount, a surcharge (minors need more paperwork), or both by age band?
- ~~Q4~~ answered: the pricing and country pages now show the adjustments.
- **Q5.** Other modifications wanted next (e.g. weekend/holiday filing, promo codes, repeat customer)? Each is a
  small addition to the registry.
- **Q6.** Should agents be allowed to edit prices, or a separate "finance" role? (Now: admins only.)

## Requests to other squads
- Payments and compliance: the receipt and the `payment_received` email could list the service sub-lines
  (`order_lines.components`, `PriceSnapshotView.lines[].components`). Today they show one service line per
  traveler (correct, ground rule 2 holds) without the explanation.
- ~~Back office: urgent badge~~ done in round 2 (queue, application header, submission tab).
- Payments and compliance: the receipt / `payment_received` email could name the urgent track and the government
  child band lines (`PriceSnapshotView.government`, `lines[].ageBand`).
- Commander: CONTRACTS.md could mention `Product.track/urgentProduct`, `GovernmentFee.ageBands`, migration 0009.
- Commander: CONTRACTS.md table list could add `service_price_rules`, `order_price_options`.
