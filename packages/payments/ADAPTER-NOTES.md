# Notes for the real gateway adapter

The gateway is not chosen (plan decision 2: quotes from two of Tranzila, Cardcom, PayPlus, Hyp).
`createGateway` throws "not configured: pending gateway decision" for all four. This file lists what an
adapter must do and what we do not know. **No API detail of any real gateway is written here, because
none has been read.** Fill the unknowns from the chosen gateway's own documentation and sandbox.

## What an adapter must implement

`PaymentGateway` from `src/gateway.ts`:

1. `createCharge(req)`
   - Call `parseChargeRequest(req)` first. It enforces ILS, integer agorot, and one `government_fee` line
     plus one `service_fee` line per traveler (a free government fee is a zero line).
   - Open a hosted payment page (redirect model) for the total, and return `{ providerRef, redirectUrl }`.
   - Persist the request under `providerRef` in a `ChargeStore` (or the database, through the app), so the
     webhook can be turned back into an event with the original lines.
   - Send both fee lines to the gateway as separate items if it supports line items.
   - Pass `successUrl`, `cancelUrl`, `webhookUrl`, `locale` and `payerEmail` in whatever form it takes.
   - Be safe to call twice for the same order (payer double-clicks, or retries after a decline).
2. `verifyWebhook(rawBody, headers)`
   - Authenticate the notification the way the gateway specifies, on the raw bytes, in constant time.
   - Refuse stale notifications where the gateway gives a timestamp.
   - Do not keep a replay list in memory, and never answer for the service layer. The same notification
     must verify again when the gateway retries after our 5xx. Duplicates are dropped by the service layer.
   - Check that the amount and currency the gateway reports equal the stored lines' total in ILS. Refuse
     the event when they differ.
   - Return a `PaymentEvent` that passes `paymentEventSchema`, with `lines` taken from the stored charge.
   - Throw `WebhookVerificationError` with the matching `code` otherwise.
3. `describe()` with `live: true` and the real name.

Then add the id to the `switch` in `src/factory.ts`, read its credentials from environment variables,
and add contract tests that run against the gateway's sandbox only when its test credentials are present.

## Rules that do not change

- Redirect to the gateway's page in release 1 (PCI SAQ A). No card field, card number, expiry or CVV in
  our pages, types, logs or database. Strict schemas already refuse unknown keys.
- Strip gateway payloads down to the fields we store before logging or saving them.
- The two fees stay separate lines end to end.
- Events must be idempotent downstream: the service layer keys on `providerRef` plus event `id`.

## Unknown until a gateway is chosen and its documentation is read

| Question | Why it matters |
|---|---|
| How a hosted page is opened (request shape, authentication, sandbox) | `createCharge` |
| Whether line items can be sent and shown on the gateway's page | Two fee lines visible at payment |
| Whether our own reference and custom fields are echoed back | Rebuilding the event without a store lookup |
| How payment notifications are delivered and authenticated (signature, shared secret, source address, or a server-to-server status query) | `verifyWebhook`. The stub's `t=,v1=` HMAC header is our own invention and not any gateway's format |
| Whether notifications carry a timestamp or unique id, and whether they are retried | Replay and idempotency |
| Whether the browser return to `successUrl` can arrive before the notification | The confirmation page must not assume the order is already paid |
| Decline, cancel and expiry: is there a notification, or only a browser return | `payment.failed` |
| Refunds: API or dashboard only, partial refunds, any refund notification | `refund.recorded` is produced by the admin form today |
| 3-D Secure: on by default or configured per terminal, and what the result looks like | Dispute evidence |
| Which card details come back (brand, last four, approval number) | Could be added to the event as optional non-sensitive fields |
| Installments, Bit, Apple Pay, Google Pay | Out of scope for release 1; affects the amount check |
| Charging in a currency other than ILS | Plan assumes ILS only; unverified with the gateways |
| Tax invoice module, or a separate invoicing service | Decides who issues the tax document; our receipt is only a payment confirmation |
| Fees, settlement timing, chargeback process | Business, not code |
| Merchant approval for a visa-agency business | Blocks everything; plan estimates 1 to 3 weeks |

## What the stub does that a real gateway will not

- Lets anyone with the checkout link choose Pay, Decline or Cancel.
- Signs webhooks with `PAYMENT_WEBHOOK_SECRET` using our own header format.
- Relies on the app to POST the webhook to itself (`completeStubCharge` returns the request to send).
- Predictable `providerRef`, and a read-then-write race between two outcomes pressed at once.
