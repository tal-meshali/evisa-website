/**
 * Vietnam e-visa, evisa.gov.vn. One application, one record code and one fee per person.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - vietnam-evisa-family/targets/live.js: the live form's sections and label keys, read from public
 *    pages on 2026-11-27 (nothing typed). The form itself has never been seen filled.
 *  - vietnam-evisa-family/fill.js: the six-statement declaration as recorded there.
 *  - vietnam-evisa-mock: the local mock (simpler: no emergency contact, employer or expenses).
 *  - Read by public browsing on 2026-12-01 (evisa.gov.vn itself is script-only, no readable text):
 *    Circular 28/2026/TT-BTC (in force 2026-04-01; Government news portal en.baochinhphu.vn, tariff rows on
 *    english.luatvietnam.vn): single-entry visa USD 25; multiple-entry up to 90 days USD 50; "for under-14 persons
 *    (regardless of validity)" USD 25. Ministry of Public Security public-services portal: e-visa "within 03
 *    working days from the date of receiving application for electronic visa and visa fee", USD 25 / USD 50.
 *
 *  - The portal's public script for the form page (step-1), read 2026-12-26: which fields are required for
 *    everyone, and which only for nationalities the portal marks as restricted.
 *
 * NOT verified: every label, the field order, the option lists (ports, provinces, wards) and the live
 * questions listed in the assumptions file that this config does not ask yet.
 */
import { commonInfoRequestTemplates, independentFaqs, photoRetakeTemplateIndependent } from '../common-content';
import { serviceDeclarations } from '../service-declarations';
import { occupationByAge, placeOfBirth, sharedFields } from '../shared-fields';
import type { DeclarationInput, FieldInput, OfferedCountryInput } from '../types';

const en = (text: string) => ({ en: text });

const PERSONAL = 'Personal information';
const REQUESTED = 'Requested information';
const PASSPORT = 'Passport';
const CONTACT = 'Contact';
const OCCUPATION = 'Occupation';
const TRIP = 'Trip';
const EXPENSES = 'Trip expenses';
const MB = 1024 * 1024;

/** Designated border gates the mock knows (an illustrative subset; the official list is longer). */
const PORTS = [
  { value: 'SGN', name: 'Tan Son Nhat International Airport' },
  { value: 'HAN', name: 'Noi Bai International Airport' },
  { value: 'DAD', name: 'Da Nang International Airport' },
  { value: 'PQC', name: 'Phu Quoc International Airport' },
  { value: 'MOC_BAI', name: 'Moc Bai Landport' },
  { value: 'HAI_PHONG', name: 'Hai Phong Seaport' },
] as const;
const portOptions = PORTS.map((p) => ({ value: p.value, label: en(p.name) }));
const portMap = Object.fromEntries(PORTS.map((p) => [p.value, p.name]));

/** Provinces the mock knows (illustrative subset). */
const PROVINCES = ['Ha Noi', 'Ho Chi Minh City', 'Da Nang', 'Khanh Hoa', 'Kien Giang', 'Quang Ninh', 'Lam Dong'] as const;

function text(
  key: string,
  label: string,
  required: boolean,
  official: FieldInput['official'],
  extra: Partial<FieldInput> = {},
): FieldInput {
  return {
    key,
    label: en(label),
    scope: 'country',
    level: 'traveler',
    type: 'latinText',
    required,
    rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 120 } }],
    official,
    ...extra,
  };
}

/**
 * The portal's declaration, copied word for word from the family filler's fill.js (not from the live page),
 * plus the trip section's residence commitment, whose exact wording was never recorded. Shown to the traveler.
 */
const governmentDeclaration: DeclarationInput[] = [
  {
    key: 'vnInformationTrue',
    version: 1,
    source: 'government',
    text: en('All information is true, complete and in English (dishonest information = refusal).'),
  },
  { key: 'vnOutsideVietnam', version: 1, source: 'government', text: en('I am currently outside Viet Nam.') },
  {
    key: 'vnDesignatedGates',
    version: 1,
    source: 'government',
    text: en('I will enter and exit only through the designated international border gates.'),
  },
  {
    key: 'vnNotArticle8',
    version: 1,
    source: 'government',
    text: en('I am not in Article 8 clauses 1-4 (official delegations, diplomatic missions and their staff/visitors).'),
  },
  { key: 'vnComplyWithLaw', version: 1, source: 'government', text: en('I will comply with Vietnamese law upon entry.') },
  { key: 'vnReadInstructions', version: 1, source: 'government', text: en('I have read the instructions carefully.') },
  {
    key: 'vnDeclareResidence',
    version: 1,
    source: 'government',
    text: en(
      'The Vietnamese form includes a commitment to declare temporary residence in Viet Nam, which we tick for each traveler. We have not yet recorded its exact words. By accepting, I commit to declare my temporary residence in Viet Nam as Vietnamese law requires.',
    ),
  },
];

