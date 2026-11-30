# Auth follow-ups: design

Two of Tal's decisions: (1) the agent no longer signs a first-person statement on every by-hand filing step;
the traveler confirms their own details before paying. (6) Travelers can sign in with Google or Apple next to
the email code.

## Decision 1: the traveler confirms the details

### Back office
- Ground rule 3 is unchanged. CAPTCHA, terms, declarations, emailed links, one-time codes, review, final submit
  and portal payment are still done by a person. Each by-hand step is still ticked on its own, in order, from a
  staff session with a second factor.
- What went: the checkbox with a first-person statement ("I solved the CAPTCHA myself") on each by-hand step,
  and "I paid the government fee myself" on the payment form. A by-hand step now has one **Mark as done**
  button. For a zero amount, the payment form keeps its factual box ("The portal asked for no payment").
- The statement was only ever checked in the app's action (`tickStepAction`), never in `@evisa/db`, so the
  service did not change. `tickFilingStep` still reads `filing_steps.by_hand` and refuses a by-hand tick from
  anyone but a staff member with a second factor (`staff_required`, `mfa_required`). It also refuses a step that
  is not the current one (`step_out_of_order`). `markSubmitted` still refuses an untouched step
  (`step_not_ticked`) and a by-hand step ticked by something other than staff (`step_not_by_person`). The
  app's `stepIsByHand` helper existed only for the statement, so it was removed.
- The filing card on the application view gains a **Details** row: "Traveler confirmed details on <date>", or
  "…; some answers changed after that" when a later fix moved the answers, or "Not confirmed by the traveler"
  for orders paid before this change.

### Traveler site
- The Review step has a **Check your details** section above the declarations, with one unticked box:
  "I checked that every detail matches my passport and is correct. A mistake can lead the government to refuse
  or delay the visa." The text is in the messages module (`review.details.confirm`). It is a draft for the
  lawyer (ASSUMPTIONS).
- The page sends the order's **details revision** in a hidden field. The pay route does three things. It refuses
  without the box (`?e=details-missing`). It records the confirmation for that revision (`confirmDetails`),
  which refuses with `details_changed` if the answers moved since the page was drawn (`?e=details-changed`; the
  traveler checks and ticks again). It calls `startPayment(..., requireDetailsConfirmed: true)`, which re-checks
  the confirmation in the same transaction that freezes the price.

### Data (`@evisa/db`, migration 0008)
- `orders.details_revision` is a counter that a trigger moves on every change to the answers:
  - a new `trip_answers_version`;
  - an application inserted or deleted (traveler added or removed);
  - an application's `answers_version` changing (any traveler's answers, including the fix flow).
  The counter can never go back. A trigger, not service code, so no current or future path can change answers
  without moving it.
- The confirmation is a `consents` row: `declaration_key = 'details_accuracy'`, `version` = the revision,
  `text_sha256` = the hash of the sentence shown, plus the country and locale. It stores no answer values.
  `UNIQUE (order_id, declaration_key, version)` makes it idempotent. Consents are never deleted (grants), so the
  history of confirmations stays.
- Country declarations are unaffected: `completeness()` and `recordConsents` look only at the config's
  declaration keys.
- API: `getDetailsConfirmation` (owner or staff), `confirmDetails` (owner, unpaid only),
  `startPayment({ requireDetailsConfirmed })` (optional, so existing callers are unchanged),
  `ApplicationDetail.detailsConfirmation`, and the refusal codes `details_changed` and
  `details_not_confirmed`. The seed confirms before it pays, the way the site does.

## Decision 6: "Continue with Google / Apple"

### Which providers are on
`src/lib/sso.config.ts` is pure. Its one answer is used by the buttons, the callback route, the CSP and the
start-up check:
- **Google** is on when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- **Apple** is on when `APPLE_CLIENT_ID` (Services ID), `APPLE_TEAM_ID`, `APPLE_KEY_ID` and `APPLE_PRIVATE_KEY`
  are set. Apple's client secret is an ES256 JWT that the site signs with the key (`appleSecret.ts`, valid 150
  days). `auth()` rebuilds itself every 30 days so the secret never expires.
- **Test provider**: on only when `SSO_TEST_ISSUER` is a 127.0.0.1 or localhost URL and `NODE_ENV` is not
  production. It is better-auth's generic OAuth plugin pointed at `e2e/mock-oidc.ts`.
- With nothing set, no button shows and the callback answers 404. In production, a half-configured provider or
  `SSO_TEST_ISSUER` stops the server at start-up (`productionEnvProblems`).

### Flow
1. `/sign-in` and `/sign-in/code` show one form per provider, after the email form. The page shows them under
   "Or continue with an account you already have".
