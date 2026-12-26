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
renderEmail(kind, payload, brand, context, locale?: 'en' | 'he'): { subject: string; html: string; text: string; locale }
```

`brand` is required: `{ name, legalName, companyNumber, address, supportEmail, domain?, placeholder? }`
(pass `POLICY.brand`), each one line of text. Every email ends with "<brand> is a private service, not a
government site. We do not issue visas: the destination government decides every application." and the
company details.

`context` is required. It is how the caller says what may appear in an email. **No payload field is free text.**

```ts
interface EmailContext {
  allowedOrigins: string[]     // ['https://example.test']; https only, http://localhost:3000 accepted for development
  destinationNames: string[]   // from the country configs: ['Morocco', 'Sri Lanka']
  fieldLabels?: string[]       // from the country configs; required for action_needed
}
```

`locale` (default `'en'`) picks the language and direction. The Hebrew builders are in `src/render.he.ts` and hold the
same blocks as the English ones (tested); change both together. Destination names and field labels are printed as
given: for a Hebrew email pass Hebrew ones and put them on the allow-lists next to the English. In HTML, order
numbers, amounts, references, codes and links sit in `<bdi dir="ltr">`; the subject and plain text hold no invisible
marks. Mailers write the locale as `Content-Language`.

| Channel | Rule |
|---|---|
| Links (`orderUrl`, `fixUrl`, `signInUrl`, `resumeUrl`) | https (http for localhost only), on one of `allowedOrigins`, no user or password part, no query key named like personal data (`passport`, `dob`, `name` ...), no date or passport-number shaped query value. Put tokens in the path or use base64url |
| `destinationName` | One of `destinationNames`. Also letters, spaces, `.`, `'`, `-` only: no digits |
| `fieldLabel` | One of `fieldLabels`. Also letters, spaces and `. ' / ( ) , & -` only: no digits, no `:` or `=` |
| `governmentReferences` | `{ reference, checkedNotPassportNumber: true }`. No spaces, at most 40 characters, and no passport-number, MRZ or date shape. `checkedNotPassportNumber` is the caller's statement that the service layer compared the reference with the passport numbers on the order |

A government reference that is all digits (7 to 9) or otherwise shaped like a passport number cannot be
emailed. Check with `isEmailSafeGovernmentReference(ref)` and leave it out; the traveler sees it after sign-in.

Errors, none of which contains a payload value:
- `Error("Invalid <kind> email payload: <paths>")`: unknown key, float amount, missing fee section, bad shape.
- `EmailContentNotAllowedError` (`.where`, `.reason`): a link, destination name or field label that is not allowed.
- `PassportDataInEmailError` (`.findings`): a reference or the finished body has a passport-number, MRZ or
  date-of-birth shape.

`text` is a complete plain-text version built from the same content as `html`. The back office can show
`subject` and `text` as the preview of what the traveler will receive.

| Kind | Payload |
|---|---|
| `payment_received` | `{ orderPublicNo, destinationName, currency: 'ILS', governmentFeeLines: [{ travelerNo, amountMinor, original?: { amountMinor, currency, fxRate, fxDate } }], serviceFeeLines: [{ travelerNo, amountMinor }], paidOn, orderUrl, fileByDate? }` |
| `action_needed` | `{ orderPublicNo, destinationName, items: [{ travelerNo?, fieldLabel }], fixUrl, respondByDate? }` |
| `filed` | `{ orderPublicNo, destinationName, filedOn, governmentReferences?: [{ reference, checkedNotPassportNumber: true }], travelerCount, orderUrl }` |
| `decision_ready` | `{ orderPublicNo, destinationName, signInUrl }` |
| `sign_in_code` | `{ code, expiresInMinutes }` |
| `resume_link` | `{ resumeUrl, destinationName?, expiresInHours? }` |

- Dates are `YYYY-MM-DD` and shown as "3 December 2026". Amounts are integer agorot. `fxRate` has at most 6 decimals.
- `payment_received`: the two fee kinds are two arrays and render as two sections with their own totals.
  Every traveler needs one line in each; a free government fee is a line with `amountMinor: 0`.
