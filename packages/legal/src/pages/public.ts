/**
 * Public legal page drafts. `[TOKEN]` placeholders are filled by `fill()` in ../engine.
 * Wording rule: describe what we do. Do not state what the law requires beyond what docs/plan.md says.
 */

export const TERMS = `# Terms of service

Last updated: [LAST_UPDATED]

## 1. Who we are

[BRAND_NAME] is operated by [LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS] ("we", "us"). You can reach us at [SUPPORT_EMAIL].

**We are a private service. We are not a government website, we are not connected to any government, and we do not issue visas.** Every destination has its own official website where you can apply yourself and pay only the government fee. Our pricing page lists those official sites.

## 2. What we do

- You give us the details and documents the destination government asks for.
- We check them for mistakes and missing items, and we ask you to fix anything that needs fixing.
- One of our agents files the application by hand on the destination government's official portal and pays the government fee on your behalf.
- We tell you when the application is filed and when the government has made its decision. You then sign in to see the decision and download the government's document.

## 3. What we do not do

- We do not decide applications. The destination government decides, and it can refuse an application or ask for more information.
- We do not guarantee approval, and we do not guarantee how long the government takes.
- We do not give immigration or legal advice.
- Our filing times are targets. We tell you the date we aim to file by before you pay. A government portal being unavailable, or missing information from you, can delay filing.

## 4. Who can use the service

The service is currently offered to holders of these passports: [PASSPORTS_SERVED].

Age: [APPROVED_MINIMUM_AGE]

A parent or legal guardian must enter the details of a child.

## 5. What you promise

When you place an order you confirm that:

- the details and documents you give us are true, complete and belong to the travelers named;
- every adult traveler on the order has authorised you to give us their details and to apply for them;
- you are the parent or legal guardian of every child on the order;
- you authorise us to submit the application to the government of the destination you chose;
- you understand that we are a private service and that the government decides;
- you accept the destination country's own declarations, which we show you before you pay.

We keep a record of the declarations you accepted and when.

If we ask you to correct or replace something, please do it promptly. We cannot file until you do.

## 6. The email address on the government application

[APPLICATION_EMAIL]

## 7. Fees and payment

- Every order has two separate fees: the **government fee**, which the destination government sets and which we pass on, and our **service fee**. They are shown as two separate lines before you pay, on your payment confirmation and in our emails. They are never combined into one line.
- You pay one amount in [CURRENCY]. Payment is made on the payment provider's own page. We never see or store your card number.
- The price is fixed when you pay. See the pricing page for how the government fee is converted and what happens if a government changes its fee.
- [VAT_SERVICE]
- Government fee and VAT: [VAT_GOVERNMENT]

## 8. Cancellations and refunds

The refund and cancellation policy is part of these terms.

## 9. Your data

The privacy policy explains what we collect, who receives it and how long we keep it.

## 10. Fair use

Do not use the service for anyone who has not agreed to it, do not submit false or forged documents, and do not try to interfere with the site. We may cancel an order that breaks these rules.

## 11. Our responsibility

[LIABILITY_CLAUSE]

## 12. Law and disputes

[GOVERNING_LAW]

## 13. Changes

We may update these terms.

[APPROVED_TERMS_VERSION]

## 14. Contact

[LEGAL_NAME], [ADDRESS]. Email: [SUPPORT_EMAIL].
`;

