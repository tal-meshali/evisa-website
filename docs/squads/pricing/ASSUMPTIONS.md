# Pricing squad: assumptions and questions for Tal

## Assumed (change on Tal's word)
1. **Urgent = we file first, nothing else.** The traveler opts in on Review; we add the urgent amount. The filing
   deadline / `filingPromiseHours` and the queue order are NOT changed yet, and the government's processing
   time is unaffected (the site says so). Needs Tal: see Q1.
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

## Questions for Tal
- **Q1. What does "urgent" promise?** A shorter filing promise (e.g. filed within N working hours instead of the
  country's `filingPromiseHours`)? Should urgent orders jump the queue / get their own deadline and badge in the
  back office? Is there a refund if we miss it?
- **Q2. Prices:** base fee per country, urgent amount, child tiers (under 2 free? under 12 half?), group tiers.
  Per traveler or per order for each country?
- **Q3. "Young age":** is it a discount, a surcharge (minors need more paperwork), or both by age band?
- **Q4.** Should the price page show the modifiers to travelers before they start (e.g. "children under 12 pay
  half")? Today only the review step and the receipt show them.
- **Q5.** Other modifications wanted next (e.g. weekend/holiday filing, promo codes, repeat customer)? Each is a
  small addition to the registry.
- **Q6.** Should agents be allowed to edit prices, or a separate "finance" role? (Now: admins only.)

## Requests to other squads
- Payments and compliance: the receipt and the `payment_received` email could list the service sub-lines
  (`order_lines.components`, `PriceSnapshotView.lines[].components`). Today they show one service line per
  traveler (correct, ground rule 2 holds) without the explanation.
- Back office: show "urgent" on the queue row / order overview once Q1 is answered (`price_snapshots.urgent`).
- Commander: CONTRACTS.md table list could add `service_price_rules`, `order_price_options`.
