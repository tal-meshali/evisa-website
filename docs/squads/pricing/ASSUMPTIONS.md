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
    priority option in the local mock. So only Morocco offers urgent. **Confirmed by Tal 2026-12-01:** Sri Lanka
    and Vietnam have no urgent track.
14. ~~Urgent filing promise = `URGENT_TRACK_FILING_PROMISE_HOURS` = 4 working hours.~~ **Answered 2026-12-01
    (round 3):** removed. Our filing deadline uses the country's filing promise on both tracks; the urgent track's
    timing is the time the government states (see 22).
15. ~~Queue order: urgent first only within the same filing deadline.~~ Round 3: open urgent orders sort first
    in the deadline sort (Tal: "urgent orders still sort first"), see 24.
16. **No refund rule for urgent** (the government decides; we promise no date). Round 3: Tal confirmed no refund when the government is slower than its urgent track (28). The site never states a decision
    date for the urgent track (the Morocco product names no longer say "about 1 business day").
17. **Our urgent amount is optional**: urgent switches the government fee even with no admin surcharge. An urgent
    modifier on a country without an urgent track is never applied nor shown.
18. ~~Government child bands: unverified.~~ Superseded by round 3 (25-27). Was: **Government child bands: unverified.** Only Sri Lanka has one: under 12 free, from `srilanka-eta-mock`
    (`CHILD_FREE_AGE = 12`, marked illustrative there); the Israeli adult fee is 0 too, so it changes no amount.
    Morocco and Vietnam: no source gives a child price, so none. `fieldsVerified` stays false everywhere.
    **Needs Tal:** the real child prices per country and product (and whether Morocco's Express has any).
19. Band ages count in completed years on the arrival date (same as our child modifier); unknown = adult.
20. `price_snapshots.urgent` changed meaning at 0009 (was "our surcharge applied", now "urgent track"); only dev
    data had it set before. Snapshots before 0009 have `product_code` NULL and count as standard.
21. Seed gains an 8th order (Morocco, urgent track, ready) at the end, so earlier order numbers are unchanged.

## Round 3 (2026-12-01): Tal's answers on timing, child fees, refunds; research by public browsing
Research method: WebSearch and WebFetch of public pages only (no form submitted, no portal automated, no log-in).
Direct curl to the portals is refused by this environment's proxy (403). The acces-maroc.ma and evisa.gov.vn home
pages are script-only and give no readable text, so the other official pages listed below were used.

22. **Government stated processing time** lives on each product (`Product.governmentProcessing`, with source and
    date) and is shown only as the government's statement ("The Moroccan government states about 24 working hours
    for urgent processing. The government decides."). Morocco: standard 72, express 24 "hours (working days in
    Morocco)", from the official conditions of use
    (https://www.acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf, read 2026-12-01), which
    matches Tal's 72/24. Stored as `workingHours` and shown as "about 72 working hours" because the source counts
    Moroccan working days. Vietnam: "within 03 working days" (Ministry of Public Security procedure page,
    https://e-services.mps.gov.vn/bocongan/bothutuc/tthc?matt=26277), on both products. Sri Lanka: no official
    page we reached states a time, so none is stored or shown.
23. **Our filing deadline** (`orders.file_by`) keeps the country's `filingPromiseHours` on both tracks.
24. **Queue:** in the deadline sort, open urgent orders come before every open standard order, even one with an
    earlier filing deadline (Tal: "urgent orders still sort first"). Overdue standard orders still show in the
    "Overdue" tile and the deadline cell. If Tal meant "first among the same deadline only", revert one line in
    `queryQueue`.
25. **Sri Lanka child fee:** under 12 free, per the Department of Immigration and Emigration "Visa Fees" page
    (https://www.immigration.gov.lk/pages_e.php?id=45, column "Children of any nationality under the age of 12
    years": Free), also eta.gov.lk Chart 01 and the Sri Lanka High Commission in Pakistan. Adult Israeli fee 0:
    immigration.gov.lk notice "Free Tourist Visas for Nationals of 40 Selected Countries" (Israel no. 16, from
    25.05.2026). Children are free either way, so no amount changes.
26. **Vietnam child fee:** Circular 28/2026/TT-BTC (in force 2026-04-01; en.baochinhphu.vn and
    english.luatvietnam.vn): single-entry visa USD 25, with no child discount (the under-14 rate is also USD 25);
    multiple-entry up to 90 days USD 50; item 2g "for under-14 persons (regardless of validity)" USD 25. So the
    multiple-entry e-visa has an under-14 band of USD 25. **Unverified on the portal:** the Ministry of Public
    Security e-visa procedure page lists only USD 25 / USD 50 with no age rule (and cites the older Circular
    25/2021), and evisa.gov.vn could not be read. Confirm at the first real multiple-entry filing for a child. If
    the portal charges USD 50, remove the band in a new VN version.
27. **Morocco child fee: not stated** (`childPricing.finding: 'notStated'`, no band). The official conditions of
    use state no age-based fee or exemption (only that minors under 18 enter with a parent or legal
    representative), and the portal's price table could not be read here. Adult fees MAD 770 / 1,100 stay as seen
    on the portal on 2026-11-27 (Tal's application; project memory note), also reported by Fragomen (not
    official); they were not re-read from an official page on 2026-12-01. **Needs Tal:** confirm on the portal
    payment page whether a child pays MAD 770 (then record `finding: 'none'` in a new MA version).
28. **No refund when the government is slower than its urgent track** (Tal). One plain sentence was added to the
    refund policy template (`packages/legal/src/pages/public.ts`, in the "If the government refuses the
    application" section, which holds the refund-rule placeholders). The pending-Tal and lawyer markers are
    untouched, and so is `packages/core/src/policy.ts`. The legal package belongs to Payments and compliance (see
    Requests).
29. `fieldsVerified` stays false everywhere (it is about form fields, not fees).
30. Orders paid under MA v2 (before the stated times existed) show the latest config's stated time in the back
    office and on the confirmation page: it is the government's statement, not a term of the order.

## Questions for Tal
- ~~Q1~~ answered (government urgent track). ~~Q1a, Q1b, Q1c~~ answered 2026-12-01 (round 3: the government's
  stated time, no urgent track in LK/VN, no refund for slowness).
- ~~Q7~~ researched (round 3, 25-27). Open: **Q7a** does a Moroccan child pay the adult eVisa fee (portal payment
  page)? **Q7b** does evisa.gov.vn charge USD 25 for an under-14 multiple-entry e-visa? **Q1d** queue order:
  urgent before every standard order (now), or only before same-deadline ones?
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
- Payments and compliance (round 3): one sentence was added to `packages/legal/src/pages/public.ts` (REFUNDS,
  "If the government refuses the application") on Tal's instruction, with an assertion in `legal.test.ts`. Please
  review the wording with the lawyer.
- Commander (round 3): `schema.ts` gained `Product.governmentProcessing` and `GovernmentFee.childPricing`
  (additive); CONTRACTS.md could mention them.
