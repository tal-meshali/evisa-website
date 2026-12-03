/**
 * Sri Lanka ETA (Electronic Travel Authorization), eta.gov.lk.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - srilanka-eta-family/targets/live.js: the real application page, read field by field on 2026-11-27
 *    (nothing typed). Field ids in square brackets below come from it.
 *  - srilanka-eta-family/targets/mock.js and srilanka-eta-mock: the local mock (simpler than the live form).
 *  - Memory note reference-srilanka-eta-family: free tourist ETA for Israeli passports since 2026-05-25.
 *  - Read by public browsing on 2026-12-01: immigration.gov.lk "Free Tourist Visas for Nationals of 40 Selected
 *    Countries" (Israel no. 16, from 25.05.2026) and the "Visa Fees" page (children of any nationality under 12:
 *    Free). No official page we reached states a processing time, so no `governmentProcessing`.
 *
 * NOT verified: the visible labels and their order, the group form, and every page after "Next".
 */
import { commonFaqs, commonInfoRequestTemplates } from '../../common-content';
import { serviceDeclarationsV1 } from '../../service-declarations';
import { occupation, sharedFields } from '../../shared-fields';
import type { DeclarationInput, OfferedCountryInput } from '../../types';

const en = (text: string) => ({ en: text });
/** The live form is one page; these are its blocks in the order targets/live.js lists the fields. */
const FORM = 'Application form (one page per applicant)';
const COVID = 'COVID-19 vaccination question (pop-up after Next)';
const yesNo = { true: 'Yes', false: 'No' };

/**
 * The form ends with an "I confirm ..." tick box. Its exact wording was never recorded, so the text below
 * says so plainly and states the substance. It must be replaced with the portal's own words after a
 * watched filing (a condition for `fieldsVerified`).
 */
const governmentDeclarations: DeclarationInput[] = [
  {
    key: 'lkConfirm',
    version: 1,
    source: 'government',
    text: en(
      'The Sri Lankan form ends with a statement that begins "I confirm", which we tick for each traveler. We have not yet recorded its exact words. By accepting, I confirm that the details in this application are true and correct.',
    ),
  },
];

