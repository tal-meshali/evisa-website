# @evisa/emails

The transactional emails and the dev mail transports. No internal dependencies, no network calls.
No email carries passport data: payloads have no passport fields, travelers are named by number
("Traveler 2"), and a guard test scans every render.

```
pnpm --filter @evisa/emails typecheck
pnpm --filter @evisa/emails test
```

## renderEmail

```ts
renderEmail(kind, payload, brand): { subject: string; html: string; text: string }
```

`brand` is required: `{ name, legalName, companyNumber, address, supportEmail, domain?, placeholder? }`
(pass `POLICY.brand`). Every email ends with "<brand> is a private service, not a government site. We do
not issue visas: the destination government decides every application." and the company details.

The payload is checked with a strict schema: an unknown key, a float amount or a missing fee section
throws `Error("Invalid <kind> email payload: <paths>")` (paths only, never values). Free-text fields
(`destinationName`, `fieldLabel`) that look like a passport number, an MRZ line or a date of birth with a
value throw `PassportDataInEmailError`.

`text` is a complete plain-text version built from the same content as `html`. The back office can show
`subject` and `text` as the preview of what the traveler will receive.

| Kind | Payload |
|---|---|
| `payment_received` | `{ orderPublicNo, destinationName, currency: 'ILS', governmentFeeLines: [{ travelerNo, amountMinor, original?: { amountMinor, currency, fxRate, fxDate } }], serviceFeeLines: [{ travelerNo, amountMinor }], paidOn, orderUrl, fileByDate? }` |
| `action_needed` | `{ orderPublicNo, destinationName, items: [{ travelerNo?, fieldLabel }], fixUrl, respondByDate? }` |
| `filed` | `{ orderPublicNo, destinationName, filedOn, governmentReferences?: string[], travelerCount, orderUrl }` |
| `decision_ready` | `{ orderPublicNo, destinationName, signInUrl }` |
| `sign_in_code` | `{ code, expiresInMinutes }` |
| `resume_link` | `{ resumeUrl, destinationName?, expiresInHours? }` |

- Dates are `YYYY-MM-DD` and shown as "3 December 2026". Amounts are integer agorot.
- `payment_received`: the two fee kinds are two arrays and render as two sections with their own totals.
  Every traveler needs one line in each; a free government fee is a line with `amountMinor: 0`.
- `action_needed`: `fieldLabel` is a form field label only (no `:`, `=`, `<`, `>`, no run of three digits).
  There is no free-text message field, on purpose.
- `filed`: the government reference is allowed.
- `decision_ready`: a sign-in link only. It says "a decision is ready" and nothing about the outcome, the
  reason or the document. Keys such as `outcome` or `fileUrl` are refused.
- `sign_in_code`: 4 to 6 digits, shown in the body, not the subject.

Types: `EmailKind`, `EmailPayload<K>`, `EmailPayloads`, `PaymentReceivedPayload`, `ActionNeededPayload`,
`FiledPayload`, `DecisionReadyPayload`, `SignInCodePayload`, `ResumeLinkPayload`, `EmailBrand`,
`RenderedEmail`. Schemas: `emailSchemas[kind]`, `emailBrandSchema`. Also `EMAIL_KINDS`,
`PRIVATE_SERVICE_LINE`, `formatMinor`, `formatDate`.

Fixtures for previews and tests: `EMAIL_FIXTURES[kind]`, `FIXTURE_BRAND`.

## Mailers

```ts
interface OutgoingEmail extends RenderedEmail { to: string; from: string; kind?: EmailKind; orderPublicNo?: string }
interface Mailer { send(message: OutgoingEmail): Promise<{ id: string }> }

new FileMailer(dir, now?)     // writes <id>.eml and <id>.json into dir (created if missing)
new ConsoleMailer(log?)       // prints From, To, Subject and the text version
new MemoryMailer()            // .sent, .last(), .clear()  (tests)
createMailer(env): Mailer     // MAIL_TRANSPORT = file (default) | console | memory; MAIL_OUTBOX_DIR default .data/outbox
toEml(message, id, date): string
```

All mailers refuse an empty recipient and line breaks in `to`, `from` or `subject`. There is no SMTP or
provider transport: the email provider is not chosen, and `createMailer` throws for any other value.
The file outbox and the console contain sign-in codes and links, so they are for local development only.

```ts
const email = renderEmail('filed', payload, POLICY.brand);
await mailer.send({ ...email, to, from: process.env.MAIL_FROM!, kind: 'filed', orderPublicNo });
```

## Guard

`findPassportData(text, where): { kind: 'passport_number' | 'mrz' | 'date_of_birth'; where }[]` and the
patterns `PASSPORT_NUMBER_SHAPE`, `MRZ_SHAPE`, `DOB_LABEL_SHAPE`, `DATE_VALUE_SHAPE`, `DOB_WITH_VALUE_SHAPE`.
Findings never include the matched text. The guard test renders every template from the fixtures and fails
on any of these shapes in the subject, the text, the visible HTML or link attributes.
