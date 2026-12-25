# @evisa/site

The traveler site of the eVisa service: a private agency that checks traveler details, takes payment and has
a person file the eVisa on the government portal by hand. Next.js 16 App Router, React 19, port 3000.
The build specification is `docs/squads/traveler-frontend/DESIGN.md`; assumptions and gaps are in
`docs/squads/traveler-frontend/ASSUMPTIONS.md`; build progress in `PROGRESS.md` next to them.

## Run

```sh
# repo root .env holds DATABASE_URL (app role), DATABASE_ADMIN_URL (owner) and the dev keys
pnpm --filter @evisa/db migrate && pnpm --filter @evisa/db seed     # once, fake data only
cd apps/site
NODE_ENV=development pnpm dev                # http://localhost:3000 (Turbopack)
pnpm typecheck
pnpm test                                    # Vitest: messages, sections, validation messages, FormRenderer
pnpm build                                   # production build
pnpm test:e2e                                # Playwright, see below; stop any server on port 3000 first
```

`next.config.ts` loads the repo-root `.env` (values already set win) and makes relative data directories
(`FILE_STORE_DIR`, `PAYMENT_STUB_STORE_DIR`, `MAIL_OUTBOX_DIR`) relative to the repo root.

Sign in locally with any seeded address (`traveler1@example.test` … `traveler7@example.test`) or a new one; the
code arrives as a file in `.data/outbox/*.eml` (file mailer, development only).

## Environment

