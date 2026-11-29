/**
 * Sri Lanka ETA (Electronic Travel Authorization), eta.gov.lk.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - srilanka-eta-family/targets/live.js: the real application page, read field by field on 2026-11-27
 *    (nothing typed). Field ids in square brackets below come from it.
 *  - srilanka-eta-family/targets/mock.js and srilanka-eta-mock: the local mock (simpler than the live form).
 *  - Memory note reference-srilanka-eta-family: free tourist ETA for Israeli passports since 2026-05-25.
 *
 * NOT verified: the visible labels and their order, the group form, and every page after "Next".
 */
import { commonFaqs, commonInfoRequestTemplates } from '../common-content';
import { serviceDeclarations } from '../service-declarations';
import { occupation, sharedFields } from '../shared-fields';
import type { OfferedCountryInput } from '../types';

const en = (text: string) => ({ en: text });
/** The live form is one page; these are its blocks in the order targets/live.js lists the fields. */
const FORM = 'Application form (one page per applicant)';
const yesNo = { true: 'Yes', false: 'No' };

export const lk: OfferedCountryInput = {
  code: 'LK',
  version: 1,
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
        sourceUrl: 'https://eta.gov.lk/etaslvisa/',
        checkedAt: '2026-11-27',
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
  },
  fields: [
    ...sharedFields({
      surname: { page: FORM, name: 'Surname [surname]', order: 1, transform: 'upper' },
      givenNames: { page: FORM, name: 'Other names [othernames]', order: 2, transform: 'upper' },
      dateOfBirth: {
        page: FORM,
        name: 'Date of birth, entered twice [bdate, reenteredbdate] (calendar field, mm-dd-yyyy)',
        order: 4,
        transform: 'dateMDY',
      },
      sex: { page: FORM, name: 'Gender [gender]', order: 5, transform: 'map', map: { F: 'Female', M: 'Male' } },
      nationality: { page: FORM, name: 'Nationality [national]', order: 6, transform: 'none' },
      'passport.number': {
        page: FORM,
        name: 'Passport number, entered twice [passportno, reenteredpassportno] (max 12)',
        order: 9,
        transform: 'upper',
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
      ],
      official: {
        page: FORM,
        name: 'Title [title]',
        order: 3,
        transform: 'map',
        map: { MR: 'MR', MRS: 'MRS', MS: 'MS', MISS: 'MISS', DR: 'DR' },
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
      label: en('Is this traveler vaccinated against COVID-19?'),
      hint: en('The government form asks this after the main page. We pass on your answer as you give it.'),
      scope: 'country',
      level: 'traveler',
      type: 'boolean',
      required: true,
      official: { page: 'COVID-19 vaccination question (pop-up after Next)', name: 'Vaccinated? Yes / No', order: 1, transform: 'map', map: yesNo },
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
  declarations: serviceDeclarations('the government of Sri Lanka'),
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
      { key: 'confirmDetails', label: en('Tick "I confirm" under the form and click Next'), kind: 'declaration', byHand: true },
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
    termsCheckedAt: null,
    needsMailbox: false,
  },
  verification: {
    fieldsVerified: false,
    eligibilityCheckedAt: '2026-11-27',
    notes: [
      'Drafted from the family filler’s live map (application page read on 2026-11-27, nothing typed) and the local mock. No real filing has been watched.',
      'Unverified: the visible labels and field order (ids in [brackets] are from the page source); option texts for title, gender, purpose and the country lists (ISO-3 codes are the option values; the visible text is not recorded); exact wording of questions 1 to 3 and of the "I confirm" statement; the COVID-19 question; the whole group form; every page after Next (CAPTCHA position, review, submit, acknowledgement).',
      'Whether departure city, airline and flight number are all optional is unverified (only the flight number is recorded as optional).',
      'Timing is illustrative except the passport rule (6 months from arrival) and the 3-month use window: latest apply day, typical decision time and the filing promise are placeholders.',
      'Portal terms of use have not been read and recorded (termsCheckedAt is null).',
    ].join(' '),
  },
};