export const PRIVACY = `# Privacy policy

Last updated: [LAST_UPDATED]

## 1. Who is responsible for your data

[LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS], operating [BRAND_NAME], is responsible for the personal data described here. Contact: [SUPPORT_EMAIL].

Privacy officer: [PRIVACY_OFFICER]

[BRAND_NAME] is a private service. It is not a government website.

[APPROVED_PRIVACY_LAW_FRAMING]

## 2. What we collect

- **Account and contact details:** your email address and, when you pay, the payer's name.
- **Traveler details:** what the destination government's application form asks for, such as the details printed on the passport, travel dates and address during the stay.
- **Documents:** a scan or photo of the passport page for every traveler, and any photo or document the destination government requires. When a government portal needs another size or file type, a person on our team crops or converts the photo or scan to that format. We keep the file you uploaded as well.
- **Religion and health answers, only where the destination's form asks for them:** [APPROVED_SPECIAL_CATEGORY_DATA]
- **Payment records:** the order number, the two fee lines, the amount and a payment reference. Card details are entered on the payment provider's page. We never receive or store the card number.
- **Declarations:** which declarations you accepted, their wording and the time.
- **Records of use:** which staff member opened or downloaded a document and when, and technical logs that do not contain passport data.

We save what you type on the Travelers step as you go, so that you can come back on any device. The notice on that step tells you this before you start.

## 3. Whether you must give it

[APPROVED_LEGALLY_REQUIRED]

The details and documents marked as required are the ones the destination government asks for. Without them we cannot prepare or file the application.

## 4. What we use it for

- to check, prepare and file the visa application you ordered, and to follow it until the government decides;
- to contact you about the order;
- to take payment, issue payment documents and keep accounting records;
- to answer questions, complaints, payment disputes and legal claims;
- to keep the service secure.

We do not sell personal data. We do not use traveler details or documents for marketing. Children's data is never used for marketing.

## 5. Who receives it

- **The government of the destination you chose.** We submit the application data and documents to its official portal. That government then handles the data under its own rules.
- **Our staff**, who need it to check and file the application. Every time a staff member opens a document it is logged.
- **Our service providers** (sub-processors), listed on the sub-processors page: payment gateway, invoicing, hosting, file storage and email delivery.
- **Authorities**, when the law requires it.

Reading the passport page (extracting the details from the scan) runs on our own server. The scan is not sent to an outside service for that.

No passport data is sent by email. When a decision is ready we email you a sign-in link, not the government's document.

## 6. The email address on the government application

[APPLICATION_EMAIL]

## 7. Where the data is stored

Our systems are hosted in [HOSTING_REGION]. Filing an application means sending the data to the destination government, which is outside Israel.

The service is offered to holders of these passports: [PASSPORTS_SERVED].

[EU_STATEMENT]

## 8. How long we keep it

- **Passport scans, photos, documents and application answers:** deleted [RETENTION_TRIP] after the trip ends.
- **If the government refused the application:** deleted [RETENTION_REFUSAL] after the refusal.
- **Drafts that were never paid:** deleted after [RETENTION_DRAFT].
- **A limited record, kept for [RETENTION_RECORD]:** the lead traveler's name, the payer's name and email address, the invoice and payment records, the record of the declarations you accepted, and the activity log of the order. This record contains no passport scans, photos or documents. We keep it for accounting and to be able to answer payment disputes and legal claims.

Deletion runs automatically every night.

## 9. How we protect it

- Application answers and documents are stored encrypted. Each document is encrypted before it is written to storage.
- Links to documents work for a short time only and every staff access is logged.
- Passport data is kept out of emails, web addresses and logs.
- Card payments are handled on the payment provider's page.

No system is perfectly secure. If a security incident affects your data we follow our incident procedure, which includes telling the people affected and the authorities when that is required.

## 10. Your choices and rights

- **See your data and correct it.** You can see and correct your details in your account before we file. After filing, or if you cannot sign in, write to [SUPPORT_EMAIL].
- **Delete or export.** You can ask us to delete your data earlier than the schedule above, or to send you a copy. We cannot withdraw data already submitted to a government. The limited record described in section 8: [APPROVED_LIMITED_RECORD_DELETION]
- We answer requests within [RESPONSE_DAYS]. We may ask you to sign in or confirm your email address first, so that we do not give your data to someone else. We will never ask you to email a passport scan.

## 11. Children

A parent or legal guardian enters a child's details and confirms that they are the parent or guardian.

## 12. Changes

We will post changes to this policy here and change the date at the top.

## 13. Contact

[LEGAL_NAME], [ADDRESS]. Email: [SUPPORT_EMAIL].
`;

export const REFUNDS = `# Refund and cancellation policy

Last updated: [LAST_UPDATED]

Every order has two separate fees: the **government fee**, which we pass on to the destination government, and our **service fee**. Refunds are worked out per traveler and per fee, so one traveler on an order can be refunded without affecting the others.

## If you cancel before we file

[CANCEL_BEFORE_FILING]

## If you cancel after we file

[CANCEL_AFTER_FILING]

## If the government refuses the application

The government decides every application and we cannot influence the decision.

Urgent track: the government also decides how long it takes. If it takes longer than the time it states for its urgent track, no fee is refunded for that.

Government fee: [APPROVED_GOVERNMENT_FEE_AFTER_REFUSAL]

Service fee: [REFUND_GOV_REFUSAL]

## If we made a mistake

If an application is refused, or a visa is issued with wrong details, because of a mistake we made: [REFUND_OUR_ERROR]

## If the government changes its fee

The price is fixed when you pay. If the government changes its fee between your payment and our filing, we absorb a difference of up to [FEE_CHANGE_PCT] of the government fee. If the difference is larger, we contact you before we file.

## If you paid twice

[APPROVED_DUPLICATE_PAYMENT]

## How refunds are paid

[APPROVED_REFUND_METHOD]

## How to ask

Write to [SUPPORT_EMAIL] from the email address on the order and include the order number. Do not send passport details by email.

[BRAND_NAME] is operated by [LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS].
`;

export const PRICING = `# How our pricing works

Last updated: [LAST_UPDATED]

## Two fees, always shown separately

1. **Government fee.** Set by the destination government. We pass it on. For some destinations and passports it is zero; we still show the line, as zero.
2. **Service fee.** What [BRAND_NAME] charges for checking your details and documents and for having an agent file the application by hand.

You see both lines and the total before you pay. They stay separate on your payment confirmation and in our emails. We never combine them into one price.

## You can apply yourself

[BRAND_NAME] is a private service, not a government website. You can apply directly on each government's official site and pay only the government fee. Here are the official sites next to our prices:

[DIY_TABLE]

## Currency

- You pay one amount in [CURRENCY].
- Governments set their fees in their own currency or in US dollars. We convert the government fee at a published exchange rate and show you the original amount, the rate, its source and its date.
- We add no margin to the government fee. The cost of card currency conversion is part of our service fee.

## VAT

- [VAT_SERVICE]
- Government fee: [VAT_GOVERNMENT]

## If a government changes its fee

The price is fixed when you pay. If the government changes its fee before we file, we absorb a difference of up to [FEE_CHANGE_PCT] of the government fee, and we contact you before filing if the difference is larger.

## No pressure

We do not use countdown timers or claims of limited availability. The total is always visible before payment.

## Refunds

See the refund and cancellation policy.

[LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS].
`;