2. `POST /sign-in/sso` checks the Origin, looks up the provider from the form (a provider that is off goes back
   to `/sign-in`), and calls better-auth `signInSocial`:
   - `callbackURL` is `/sign-in/sso/done?next=…` and `errorCallbackURL` is `/sign-in?next=…`. `next` must pass
     `safeNext`: a relative `/trips…` or `/apply/…` path, otherwise it is dropped.
   - better-auth makes the state and the PKCE verifier and stores them server-side (the `verification` table),
     bound to a signed HttpOnly SameSite=Lax cookie. Google, Apple and the test provider all use S256 PKCE.
   - The route answers 303 to the provider only if that URL is on the provider's own origin.
3. `/api/auth/callback/[provider]` (GET and POST) is the only better-auth route mounted publicly, and only for a
   provider that is on. better-auth then:
   - checks the state against the stored record and the cookie;
   - exchanges the code with the verifier;
   - runs `user.validateUserInfo`;
   - links or creates the account, sets the session cookie, and redirects to the fixed callback URL.
   Apple's form POST is turned into a GET on the same path, so the Lax cookie is sent; Apple's origin is in
   `trustedOrigins`. An error before the flow's own error URL is known (a forged or expired state) goes to
   `/sign-in?error=…` (`onAPIError.errorURL`).
4. `/sign-in/sso/done` reads the session. If the session is missing or unverified, it goes back to
   `/sign-in?error=sso`. It clears the pending-email cookie. If the sealed **pending-start** cookie is there
   (path `/sign-in`, 15 minutes, from the Trip step), `next` is `/apply/new?…` and the session is less than
   10 minutes old, it creates the draft order (`createStartedOrder`) and opens the Travelers step. Review B1
   still holds: no order exists before sign-in succeeds. The order belongs to the address the provider proved;
   if the traveler typed a different one on the Trip step, the signed-in address wins.

### Who may sign in
- **Verified email only.** `ssoUserProblem` runs as better-auth's `user.validateUserInfo`. It refuses any
  `oauth` identity whose provider did not mark the email verified (`email_not_verified`), or which has no email
  (`email_missing`). It runs on every action: creating a user, linking to an existing one, and every later
  sign-in. A refusal creates nothing: no `site_auth.user`, no `users` row, no session. The sign-in page explains
  the refusal.
- **Linking.** `account.accountLinking` is on. Its trusted providers are exactly the providers that are on,
  `allowDifferentEmails: false`, and `requireLocalEmailVerified: true`. A verified Google or Apple address that
  matches an existing traveler account (made by the email code, so verified) is linked to it. Both sign-in
  methods then reach the same `site_auth.user`, and so the same `users` row and the same orders. A different
  address is never linked. An Apple "hide my email" relay address makes a separate account.
- The session is the same better-auth session as the email code's (`dv_site.session_token`, 30 days). The site
  maps the verified email to the service-layer user as before (`ensureUser`).

### The code lockout (review S2, Q6)
- With providers available, the per-address lockout (10 wrong codes in 24 hours) is kept, but it now blocks only
  the email code for that address: sending and checking codes.
- Provider sign-in never reads it. A stranger who burns an address's codes cannot keep its owner out.
- `sendSignInCode` now returns `locked`, not `limited`, for a locked address. The locked message on the code
  page and on the Trip step names the providers: "Too many wrong codes for this address. Sign in with Google or
  Apple instead, or try again later." With no provider configured, the old wording stays.
- The limit itself is unchanged. 10 per day still stops guessing a 6-digit code: at most 10 guesses per address
  per day, out of a million codes.

### CSP and redirects
- `form-action` is `'self'`, plus the payment gateway's origin when one is set, plus the origin of each provider
  that is on: `https://accounts.google.com`, `https://appleid.apple.com`, or the loopback mock in tests. Nothing
  else is added. `connect-src` and `script-src` are unchanged, because the provider pages are full-page
  navigations.
- The callback `next` stays same-origin: `safeNext` in the start, the done route and the error URL, and
  better-auth's own origin check on `callbackURL`/`errorCallbackURL`.

### Tests
- Unit tests (`src/lib/sso.config.test.ts`) cover:
  - provider gating by environment;
  - the test provider only on loopback and never in production;
  - the `form-action` origins;
  - production start-up problems;
  - verified-email-only on create, link and sign-in;
  - the linking options;
  - the Apple JWT (header, claims, signature, under six months).
- End-to-end tests (`e2e/sso.spec.ts`) run against `e2e/mock-oidc.ts` on 127.0.0.1:3990. The mock checks the
  client id, the exact redirect URI, PKCE S256, one-time codes and the client secret. The tests cover:
  - sign-in, with the CSP and the 404 for a provider that is off;
  - linking to an existing email-code account;
  - the pending-start order created only after the callback;
  - an unverified email refused, with nothing stored;
  - a code-locked address signing in with the provider;
  - a cross-site start refused, a hostile `next` dropped, and a forged state refused.
  Real Google and Apple are never contacted: the runner sets their variables to empty.