export const vn: OfferedCountryInput = {
  code: 'VN',
  // v2 (2026-11-30): religion marked specialCategory. v1 is in history/vn.v1.ts.
  // v3 (2026-12-01): government stated processing time, fees re-checked on official pages, under-14 band on the
  // multiple-entry e-visa (Circular 28/2026/TT-BTC). v2 is in history/vn.v2.ts.
  // v4 (2026-12-03): traveler-facing copy reworded as an independent service. v3 is in history/vn.v3.ts.
  // v6 (2026-12-26): asks only what the form requires (Tal). No longer asked: the address in parts (the form has one
  // address box) and the optional employer details. Purpose (tourism) and occupation (from the age) are filled in by us.
  // v5 is in history/vn.v5.ts.
  version: 6,
  availability: 'offered',
  content: {
    name: en('Vietnam'),
    slug: 'vietnam',
    adjective: en('Vietnamese'),
    summary: en(
      'An electronic visa for stays of up to 90 days in Vietnam. Each traveler gets their own application. We check it and file it for you.',
    ),
    faqs: independentFaqs('the e-visa'),
    infoRequestTemplates: [...commonInfoRequestTemplates(), photoRetakeTemplateIndependent],
  },
  products: [
    {
      code: 'evisa-single',
      name: en('E-visa · single entry, up to 90 days'),
      entries: 'single',
      validityDays: 90,
      stayDays: 90,
      nationalities: ['ISR'],
      governmentProcessing: {
        amount: 3,
        unit: 'workingDays',
        sourceUrl: 'https://e-services.mps.gov.vn/bocongan/bothutuc/tthc?matt=26277',
        checkedAt: '2026-12-01',
        note: 'Ministry of Public Security, procedure "Issuing electronic visas at the request of foreigners": "Within 03 working days from the date of receiving application for electronic visa and visa fee".',
      },
    },
    {
      code: 'evisa-multiple',
      name: en('E-visa · multiple entry, up to 90 days'),
      entries: 'multiple',
      validityDays: 90,
      stayDays: 90,
      nationalities: ['ISR'],
      governmentProcessing: {
        amount: 3,
        unit: 'workingDays',
        sourceUrl: 'https://e-services.mps.gov.vn/bocongan/bothutuc/tthc?matt=26277',
        checkedAt: '2026-12-01',
        note: 'Ministry of Public Security, procedure "Issuing electronic visas at the request of foreigners": "Within 03 working days from the date of receiving application for electronic visa and visa fee".',
      },
    },
  ],
  fees: {
    service: { amount: 9900, currency: 'ILS', per: 'traveler', placeholder: true },
    government: [
      {
        product: 'evisa-single',
        nationality: 'ISR',
        amount: 2500,
        currency: 'USD',
        per: 'traveler',
        /** Circular 28/2026/TT-BTC, tariff item 1: single-entry visa USD 25. Same on the MPS e-visa procedure page. */
        sourceUrl: 'https://en.baochinhphu.vn/renewed-fees-on-entry-exit-transit-residence-in-viet-nam-111260401112530125.htm',
        checkedAt: '2026-12-01',
        childPricing: {
          finding: 'none',
          sourceUrl: 'https://en.baochinhphu.vn/renewed-fees-on-entry-exit-transit-residence-in-viet-nam-111260401112530125.htm',
          checkedAt: '2026-12-01',
          note: 'No child discount on the single-entry visa: the under-14 rate (USD 25, item 2g) equals the single-entry rate (USD 25).',
        },
      },
      {
        product: 'evisa-multiple',
        nationality: 'ISR',
        amount: 5000,
        currency: 'USD',
        per: 'traveler',
        /** Circular 28/2026/TT-BTC, tariff item 2a: multiple-entry visa valid up to 90 days USD 50. */
        sourceUrl: 'https://en.baochinhphu.vn/renewed-fees-on-entry-exit-transit-residence-in-viet-nam-111260401112530125.htm',
        checkedAt: '2026-12-01',
        /** Item 2g: "for under-14 persons (regardless of validity)" USD 25. */
        ageBands: [{ underAge: 14, amount: 2500 }],
        childPricing: {
          finding: 'bands',
          sourceUrl: 'https://english.luatvietnam.vn/circular-no-28-2026-tt-btc-dated-march-27-2026-of-the-ministry-of-finance-providing-the-rates-and-the-collection-and-remittance-of-charges-and-fees-430424-doc1.html',
          checkedAt: '2026-12-01',
          note: 'Circular 28/2026/TT-BTC tariff item 2g (multiple-entry visas): "For under-14 persons (regardless of validity)" USD 25/visa; also on the Government news portal (en.baochinhphu.vn, 2026-04-01). The e-visa procedure page of the Ministry of Public Security lists only USD 25 / USD 50 without age rules, and evisa.gov.vn could not be read: confirm the portal charges USD 25 for a child at the first real multiple-entry filing.',
        },
      },
    ],
  },
  timing: {
    earliestDaysBeforeArrival: 90,
    latestDaysBeforeArrival: 7,
    passportValidDays: 30,
    passportValidFrom: 'exit',
    typicalDecisionDays: 3,
    filingPromiseHours: 16,
    illustrative: ['earliestDaysBeforeArrival', 'latestDaysBeforeArrival', 'passportValidDays', 'filingPromiseHours'],
  },
  fields: [
    ...sharedFields({
      surname: { page: PERSONAL, name: 'Surname', order: 1, transform: 'upper' },
      givenNames: { page: PERSONAL, name: 'Middle and given name', order: 2, transform: 'upper' },
      sex: { page: PERSONAL, name: 'Sex', order: 3, transform: 'map', map: { F: 'Female', M: 'Male' } },
      dateOfBirth: { page: PERSONAL, name: 'Date of birth (choose "full date"; dd/mm/yyyy)', order: 4, transform: 'dateDMYSlash' },
      nationality: { page: PERSONAL, name: 'Nationality', order: 5, transform: 'map', map: { ISR: 'Israel' } },
      'passport.number': { page: PASSPORT, name: 'Passport number', order: 1, transform: 'upper' },
      'passport.type': { page: PASSPORT, name: 'Type', order: 2, transform: 'map', map: { ordinary: 'Ordinary passport' } },
      'passport.issuingAuthority': { page: PASSPORT, name: 'Place of issue', order: 3, transform: 'none' },
      'passport.issueDate': { page: PASSPORT, name: 'Date of issue (dd/mm/yyyy)', order: 4, transform: 'dateDMYSlash' },
      'passport.expiryDate': { page: PASSPORT, name: 'Expiry date (dd/mm/yyyy)', order: 5, transform: 'dateDMYSlash' },
      homeAddress: {
        page: CONTACT,
        name: 'Permanent residential address',
        order: 1,
        transform: 'none',
        also: [{ page: CONTACT, name: 'Contact address', order: 2 }],
      },
      mobile: { page: CONTACT, name: 'Phone', order: 3, transform: 'e164' },
      // email: deliberately unmapped. The address typed on the portal (twice) is the order's agency
      // mailbox (plan decision 3), named in the portal step below.
    }, {
      // The form has one address box; homeAddress carries it.
      omit: ['home.line1', 'home.line2', 'home.city', 'home.state', 'home.zip', 'home.country'],
      reword: { homeAddress: { label: en('Home address'), hint: en('Your full home address on one line, in English letters.') } },
    }),
    placeOfBirth({ page: PERSONAL, name: 'Place of birth', order: 8, transform: 'none' }),
    text('religion', 'Religion', true, { page: PERSONAL, name: 'Religion', order: 9, transform: 'none' }, {
      hint: en('Write "None" if you have none.'),
      sensitive: true,
      // The portal's religion box is required (the existing filler and the mock always send a value; "None"
      // is accepted as an answer). No "prefer not to say" is known, so the only alternative is not to apply.
      specialCategory: { category: 'religion', reason: 'required_by_destination_government', officialOptional: false },
    }),
    text('emergencyContact.fullName', 'Emergency contact: full name', true, { page: CONTACT, name: 'Emergency contact: full name', order: 4, transform: 'none' }, {
      hint: en('Someone who is not traveling with you.'),
      sensitive: true,
    }),
    text('emergencyContact.address', 'Emergency contact: address', true, { page: CONTACT, name: 'Emergency contact: address', order: 5, transform: 'none' }, { sensitive: true }),
    {
      key: 'emergencyContact.phone',
      sensitive: true,
      label: en('Emergency contact: phone'),
      scope: 'country',
      level: 'traveler',
      type: 'phone',
      required: true,
      official: { page: CONTACT, name: 'Emergency contact: phone', order: 6, transform: 'e164' },
    },
    text('emergencyContact.relationship', 'Emergency contact: relationship to you', true, { page: CONTACT, name: 'Emergency contact: relationship', order: 7, transform: 'none' }, {
      hint: en('For example: parent, sibling, friend.'),
      sensitive: true,
    }),
    occupationByAge({ page: OCCUPATION, name: 'Occupation', order: 1, transform: 'none' }),
    {
      key: 'trip.validFrom',
      label: en('Date you will enter Vietnam'),
      hint: en('The e-visa starts on this date.'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [{ name: 'notPast' }],
      official: {
        page: REQUESTED,
        name: 'Grant e-Visa valid from (dd/mm/yyyy)',
        order: 2,
        transform: 'dateDMYSlash',
        also: [{ page: TRIP, name: 'Intended date of entry (dd/mm/yyyy)', order: 3 }],
      },
    },
    {
      key: 'trip.validTo',
      label: en('Date you will leave Vietnam'),
      hint: en('The e-visa can cover 90 days at most, counting the day you enter.'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [
        { name: 'notBeforeField', params: { field: 'trip.validFrom' } },
        { name: 'maxDaysAfter', params: { days: 89, on: 'arrival' } },
      ],
      official: { page: REQUESTED, name: 'To (dd/mm/yyyy)', order: 3, transform: 'dateDMYSlash' },
    },
    {
      key: 'trip.purpose',
      label: en('Purpose of the trip'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: false,
      options: [{ value: 'tourism', label: en('Tourism') }],
      // We file tourist e-visas only, so there is nothing to ask.
      derived: { kind: 'constant', value: 'tourism' },
      official: { page: TRIP, name: 'Purpose of entry', order: 1, transform: 'map', map: { tourism: 'Tourist' } },
    },
    {
      key: 'trip.entryPort',
      label: en('Where you will enter Vietnam'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: true,
      options: portOptions,
      official: { page: TRIP, name: 'Intended border gate of entry', order: 4, transform: 'map', map: portMap },
    },
    {
      key: 'trip.exitPort',
      label: en('Where you will leave Vietnam'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: true,
      options: portOptions,
      official: { page: TRIP, name: 'Intended border gate of exit', order: 5, transform: 'map', map: portMap },
    },
    {
      key: 'trip.addressInVietnam',
      label: en('Where you will stay in Vietnam'),
      hint: en('Hotel name, street and ward.'),
      scope: 'country',
      level: 'trip',
      type: 'textarea',
      required: true,
      rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 200 } }],
      official: { page: TRIP, name: 'Intended temporary residential address in Viet Nam', order: 6, transform: 'none' },
    },
    {
      key: 'trip.province',
      label: en('Province or city of that address'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: true,
      options: PROVINCES.map((p) => ({ value: p, label: en(p) })),
      official: { page: TRIP, name: 'Province / city (then choose the ward)', order: 7, transform: 'none' },
    },
    {
      key: 'trip.intendedExpensesUsd',
      label: en('Money you plan to spend on the trip, in US dollars'),
      hint: en('A rough whole number for one person. We put the same figure on each traveler\u2019s form.'),
      scope: 'country',
      level: 'trip',
      type: 'number',
      required: true,
      rules: [{ name: 'min', params: { min: 1 } }],
      official: { page: EXPENSES, name: 'Intended expenses (in USD)', order: 1, transform: 'digitsOnly' },
    },
  ],
  documents: [
    {
      kind: 'photo',
      label: en('Face photo'),
      hint: en('Recent, facing the camera, white background, no hat and no glasses. You can take it with your phone.'),
      required: true,
      accept: ['image/jpeg', 'image/png', 'image/heic'],
      maxBytes: 10 * MB,
      sentToGovernment: true,
      convertTo: 'jpeg',
      /** The portal wants a file under 2 MB. */
      maxOutputBytes: 2 * MB - 1,
      /** 4 x 6 cm at 300 dpi, as the filler's crop_photo.py produces. */
      photo: { widthPx: 472, heightPx: 709, background: 'white' },
    },
    {
      kind: 'passportPage',
      label: en('Passport photo page'),
      hint: en('A photo of the whole photo page, sharp and flat.'),
      required: true,
      accept: ['image/jpeg', 'image/png', 'image/heic'],
      maxBytes: 10 * MB,
      sentToGovernment: true,
      convertTo: 'jpeg',
      maxOutputBytes: 2 * MB - 1,
    },
  ],
  declarations: [...serviceDeclarations('the government of Vietnam'), ...governmentDeclaration],
  portal: {
    officialUrl: 'https://evisa.gov.vn/',
    filingUnit: 'person',
    steps: [
      { key: 'openApply', label: en('Open the official site and click "Apply now"'), kind: 'navigate', byHand: false },
      {
        key: 'noticeDeclaration',
        label: en('Read the NOTE and tick both boxes (comply with Vietnamese law; read the instructions), only after checking the traveler accepted the declaration on our site'),
        kind: 'declaration',
        byHand: true,
      },
      { key: 'uploads', label: en('Upload the portrait photo and the passport data page'), kind: 'upload', byHand: false },
      {
        key: 'checkPrefill',
        label: en('The site reads the passport and pre-fills the form: check every pre-filled value against the passport'),
        kind: 'review',
        byHand: true,
      },
      {
        key: 'fillForm',
        label: en(
          'Fill the form: personal, requested information (single or multiple entry as paid), passport, contact, occupation, trip and trip expenses. Email (entered twice): this order’s agency mailbox address',
        ),
        kind: 'fill',
        byHand: false,
      },
      { key: 'review', label: en('Check every field on the review page. The fee is not refunded'), kind: 'review', byHand: true },
      { key: 'captcha', label: en('Type the verification code (CAPTCHA)'), kind: 'captcha', byHand: true },
      { key: 'finalSubmit', label: en('Submit the application'), kind: 'finalSubmit', byHand: true },
      {
        key: 'recordCode',
        label: en('Copy the electronic record code from the page into the filing'),
        kind: 'navigate',
        byHand: true,
      },
      {
        key: 'payment',
        label: en('Pay the government fee: tick "I agree to pay", choose the method, enter the company card and accept the payment terms'),
        kind: 'payment',
        byHand: true,
      },
      { key: 'paymentCode', label: en('Type the bank’s one-time code for the card payment'), kind: 'otp', byHand: true },
    ],
    pages: [PERSONAL, REQUESTED, PASSPORT, CONTACT, OCCUPATION, TRIP, EXPENSES],
    termsCheckedAt: null,
    /** True while plan decision 3's default stands: the agent types the order's agency mailbox on the form. */
    needsMailbox: true,
  },
  verification: {
    fieldsVerified: false,
    eligibilityCheckedAt: '2026-11-27',
    notes: [
      'Drafted from the family filler’s live map (public pages and label keys read on 2026-11-27, nothing typed) and the local mock. No real form page has been seen filled and no filing has been watched.',
      'Unverified: every label and the field order; the page a field sits on; option texts for sex, nationality, passport type and purpose; the border-gate and province lists (the six gates and seven provinces are the mock’s illustrative subset) and the ward list; the unit and format of intended expenses.',
      'Read in the form\u2019s public script on 2026-12-26: place of issue, occupation, employer details and intended expenses are required only for nationalities the portal marks as restricted. Whether Israel is one could not be read, so place of issue and expenses are still asked, occupation is filled in from the age, and the employer details (optional until now) are dropped: company name, position, address and phone. If Israel is not restricted, drop place of issue and expenses too.',
      'Known live questions this config does not ask yet: ID card number, other passports used to enter Vietnam, multiple nationalities, violations of Vietnamese law, other valid passports, contact in Vietnam, intended length of stay (asked apart from the validity dates), ward, Vietnamese phone, visits in the last year, relatives in Vietnam, children under 14 on the same passport, insurance, who covers the expenses, payment method. They must be added before a watched filing can pass.',
      'The six declaration statements are copied word for word from the filler, not from the live page. The seventh ("vnDeclareResidence") stands for the trip section\u2019s commitment to declare temporary residence, whose wording is not recorded. Conditions for fieldsVerified: replace it with the portal\u2019s exact words, compare the other six with the live page, and record any declaration box on the review page (the mock has one).',
      'The stay is limited to 89 days after the entry date (90 counting both days, as the filler counts; the mock allows one more). The entry date may be today in the field rule, while the filler wants a future date; the 7-day apply window covers it. Names and passport numbers are sent in capitals: our choice.',
      'Fees (US$25 single, US$50 multiple) were read on evisa.gov.vn on 2026-11-27. The passport rule (30 days past the visa end) is the mock’s assumption; airlines often want 6 months at entry. Earliest and latest apply days and the filing promise are illustrative.',
      'Portal terms of use have not been read and recorded (termsCheckedAt is null).',
    ].join(' '),
  },
};