export const SUB_PROCESSORS = `# Sub-processors

Last updated: [LAST_UPDATED]

[BRAND_NAME] (operated by [LEGAL_NAME]) uses the service providers below to run the service. Each receives only the data described.

[SUB_PROCESSOR_TABLE]

## What is not on this list

- **Destination governments.** We submit your application to the government of the destination you chose. It is a recipient of the data in its own right, not our service provider.
- **Passport reading.** Extracting the details from a passport scan runs on our own server. The scan is not sent to an outside service for that.

Updates to this list: [APPROVED_SUB_PROCESSOR_UPDATES]

Questions: [SUPPORT_EMAIL].
`;

export const ACCESSIBILITY = `# Accessibility statement

Last updated: [LAST_UPDATED]

[BRAND_NAME] wants everyone to be able to use this site, including people who use a screen reader, a keyboard only, screen magnification or voice control.

## What we aim for

[ACCESSIBILITY_STANDARD]

## What we are working towards

These are our aims. They have not yet been checked in an accessibility review, and this list will be replaced by the results of that review.

- Pages that use headings, labels and landmarks so that assistive technology can read them.
- Forms that can be completed with a keyboard, with errors described in text next to the field.
- Text that can be enlarged, and a layout that adapts to small screens.
- Information that does not depend on colour alone.
- A layout that supports right-to-left languages.

## Known limitations

[ACCESSIBILITY_LIMITATIONS]

Payment is made on the payment provider's page, which we do not control.

## Tell us about a problem

If something on the site is hard to use, write to [ACCESSIBILITY_CONTACT] and tell us the page and what happened. We will help you complete your order another way if needed, and we will fix the problem.

Last accessibility review: [ACCESSIBILITY_REVIEWED].

[LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS].
`;

export const NOT_GOVERNMENT = `# We are not a government website

**[BRAND_NAME] is a private service. It is not a government website and is not connected to any government.**

- We do not issue visas or travel authorisations. The government of the destination decides every application.
- We charge a service fee on top of the government fee. The two are always shown as separate lines.
- You can apply yourself on the destination government's official website and pay only the government fee. Our pricing page links to each official site.
- We cannot speed up or influence a government's decision.

[BRAND_NAME] is operated by [LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS]. Contact: [SUPPORT_EMAIL].
`;

/** Shown on the Travelers step, before anything is typed, because saving starts there. */
export const COLLECTION_NOTICE_ITEMS = {
  purpose:
    'We use the details and documents you enter to check, prepare and file the visa application you are ordering, to contact you about it, and to keep the payment and accounting records of the order.',
  recipients:
    'They are seen by our staff who check and file the application, submitted to the government of the destination you chose, and stored with the service providers on our sub-processors list. We do not sell them and do not use them for marketing.',
  required:
    '[APPROVED_LEGALLY_REQUIRED] The fields marked required are the ones the destination government asks for. Without them we cannot file the application.',
  saving:
    'What you type is saved as you go, so you can continue later on any device. Passport scans, photos and answers are deleted [RETENTION_TRIP] after the trip ends ([RETENTION_REFUSAL] after a refusal), and drafts that are never paid are deleted after [RETENTION_DRAFT].',
  accessAndCorrection:
    'You can see and correct your details in your account before we file, and you can ask us for a copy, a correction or deletion at [SUPPORT_EMAIL].',
  controller: '[BRAND_NAME] is a private service operated by [LEGAL_NAME], company number [COMPANY_NUMBER], [ADDRESS]. It is not a government website.',
  specialCategories:
    'Religion or health questions are asked only when the destination government\'s form asks them, and only after you agree for each traveler: a separate notice comes before them.',
} as const;

export const COLLECTION_NOTICE_PAGE = `# Before you enter traveler details

**Why we ask.** ${COLLECTION_NOTICE_ITEMS.purpose}

**Who receives it.** ${COLLECTION_NOTICE_ITEMS.recipients}

**Whether you must give it.** ${COLLECTION_NOTICE_ITEMS.required}

**Saving and deletion.** ${COLLECTION_NOTICE_ITEMS.saving}

**Seeing and correcting your data.** ${COLLECTION_NOTICE_ITEMS.accessAndCorrection}

**Who we are.** ${COLLECTION_NOTICE_ITEMS.controller}

**Religion and health questions.** ${COLLECTION_NOTICE_ITEMS.specialCategories}

Full details are in the privacy policy: [PRIVACY_URL]
`;