| Variable | Meaning |
|---|---|
| `SITE_URL` | Public origin, e.g. `http://localhost:3000`. POST handlers refuse any other `Origin`; emails may link only here. Production refuses to start unless it is https |
| `DATABASE_URL` | Application role (member of `evisa_app`); used by the service layer and by better-auth (schema `site_auth`). Production refuses to start without it, or when it is a superuser or the tables' owner (`instrumentation.ts`) |
| `ANSWERS_MASTER_KEY`, `PASSPORT_HMAC_KEY`, `FILE_LINK_SIGNING_KEY`, `FILE_STORE_DIR` | Same values as the back office (see `packages/db/README.md`) |
| `SITE_AUTH_SECRET` | better-auth secret; required in production |
| `PAYMENT_GATEWAY`, `PAYMENT_WEBHOOK_SECRET`, `PAYMENT_STUB_STORE_DIR`, `PAYMENT_STUB_CHECKOUT_URL` | `@evisa/payments`; only `stub` exists |
| `PAYMENT_GATEWAY_ORIGIN` | Added to the CSP `form-action` once a real gateway exists |
| `MAIL_TRANSPORT`, `MAIL_OUTBOX_DIR`, `MAIL_FROM` | `@evisa/emails` dev transports (development/test only) |
| `FX_RATES_JSON` | `[{"from":"USD","to":"ILS","rate":"3.70","source":"…","asOf":"YYYY-MM-DD"}]`. Outside production, missing currencies use rates labelled "FAKE development rate". Production has no fallback |
| `JOBS_SECRET` | Enables `POST /api/jobs/outbox` (Bearer) for a scheduler that sends the order emails |
| `TRUSTED_PROXY_HOPS` | Number of proxies in front of the site that append to `X-Forwarded-For` (default 0: no client address is believed and the per-IP limit is off). Set it in production |
| `RATE_LIMIT_EMAIL`, `RATE_LIMIT_IP`, `RATE_LIMIT_GLOBAL`, `RATE_LIMIT_CODE_FAILURES` | Change the limits outside production (tests): 5 code emails per address and 10 per IP per hour, 300 per process per hour, 10 failed codes per address per 24 hours |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | "Continue with Google" (Tal's decision 6). On only when both are set; otherwise the button is hidden and `/api/auth/callback/google` answers 404. Register the redirect URL `<SITE_URL>/api/auth/callback/google` |
| `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | "Continue with Apple". `APPLE_CLIENT_ID` is the Services ID; the key is a "Sign in with Apple" key (.p8 PEM text, `\n` escapes allowed). The site signs Apple's client secret itself (`src/lib/appleSecret.ts`, renewed every 30 days). Return URL `<SITE_URL>/api/auth/callback/apple`. On only when all four are set |
| `SSO_TEST_ISSUER`, `SSO_TEST_CLIENT_ID`, `SSO_TEST_CLIENT_SECRET` | Tests only: the local mock provider (`e2e/mock-oidc.ts`). Accepted only for a 127.0.0.1/localhost URL outside production; production refuses to start with it |

Provider sign-in (`src/lib/sso.config.ts`, DESIGN in `docs/squads/auth-followups/DESIGN.md`): the email code stays as
the fallback; only a provider-verified email is accepted and it is linked to the traveler account with the same
address; the code lockout blocks the email code only, never the providers; the CSP `form-action` lists only the
providers that are on. Half-configured providers stop production at start-up (`productionEnvProblems`).

## Structure

```
app/                       routes (DESIGN 1.2); every POST handler checks Origin and the session
  apply/new                step one before an order exists (form action = src/actions/start.ts); no database
                           write before the code: the order is created in sign-in/verify (DESIGN 11.1)
  apply/[orderId]/…        trip, travelers, documents, review, pay (POST), pay/return, confirmation
  api/payments/webhook     gateway event -> markPaidFromPaymentEvent (400 / 200 / 500, see below)
  stub-gateway/…           the payments package's fake page; 404 unless stub + not live + NODE_ENV dev/test
  sign-in, sign-in/code    email code (better-auth email OTP); sign-in/send, sign-in/verify, sign-out (POST)
  sign-in/sso (POST)       "Continue with Google / Apple": 303 to the provider (PKCE, server-side state)
  api/auth/callback/[p]    the only better-auth route mounted; 404 for a provider that is off
  sign-in/sso/done         after the provider: creates the Trip step's order from the pending start (B1)
  trips                    My trips; trips/[orderNo]/fix/[requestId] (+ send, upload); decisions/[id]/download
  files/[token]            serves a 60-second signed decision link
  legal/[doc]              @evisa/legal pages (isPublicLegalSlug, react-markdown without raw HTML, draft banner)
proxy.ts                   per-request nonce CSP (no 'unsafe-inline' for scripts or styles)
src/messages/              en.ts (every traveler-facing string) and index.ts (t, plural, dates, money)
src/lib/                   server-only: data (Db + resolver), session/auth/signin, order guards, fx, fees,
                           outbox worker, mail, gateway, upload, ratelimit; client-safe: sections, issues
src/components/            FormRenderer (config-driven), DocumentTile, FlushForm, SaveStatus, …
src/actions/               Server Actions: save answers, reload answers, product, resume email, start
e2e/                       Playwright specs and the runner
```

Rules the code keeps (CONTRACTS ground rules): the footer says it is not a government site on every page; every
price is `FeeSummary` with two fee lines from a server quote; passport values never enter a URL, browser storage,
a log line or an email; only the public projection of a country config reaches a client component.

## Service-layer wiring

- `src/lib/data.ts`: one `Db` per process from `createDbFromEnv`, resolver `versionedCountries`
  (`devCountries(versionedCountries)` outside production, so unverified configs can be Live locally).
- Actor: the better-auth session proves an email; `ensureUser` maps it to `users.id`;
  `{ kind: 'traveler', id }` goes to every call. Someone else's order is `not_found` and renders the same
  "cannot open" state as a missing one.
- Webhook: `verifyWebhook` throws -> 400; accepted or duplicate (`alreadyProcessed`) -> 200; refused but
  recorded as an unmatched payment (`details.recorded === true`) -> 200; any other failure -> 500 (retry).
- Emails: `renderEmail(kind, payload, POLICY.brand, context)` with one context built from `SITE_URL` and the
  configs (`src/lib/mail.ts`). The site sends `sign_in_code`, `resume_link`, and drains the outbox for the
  four order emails (`src/lib/outbox.ts`).

## Tests

- `pnpm test` (Vitest, `vitest.config.ts`): messages module, section grouping, validation wording, and the
  FormRenderer rendered with `react-dom/server` for the real LK/MA/VN configs (labelled controls, radios for
  yes/no, no `style` attribute).
- `pnpm test:e2e` (`e2e/run.ts`): creates a database with `createTestDatabase()`, runs the db seed against it,
  starts `next dev --webpack` on port 3000 with a temporary file store, mail outbox and stub charge store,
  then runs Playwright (`--trace off`) and tears everything down. Specs:
  - `apply.spec.ts`: Sri Lanka and Morocco orders from home to confirmation at 390 and 1440 px, axe
    (WCAG 2.1 A/AA) on every screen, no passport number or date of birth in any URL, storage or cookie; a
    second user cannot open the first user's order.
  - `reuse.spec.ts`: "Use another traveler's number / home address" on the Travelers step (`src/lib/reuse.ts` lists
    the answers that can be copied; never a religion or health answer), saved on the server and still editable.
  - `trips.spec.ts`: My trips and the decision download (owner-only POST) at both widths; the fix flow;
    webhook 400 and stub-gateway 404/403.
  - `sso.spec.ts`: "Continue with …" against the local mock provider (`e2e/mock-oidc.ts`, 127.0.0.1:3990, PKCE
    S256, exact redirect URI, one-time codes); never Google or Apple. Sign-in, linking to an existing email-code
    account, the Trip step's order created only after the callback (B1), an unverified email refused with nothing
    stored, a code-locked address still signing in with the provider, CSP `form-action`, forged state.
  - `apply.spec.ts` also proves the details confirmation on Review (Tal's decision 1): pay is refused without the
    box and with a stale details revision.
  Pass extra Playwright arguments after the script: `pnpm test:e2e -g "Morocco"`.
