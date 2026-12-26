# Country configs: where each value came from

Package: `packages/countries`. Nothing here was read from a website by this build: every value was taken
from local project files (the family fillers, the local mocks, the plan and the team's notes). No config
is verified, so `canGoLive()` refuses all of them.

Three labels are used below.

- **Mock**: from the local mock or the filler's `targets/mock.js`. The mocks model the public flow and are
  simpler than the live forms.
- **Live map**: from the filler's `targets/live.js` or the team's notes about the real portal.
- **Unverified**: assumed or illustrative; nobody has confirmed it on the real portal.

## Applies to all three offered countries

| Item | Value | Status |
|---|---|---|
| Service fee | ILS 99.00 per traveler, `placeholder: true` | Placeholder (decision 4). The design shows US$29; this is a stand-in in shekels, not a conversion |
| Filing promise | 16 working hours after payment | Unverified: the plan names a promise but no number. Needs Tal. Listed in `timing.illustrative` |
| Latest apply day | 7 days before arrival | Unverified. Listed in `timing.illustrative`, which the site receives and must show as unconfirmed |
| Nationalities | `ISR` only | Plan decision 6 |
| Traveler `email` | No official mapping; `needsMailbox: true` in all three | Plan decision 3 (default): the agency mailbox is typed on government forms, not the traveler's address. The `agencyMailbox` service declaration tells the traveler. If Tal decides otherwise, map `email`, drop the declaration and reset the flag for Sri Lanka and Vietnam |
| Sex options | F and M only | The fillers' Morocco and Vietnam templates offer F or M; Sri Lanka's live form lists Male and Female. X is not offered |
| Passport type | One option, "ordinary" | The fillers refuse or warn on other types |
| Shared home address | Structured (`home.*`) plus one line (`homeAddress`) | Sri Lanka's live form wants the parts; Vietnam's wants one line; the design has "Address in English letters". `home.state` is required for everyone because Sri Lanka's live form requires it |
| Service declarations | Six statements, including the agency mailbox | Draft wording for the lawyer (decision 1) |
| Capitals | Names and passport numbers are sent with `upper` | Our choice, as passports print them. The fillers send values as typed |
| Renamed filler keys | `homeAddress` and `home.country` | Vietnam's filler calls the one-line address `residentialAddress`; Morocco's calls the residence country `residence`. The filler squad should map both |
| Page text | No retention period or data feature is promised | Decision 5 is pending; the FAQ points to the privacy page |
| Hebrew | Not written | English only at launch (decision 8) |
| Labels in `official.name` | Our wording plus the form's id in [brackets] | Unverified: visible labels were not recorded for any portal |

## Only what the application requires (Tal, 2026-12-26)

A country asks a question only when its visa application requires the answer. Where we could not tell, the question stays and is listed here.

| Country | Read | No longer asked | Kept although not certain |
|---|---|---|---|
| Morocco (v8) | The live form's pages up to the attachments, 2026-12-12 (`packages/portal-runner/src/morocco/live.ts`) | issuing authority, home address (country of residence stays), sex, address in Morocco, port of entry, flight numbers | none |
| Sri Lanka (v7) | The portal's application pages saved in September 2026 and their validation script `formS_1.js` | occupation, passport type, issuing authority, address line 2, zip, one-line address, port of departure, airline, flight number, second phone | departure date: the portal asks the number of days, we use the date for the 30-day check |
| Vietnam (v6) | The public script of the form page (`step-1`), 2026-12-26 | the address in parts, employer details | place of issue (passport authority) and intended expenses: required only when the portal marks the nationality as restricted (`qtHanChe`), and that list could not be read without accepting the portal's notice |

- Filled in by us (`Field.derived`), never asked: purpose (tourism) for Morocco and Vietnam; occupation for both, "Employee" from 18 on the arrival date and "Unemployed" under 18. The traveler sees the occupation on Review and can change it.
- Sri Lanka's group form also asks the relationship to the applicant. We do not ask it yet.
- Vietnam requires answers we do not ask yet: ward, length of stay, visits in the last year, relatives in Vietnam.
- The mocks are older than this: their targets send a stand-in for what only the mock asks (sex and address in Morocco, occupation in Sri Lanka).

## Sri Lanka (LK): ETA, group filing, up to 10

From the mock (`srilanka-eta-mock`, `targets/mock.js`):
- Steps: application type and ETA type with terms, applicant form, contact, confirm, payment only if a fee is due, reference number.
- Fields: title, surname, other names, date of birth, gender, nationality, country of birth, occupation, passport number and dates, purpose, intended arrival date, address in Sri Lanka, home address, email twice, phone.
- Group of up to 10 under one reference; ISR fee waived.

From the live map (`targets/live.js`, application page read on 2026-11-27, nothing typed; note `reference-srilanka-eta-family`):
- Government fee 0 for Israeli passports since 2026-05-25; 30 days, double entry; ETA still required. Read on eta.gov.lk on 2026-11-27 (`sourceUrl`, `checkedAt` set).
- Use within 3 months of issue (`validityDays: 90`, earliest apply 90 days before arrival). Passport valid 6 months from arrival (`183` days).
- Page order: Terms & Conditions ("I Agree"), then the chooser (Individual or Group), then one page with every field.
- Field ids, the mm-dd-yyyy calendar format, date of birth and passport number entered twice, structured address, telephone (required) and mobile, country of the last 14 days, departure city, airline, flight number, "Requested visa days" 30, three Yes/No questions, the "I confirm" box, a COVID-19 vaccination question after Next, reCAPTCHA on the page.
- Purpose codes: V01 Sightseeing or Holidaying, V02 Visiting friends and relatives.

Unverified:
- Visible labels and field order (order follows the list in `live.js`).
- Option texts for title, gender and the country lists (we send ISO-3 codes for countries, which are the option values).
- The three questions, the COVID-19 question and the confirmation are recorded word for word from the saved pages (2026-12-26); the traveler accepts the portal's own confirmation text (`lkConfirm` v2).
- The COVID-19 question: we ask the traveler so the agent does not answer for them.
- The whole group form, and every page after Next: where the CAPTCHA falls, review, submit, acknowledgement.
- Typical decision time (2 days) is illustrative.
- The portal's terms were accepted to read the form but not reviewed: `termsCheckedAt` is null.

Left out on purpose: purposes "holiday" (same code as sightseeing) and "yoga_ayurveda" (option text not recorded); titles MX (mock only) and REV (live only); business and transit ETAs. MASTER is offered for boys although the mock does not accept it. The visible text of the title options is not recorded, only their values (01 to 07). The mock's single-line `homeAddress` has no official mapping here because the live form takes the address in parts.

## Morocco (MA): eVisa, family filing, needs the mailbox

From the mock (`morocco-evisa-mock`, `targets/mock.js`):
- Sex, passport issuing authority (free text), address in Morocco, mobile, occupation as free text.
- Up to 5 companions per file (the mock's own choice; the config sets `maxGroup: 10` since v7, the limit in the portal's own script, read 2026-12-25), arrival at least 4 days ahead, at most 180 days ahead.
- CAPTCHA on the email step; declaration and fee shown before validation; card payment with 3-D Secure.

From the live map (`targets/live.js`, Tal's own application on 2026-11-27; notes `reference-morocco-evisa-portal`, `reference-morocco-evisa-mock`; filler README):
- Fees seen on the portal on 2026-11-27: 770 MAD standard (3 business days), 1,100 MAD express (1 business day), per person. `sourceUrl`, `checkedAt` set.
- Single entry, 30-day stay, 180-day validity. Israel is in the nationality list (category A).
- Rules from "Conditions utilisation eVisa" read on 2026-11-27 (`termsCheckedAt`): ordinary passports only; passport valid 90 days or more from the application day and past departure; uploads JPG, JPEG or PDF up to 1 MB; photo 35 x 45 mm colour, under 6 months old; a family can share one file; no clause against automated tools.
- Home-page check: option texts ISRAEL, ORDINARY PASSPORT, event No, TOURIST, other visa NONE.
- Sequence: email twice and General Terms box, emailed link, 6-digit code in a second email (valid 10 minutes), then Eligibility, Travel Conditions (7 boxes), Personal Information, Further Information, Attachments. The request code is created on Next after Personal Information.
- Model names for surname, given names, date and place of birth, telephone, profession (a list of 124 options), passport number, country of issue (a country list), issue and expiry dates, arrival and exit dates. Dates are dd/MM/yyyy. Attachments: PHOTO (JPEG, 1 MB) and PASSPORT (PDF or JPEG, 1 MB).
- The seven travel conditions, worded as `fill.js` records them.

Unverified:
- Visible labels and order. Which page holds the passport block.
- Sex and the address in Morocco are asked by the mock only; since v8 we do not ask for them.
- Country of issue is a country list on the live form, so Morocco asks for `passport.issuingCountry` (only ISR to ISRAEL is mapped). Since v8 (Tal, 2026-12-26) Morocco does not ask for the free-text issuing authority or the home address (`omit` in `sharedFields`); only the country of residence stays.
- Profession: filled in from the age as "Employee" or "Unemployed" (Tal); only "Employee" was seen in the live list. The run stops for a person when the option is missing.
- `home.country` is sent as "country of residence" in the home-page check (the filler has a separate `residence` value). Only ISR to ISRAEL is mapped.
- The passport rule. Official: valid 90 days or more from the application day, and past departure. On 2026-12-12 the live portal refused a passport expiring 10 days after the trip's exit date ("The validity of your passport must be greater than 90 days"); which date it counts from is unknown. Since config v6 we require expiry at least 91 days after exit (`passportValidDays: 91`, `passportValidFrom: 'exit'`, no longer illustrative): exit is the latest date the portal could count from, so this refuses every passport the portal would refuse, and covers the written 90 days from the application day. It may refuse a passport the portal would have taken if the portal counts from an earlier date.
- The decision time (3 days) is the standard product's. Express is about 1 business day; the schema has one number per country, so the product names carry the speeds.
- The Eligibility step repeats nationality, residence and passport type and is where the date of birth is typed first (mapped with `also`).
- The telephone is sent as `+972...`; the live widget wants the country picked and the national number typed.
- The seven conditions are copied word for word from the filler's `fill.js`, not from the live page. The mock also has a declaration box on the review page; the live review page is unseen. One says "I am traveling for tourism purposes", so only tourism is offered; business (which needs an invitation upload) is left out.
- The family members' pages as shown live. From the portal's script (read 2026-12-25): "Add beneficiary" on the file page opens the same form with nothing filled in, and Save returns to the file page. Review, validation and payment. Whether a CAPTCHA appears on the live email step.
- Earliest apply day (150 days before arrival) is illustrative.

## Vietnam (VN): e-visa, one application per person

From the mock (`vietnam-evisa-mock`, `targets/mock.js`):
- Fields: surname, given names, sex, date and place of birth, nationality, religion, occupation, email twice, phone, passport number, type, authority, issue and expiry, entry type, purpose, valid from and to, entry and exit port, address, province.
- Six ports and seven provinces (the mock calls them an illustrative subset). They are the options of `trip.entryPort`, `trip.exitPort` and `trip.province`.
- Passport valid 30 days past the visa end (the mock's own assumption). Upload limit 2 MB.

From the live map (`targets/live.js`, public pages and label keys read on 2026-11-27, nothing typed; note `reference-vietnam-evisa-family`):
- Fees US$25 single, US$50 multiple, non-refundable; up to 90 days; about 3 working days; no express. Read on evisa.gov.vn on 2026-11-27 (`sourceUrl`, `checkedAt` set). Israeli ordinary passports eligible.
- Sequence: "Apply now" notice with two boxes, uploads first (portrait and passport page; the site reads the passport and pre-fills), form sections, review with CAPTCHA, electronic record code, then payment with card and one-time code.
- Sections and label keys: personal, requested information, passport, contact (permanent address, contact address, phone, emergency contact), occupation (employer name, position, address, phone), trip, trip expenses. Dates dd/mm/yyyy.
- Photo: 4 x 6 cm (472 x 709 px), JPG under 2 MB, white background, no glasses.
- The live-form extras the plan names are included: emergency contact, employer, intended expenses.
- The six-statement declaration, copied word for word from `fill.js`.
- A "commitment to declare temporary residence" in the trip section. Its wording is not recorded, so the traveler is shown a seventh government declaration (`vnDeclareResidence`) that says so and states the substance.

Unverified:
- Every label and the field order; which section a field sits in; option texts for sex, nationality, passport type and purpose.
- The real border-gate, province and ward lists. The mock's subset will not cover every traveler.
- The unit and format of "intended expenses". We ask one number per order and send it on each person's form.
- Live questions the config does **not** ask yet: ID card number, other passports used to enter Vietnam, multiple nationalities, violations of Vietnamese law, other valid passports, contact in Vietnam, intended length of stay (asked apart from the validity dates), ward, Vietnamese phone, visits in the last year, relatives in Vietnam, children under 14 on the same passport, insurance, who covers the expenses and the payment method. They must be added before a watched filing.
- The stay limit is 89 days after the entry date (90 counting both days, as the filler counts; the mock allows one more).
- The mock has a declaration box on the review page; the live review page is unseen.
- Earliest apply day (90) is illustrative. `termsCheckedAt` is null: the portal's terms were not read and recorded.

## Tanzania (TZ) and India (IN): coming soon

- **Tanzania**: the project notes record no official link. `officialUrl` is a marked placeholder
  (`https://placeholder.invalid/...`) and the config carries `officialUrlPlaceholder: true`, which the public projection passes on so the page shows no link. The link must not be published until someone reads the official site in a normal browser and replaces it.
- **India**: the notes name the live host `indianvisaonline.gov.in` (note `reference-india-evisa-mock`) but no full link. `officialUrl` is that host's root; the exact landing page is unchecked.

## Needs Tal

1. Service fee per country (decision 4) and the filing promise in working hours.
2. Decision 3 (agency mailbox). The configs assume it for all three countries and tell the traveler in a service declaration.
5. For the lawyer: may we collect and store religion (Vietnam) and COVID-19 vaccination status (Sri Lanka), and under what notice? Both are marked sensitive.
3. The official Tanzania link, and confirmation of the India link.
4. One watched real filing per country before any goes Live.
