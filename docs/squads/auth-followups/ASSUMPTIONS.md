# Auth follow-ups: assumptions and things for Tal

## Needs Tal or the lawyer
1. **[LEGAL REVIEW] The details confirmation sentence** (`apps/site/src/messages/en.ts`, `review.details.*`):
   - Box: "I checked that every detail matches my passport and is correct. A mistake can lead the government to
     refuse or delay the visa."
   - Lead: "Compare every detail above with each traveler's passport. We file exactly what you entered here."
   - Error: "Tick this box to confirm your details are correct. We cannot take payment without it."
   The lawyer should check:
   - "my passport" when one person pays for several travelers ("our passports"?);
   - whether the sentence moves responsibility in a way the terms must also say;
   - the Hebrew version.
   The stored hash is of the English text shown. A change of wording gives a new hash on the next confirmation.
2. **Turning provider sign-in on.** The steps are in the final report and `apps/site/README.md`:
   - Google: an OAuth client.
   - Apple: a Services ID and a key, which need a paid Apple Developer account.
   - Both: the redirect URLs `<SITE_URL>/api/auth/callback/google` and `<SITE_URL>/api/auth/callback/apple`.
3. **Privacy notice.** Signing in with Google or Apple means the provider learns that the person uses the site,
   and the site receives a name and email from the provider. Only the email is used. The name is stored in
   `site_auth.user.name` by the auth library. The legal pages (`@evisa/legal`) do not mention this yet, and
   Google and Apple should be added to the sub-processor or "third parties" list if the lawyer thinks it is needed.
4. **Orders paid before this change** show "Not confirmed by the traveler" in the back office. Nothing else
   depends on it.

## Assumed while building
- The confirmation covers the answers (trip answers, every traveler's answers, the list of travelers). It does
  not cover documents: a new upload does not ask for a new confirmation, because the sentence is about the
  details. If documents should count too, add a trigger on `documents` in a later migration.
- Confirmations are taken only before payment (`confirmDetails` refuses `order_paid`). Answers changed later
  through an information request show "some answers changed after that" in the back office. The traveler is not
  asked to confirm again in the fix flow.
- The details box is never pre-ticked, even when the traveler already confirmed at the current revision. It is
  part of the pay form and is ticked on every attempt to pay.
- Linking trusts only the providers that are switched on, and only for the same address. Linking by hand
  (signed in, then "connect Google") is not built.
- In the apply flow the traveler may type one email on the Trip step and then sign in with a provider account
  that has another. The order goes to the provider's verified address, and the typed one is dropped. The code
  sent to the typed address simply expires.
- Google uses `prompt=select_account`, so a shared computer always asks which account to use.
- The test provider's button reads "Continue with Test sign-in". It appears only with `SSO_TEST_ISSUER` on a
  loopback address outside production.
- Better-auth stores provider access and refresh tokens in `site_auth.account`. The site never uses them. A
  later clean-up could drop them after sign-in, but the auth library has no switch for that.
- Brand guidelines: Google and Apple have rules for their buttons (logo, colours, wording). The buttons are plain
  secondary buttons with the text "Continue with Google" and "Continue with Apple". The design squad should
  bring them in line with those rules before launch. Apple in particular checks its button during review.

## Changes to other squads' files (small, additive)
- `packages/db`: migration `0008_details_confirmation.sql`; `schema.ts` (`orders.detailsRevision`);
  `services/details.ts` (new); `services/traveler.ts` (`startPayment` option); `services/backoffice.ts`
  (`ApplicationDetail.detailsConfirmation`); `errors.ts` (two refusal codes); `index.ts` (exports); `seed.ts`
  (confirms before paying); `details.test.ts` (new).
- `apps/backoffice`: `SubmissionTab.tsx`, `PaymentForm.tsx`, `FilingCard.tsx`, `orders/actions.ts`,
  `lib/services.ts` (`stepIsByHand` removed), `messages/en.ts`, `e2e/02-flows.spec.ts`, `README.md`;
  `docs/squads/back-office/ASSUMPTIONS.md`.
- `apps/site`: `auth.ts`, `signin.ts`, `env.check.ts`, the sign-in pages and send route, `actions/start.ts`,
  `proxy.ts`, the Review page and pay route, `messages/en.ts` and `messages/index.ts` (`formatListOr`), new
  routes and components, and the e2e runner and specs. In `e2e/security.spec.ts` a locked address is now
  reported as `e=locked` instead of `e=soon`. One added line in the pricing squad's `e2e/zz-pricing.spec.ts`
  ticks the details box before paying.
- `.env.example`: the provider variables.