- `action_needed`: there is no free-text message field, on purpose. A bare allow-listed label such as
  "Date of birth" is fine: it says what to fix and reveals nothing.
- `decision_ready`: a sign-in link only. It says "a decision is ready" and nothing about the outcome, the
  reason or the document. Keys such as `outcome` or `fileUrl` are refused, and because `destinationName`
  must be on the allow-list, the outcome cannot ride in it either.
- `sign_in_code`: 4 to 6 digits, shown in the body, not the subject.

Types: `EmailKind`, `EmailPayload<K>`, `EmailPayloads`, `PaymentReceivedPayload`, `ActionNeededPayload`,
`FiledPayload`, `DecisionReadyPayload`, `SignInCodePayload`, `ResumeLinkPayload`, `EmailBrand`,
`EmailContext`, `RenderedEmail`. Schemas: `emailSchemas[kind]`, `emailBrandSchema`, `destinationNameSchema`,
`fieldLabelSchema`. Also `EMAIL_KINDS`, `PRIVATE_SERVICE_LINE`, `formatMinor`, `formatDate`.

Fixtures for previews and tests: `EMAIL_FIXTURES[kind]`, `FIXTURE_BRAND`, `FIXTURE_CONTEXT`.

## Mailers

```ts
interface OutgoingEmail extends RenderedEmail { to: string; from: string; kind?: EmailKind; orderPublicNo?: string }
interface Mailer { send(message: OutgoingEmail): Promise<{ id: string }> }

new FileMailer(dir, { now?, nodeEnv?, allowOutsideDevelopment? })   // writes <id>.eml and <id>.json into dir
new ConsoleMailer({ log?, nodeEnv?, allowOutsideDevelopment? })     // prints From, To, Subject and the text version
new MemoryMailer()                                                  // .sent, .last(), .clear()  (tests)
createMailer(env): Mailer   // MAIL_TRANSPORT = file (default) | console | memory; MAIL_OUTBOX_DIR default .data/outbox
toEml(message, id, date): string
```

The dev transports fail closed. They deliver nothing and keep sign-in codes and links in clear text, so
`createMailer`, `FileMailer` and `ConsoleMailer` throw unless `NODE_ENV` is exactly `development` or `test`,
or `MAIL_ALLOW_DEV_TRANSPORT=1` is set (staging demo only: no email reaches anyone). There is no SMTP or
provider transport: the email provider is not chosen, and `createMailer` throws for any other value.
All mailers refuse an empty recipient and line breaks in `to`, `from` or `subject`.

```ts
const context = { allowedOrigins: [process.env.SITE_URL!], destinationNames, fieldLabels };   // built once
const email = renderEmail('filed', payload, POLICY.brand, context);
await mailer.send({ ...email, to, from: process.env.MAIL_FROM!, kind: 'filed', orderPublicNo });
```

## Guard

The real protection is that nothing free-form reaches an email (see the table above). The patterns are
the second line: `findPassportData(text, where): { kind: 'passport_number' | 'mrz' | 'date_of_birth'; where }[]`,
`governmentReferenceFinding(ref)`, `isEmailSafeGovernmentReference(ref)`, `linkProblem(url, origins)`,
`normaliseForScan(text)`, and `PASSPORT_NUMBER_SHAPE`, `MRZ_SHAPE`, `MRZ_UNFILLED_SHAPE`, `DOB_LABEL_SHAPE`,
`DATE_VALUE_SHAPE`, `DOB_WITH_VALUE_SHAPE`.

- Text is normalised first: full-width digits become ASCII, and spaces or hyphens between digits are removed.
- Web addresses are skipped (a random token can look like anything; links are checked by origin instead).
- Order numbers (`DV-` prefix, any length) and decimals such as exchange rates are not findings.
- Findings never include the matched text.

`renderEmail` scans the finished body (without links, the sign-in code and the company footer). The guard
test renders every template from the fixtures and fails on any shape in the subject, the text, the visible
HTML or link attributes.