export const lkV4: OfferedCountryInput = {
  code: 'LK',
  // v2 (2026-11-30): covidVaccinated marked specialCategory (health). v1 is in history/lk.v1.ts.
  // v3 (2026-12-01): government child band from the local mock (illustrative); in history/lk.v3.ts.
  // v4 (2026-12-01): child band and adult fee confirmed on official pages (sources on the fee below).
  version: 4,
  availability: 'offered',
  content: {
    name: en('Sri Lanka'),
    slug: 'sri-lanka',
    adjective: en('Sri Lankan'),
    summary: en(
      'An electronic travel authorization (ETA) issued by the Sri Lankan government for short tourist visits. We check your application and file it for you.',
    ),
    faqs: [
      ...commonFaqs('the Sri Lankan government', 'the ETA'),
      {
        q: en('Is there a government fee?'),
        a: en(
          'For Israeli passports the government charges nothing for a 30-day tourist ETA (since 25 May 2026). An ETA is still required. You pay only our service fee, shown as a separate line.',
        ),
      },
    ],
    infoRequestTemplates: commonInfoRequestTemplates(),
  },
  products: [
    {
      code: 'tourist-eta-30',
      name: en('Tourist ETA · 30 days, double entry'),
      entries: 'double',
      /** "The ETA must be used within 3 months of issue" (filler README, read on eta.gov.lk 2026-11-27). */
      validityDays: 90,
      stayDays: 30,
      nationalities: ['ISR'],
    },
  ],
  fees: {
    service: { amount: 9900, currency: 'ILS', per: 'traveler', placeholder: true },
    government: [
      {
        product: 'tourist-eta-30',
        nationality: 'ISR',
        amount: 0,
        currency: 'USD',
        per: 'traveler',
        /** Children of any nationality under 12: Free (immigration.gov.lk "Visa Fees"). Israeli adults pay 0 too. */
        ageBands: [{ underAge: 12, amount: 0 }],
        /** Israel is no. 16 of the 40 countries with a free 30-day tourist ETA from 25.05.2026 (an ETA is still required). */
        sourceUrl: 'https://www.immigration.gov.lk/content/files/visa/Free%20Tourist%20Visas%20for%20Nationals%20of%2040%20Selected%20Countries.pdf',
        checkedAt: '2026-12-01',
        childPricing: {
          finding: 'bands',
          sourceUrl: 'https://www.immigration.gov.lk/pages_e.php?id=45',
          checkedAt: '2026-12-01',
          note: 'Department of Immigration and Emigration, "Visa Fees": column "Children of any nationality under the age of 12 years" reads Free. Also on eta.gov.lk Chart 01 (fees from 01.12.2022) and the Sri Lanka High Commission in Pakistan ("Children under 12 years of age are exempted from ETA Processing Fee").',
        },
      },
    ],
  },
  timing: {
    earliestDaysBeforeArrival: 90,
    latestDaysBeforeArrival: 7,
    passportValidDays: 183,
    passportValidFrom: 'arrival',
    typicalDecisionDays: 2,
    filingPromiseHours: 16,
    illustrative: ['latestDaysBeforeArrival', 'typicalDecisionDays', 'filingPromiseHours'],
  },
  fields: [
    ...sharedFields({
      surname: { page: FORM, name: 'Surname [surname]', order: 1, transform: 'upper' },
      givenNames: { page: FORM, name: 'Other names [othernames]', order: 2, transform: 'upper' },
      dateOfBirth: {
        page: FORM,
        name: 'Date of birth [bdate] (calendar field, mm-dd-yyyy)',
        order: 4,
        transform: 'dateMDY',
        also: [{ page: FORM, name: 'Re-enter date of birth [reenteredbdate]', order: 4 }],
      },
      sex: { page: FORM, name: 'Gender [gender]', order: 5, transform: 'map', map: { F: 'Female', M: 'Male' } },
      nationality: { page: FORM, name: 'Nationality [national]', order: 6, transform: 'none' },
      'passport.number': {
        page: FORM,
        name: 'Passport number [passportno] (max 12)',
        order: 9,
        transform: 'upper',
        also: [{ page: FORM, name: 'Re-enter passport number [reenteredpassportno]', order: 9 }],
      },
      'passport.issueDate': { page: FORM, name: 'Passport issued date [pidate] (mm-dd-yyyy)', order: 10, transform: 'dateMDY' },
      'passport.expiryDate': { page: FORM, name: 'Passport expiry date [pedate] (mm-dd-yyyy)', order: 11, transform: 'dateMDY' },
      'home.line1': { page: FORM, name: 'Address line 1 [addone]', order: 19, transform: 'none' },
      'home.line2': { page: FORM, name: 'Address line 2 [addtwo]', order: 20, transform: 'none' },
      'home.city': { page: FORM, name: 'City [city]', order: 21, transform: 'none' },
      'home.state': { page: FORM, name: 'State [state]', order: 22, transform: 'none' },
      'home.zip': { page: FORM, name: 'Zip code [zipcode]', order: 23, transform: 'none' },
      'home.country': { page: FORM, name: 'Country [adcountry]', order: 24, transform: 'none' },
      mobile: { page: FORM, name: 'Mobile number [mobileno]', order: 28, transform: 'e164' },
      // email: deliberately unmapped. The address typed on the government form is the order's agency
      // mailbox (plan decision 3), named in the portal step below, not the traveler's own address.
      // passport.type, passport.issuingAuthority, homeAddress: not on the live form.
    }),
    {
      key: 'title',
      label: en('Title'),
      scope: 'country',
      level: 'traveler',
      type: 'select',
      required: true,
      options: [
        { value: 'MR', label: en('Mr') },
        { value: 'MRS', label: en('Mrs') },
        { value: 'MS', label: en('Ms') },
        { value: 'MISS', label: en('Miss') },
        { value: 'DR', label: en('Dr') },
        { value: 'MASTER', label: en('Master (a boy)') },
      ],
      official: {
        page: FORM,
        name: 'Title [title] (visible option text not recorded; option values MR=01 MRS=02 MISS=03 MS=04 MASTER=05 DR=07)',
        order: 3,
        transform: 'map',
        map: { MR: 'MR', MRS: 'MRS', MS: 'MS', MISS: 'MISS', DR: 'DR', MASTER: 'MASTER' },
      },
    },
    {
      key: 'countryOfBirth',
      label: en('Country of birth'),
      scope: 'country',
      level: 'traveler',
      type: 'country',
      required: true,
      sensitive: true,
      official: { page: FORM, name: 'Country of birth [conbirth]', order: 7, transform: 'none' },
    },
    occupation({ page: FORM, name: 'Occupation [occupation]', order: 8, transform: 'none' }),
    {
      key: 'trip.last14DaysCountry',
      label: en('Country you will be in during the 14 days before you arrive'),
      hint: en('Usually the country you live in.'),
      scope: 'country',
      level: 'trip',
      type: 'country',
      required: true,
      official: { page: FORM, name: 'Country of the last 14 days [fromDeparture]', order: 12, transform: 'none' },
    },
    {
      key: 'trip.arrivalDate',
      label: en('Arrival date'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [{ name: 'notPast' }],
      official: { page: FORM, name: 'Intended arrival date [iadate] (mm-dd-yyyy)', order: 14, transform: 'dateMDY' },
    },
    {
      key: 'trip.departureDate',
      label: en('Departure date'),
      hint: en('The government form does not ask for it. We use it to check the stay is 30 days or less.'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [
        { name: 'notBeforeField', params: { field: 'trip.arrivalDate' } },
        { name: 'maxDaysAfter', params: { days: 30, on: 'arrival' } },
      ],
    },
    {
      key: 'trip.purpose',
      label: en('Purpose of visit'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: true,
      options: [
        { value: 'sightseeing', label: en('Sightseeing or holiday') },
        { value: 'visiting_friends_relatives', label: en('Visiting friends and relatives') },
      ],
      official: {
        page: FORM,
        name: 'Purpose of visit [puofvisit]',
        order: 15,
        transform: 'map',
        map: {
          sightseeing: 'Sightseeing or Holidaying',
          visiting_friends_relatives: 'Visiting friends and relatives',
        },
      },
    },
    {
      key: 'trip.departureCity',
      label: en('City you fly from (optional)'),
      scope: 'country',
      level: 'trip',
      type: 'latinText',
      required: false,
      official: { page: FORM, name: 'Departure city [depcity]', order: 16, transform: 'none' },
    },
    {
      key: 'trip.airline',
      label: en('Airline (optional)'),
      scope: 'country',
      level: 'trip',
      type: 'latinText',
      required: false,
      official: { page: FORM, name: 'Airline [airline]', order: 17, transform: 'none' },
    },
    {
      key: 'trip.flightNumber',
      label: en('Flight number (optional)'),
      scope: 'country',
      level: 'trip',
      type: 'text',
      required: false,
      official: { page: FORM, name: 'Flight number [flightno]', order: 18, transform: 'upper' },
    },
    {
      key: 'trip.addressInSriLanka',
      label: en('Where you will stay in Sri Lanka'),
      hint: en('Hotel name, street and city.'),
      scope: 'country',
      level: 'trip',
      type: 'textarea',
      required: true,
      rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 200 } }],
      official: { page: FORM, name: 'Address in Sri Lanka [addinsl]', order: 25, transform: 'none' },
    },
    {
      key: 'phone',
      label: en('Contact telephone for the order'),
      hint: en('With the country code. Can be the same as the lead traveler’s mobile.'),
      scope: 'country',
      level: 'trip',
      type: 'phone',
      required: true,
      official: { page: FORM, name: 'Telephone number [telephon] (required)', order: 27, transform: 'e164' },
    },
    {
      key: 'visaQuestions.hasResidenceVisa',
      sensitive: true,
      label: en('Does this traveler hold a valid Sri Lankan residence visa?'),
      scope: 'country',
      level: 'traveler',
      type: 'boolean',
      required: true,
      rules: [{ name: 'oneOf', params: { values: [false] }, message: en('We cannot file an ETA online for someone who holds a residence visa.') }],
      official: { page: FORM, name: 'Question 1 (residence visa) [QN1]', order: 29, transform: 'map', map: yesNo },
    },
    {
      key: 'visaQuestions.inSriLankaNow',
      sensitive: true,
      label: en('Is this traveler already in Sri Lanka?'),
      scope: 'country',
      level: 'traveler',
      type: 'boolean',
      required: true,
      rules: [{ name: 'oneOf', params: { values: [false] }, message: en('We cannot file an ETA online for someone who is already in Sri Lanka.') }],
      official: { page: FORM, name: 'Question 2 (already in Sri Lanka) [QN2]', order: 30, transform: 'map', map: yesNo },
    },
    {
      key: 'visaQuestions.hasMultipleEntryVisa',
      sensitive: true,
      label: en('Does this traveler hold a multiple-entry visa to Sri Lanka?'),
      scope: 'country',
      level: 'traveler',
      type: 'boolean',
      required: true,
      rules: [{ name: 'oneOf', params: { values: [false] }, message: en('We cannot file an ETA online for someone who holds a multiple-entry visa.') }],
      official: { page: FORM, name: 'Question 3 (multiple-entry visa) [QN3]', order: 31, transform: 'map', map: yesNo },
    },
    {
      key: 'covidVaccinated',
      sensitive: true,
      // Health data. The portal's COVID-19 pop-up is a Yes / No question with no "prefer not to say"
      // (unverified: never watched on the live site), so the only alternative is not to apply.
      specialCategory: { category: 'health', reason: 'required_by_destination_government', officialOptional: false },
      label: en('Is this traveler vaccinated against COVID-19?'),
      hint: en('The government form asks this after the main page. We pass on your answer as you give it.'),
      scope: 'country',
      level: 'traveler',
      type: 'boolean',
      required: true,
      official: { page: COVID, name: 'Vaccinated? Yes / No', order: 1, transform: 'map', map: yesNo },
    },
  ],
  documents: [
    {
      kind: 'passportPage',
      label: en('Passport photo page'),
      hint: en('The government asks for no upload. We use it only to check your details before filing.'),
      required: true,
      accept: ['image/jpeg', 'image/png', 'image/heic', 'application/pdf'],
      maxBytes: 10 * 1024 * 1024,
      sentToGovernment: false,
    },
  ],
  declarations: [...serviceDeclarationsV1('the government of Sri Lanka'), ...governmentDeclarations],
  portal: {
    officialUrl: 'https://eta.gov.lk/etaslvisa/',
    filingUnit: 'group',
    maxGroup: 10,
    steps: [
      { key: 'openApply', label: en('Open the official ETA site and choose Apply'), kind: 'navigate', byHand: false },
      { key: 'acceptTerms', label: en('Read the Terms & Conditions and choose "I Agree"'), kind: 'terms', byHand: true },
      {
        key: 'chooseApplication',
        label: en('Under Tourist ETA choose "Apply for an Individual" (1 traveler) or "Apply for a Group" (2 to 10 travelers)'),
        kind: 'navigate',
        byHand: false,
      },
      {
        key: 'fillApplicants',
        label: en(
          'Fill the application form for each traveler. Requested visa days: 30. Email (entered twice): this order’s agency mailbox address',
        ),
        kind: 'fill',
        byHand: false,
      },
      {
        key: 'confirmDetails',
        label: en('Tick "I confirm" under the form and click Next, only after checking the traveler accepted the declarations on our site'),
        kind: 'declaration',
        byHand: true,
      },
      {
        key: 'covidQuestion',
        label: en('Answer the COVID-19 vaccination question with the traveler’s own answer'),
        kind: 'declaration',
        byHand: true,
      },
      { key: 'captcha', label: en('Solve the reCAPTCHA'), kind: 'captcha', byHand: true },
      {
        key: 'review',
        label: en('Check every field against the passport, especially passport number, nationality and date of birth'),
        kind: 'review',
        byHand: true,
      },
      { key: 'finalSubmit', label: en('Submit the application'), kind: 'finalSubmit', byHand: true },
      {
        key: 'payment',
        label: en('Government fee: none expected for Israeli passports. If the portal shows a fee, stop and pay it on the company card'),
        kind: 'payment',
        byHand: true,
      },
      {
        key: 'recordReference',
        label: en('Copy the reference number from the acknowledgement into the filing'),
        kind: 'navigate',
        byHand: true,
      },
    ],
    pages: [FORM, COVID],
    termsCheckedAt: null,
    /** True while plan decision 3's default stands: the agent types the order's agency mailbox on the form. */
    needsMailbox: true,
  },
  verification: {
    fieldsVerified: false,
    eligibilityCheckedAt: '2026-11-27',
    notes: [
      'Drafted from the family filler’s live map (application page read on 2026-11-27, nothing typed) and the local mock. No real filing has been watched.',
      'Unverified: the visible labels and field order (ids in [brackets] are from the page source); option texts for title, gender, purpose and the country lists (ISO-3 codes are the option values; the visible text is not recorded); exact wording of questions 1 to 3 and of the "I confirm" statement; the COVID-19 question; the whole group form; every page after Next (CAPTCHA position, review, submit, acknowledgement).',
      'Whether departure city, airline and flight number are all optional is unverified (only the flight number is recorded as optional).',
      'Conditions for fieldsVerified: replace the "lkConfirm" declaration with the portal\u2019s exact "I confirm" wording; record the wording of questions 1 to 3 and of the COVID-19 question; record any declaration box on the review page.',
      'Names and passport numbers are sent in capitals: our choice, as passports print them; the filler sends them as typed.',
      'Timing is illustrative except the passport rule (6 months from arrival) and the 3-month use window: latest apply day, typical decision time and the filing promise are placeholders.',
      'Portal terms of use have not been read and recorded (termsCheckedAt is null).',
    ].join(' '),
  },
};
