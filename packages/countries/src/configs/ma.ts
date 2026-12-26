/**
 * Morocco eVisa, acces-maroc.ma.
 *
 * Sources (all local, see docs/squads/backend/COUNTRIES-ASSUMPTIONS.md):
 *  - morocco-evisa-family/targets/live.js: option texts of the home-page eligibility check, the page
 *    sequence, the field groups and the dd/MM/yyyy date format, seen during one real application on
 *    2026-11-27. Names in [brackets] are the form's own model names from that file.
 *  - morocco-evisa-family/fill.js: the seven travel conditions as recorded there.
 *  - morocco-evisa-mock: the local mock (sex and address in Morocco come from it).
 *  - Memory note reference-morocco-evisa-portal: fees seen on the portal on 2026-11-27.
 *  - acces-maroc.ma "Conditions utilisation eVisa - An.pdf" (official conditions of use, read 2026-12-01 by
 *    public browsing): the government's stated processing time, 72 hours standard / 24 hours express
 *    "(working days in Morocco)"; no age-based fee or fee exemption is stated.
 *
 *  - The portal's own public front-end script (app.js, saved 2026-12-25): the limit of 10 travelers per request
 *    and how family members are added. Read in the script, not seen on the live pages.
 *
 * NOT verified: visible labels, field order, where sex and the address in Morocco sit on the live form,
 * the family members' pages as shown live, validation and payment.
 */
import { commonInfoRequestTemplates, independentFaqs, photoRetakeTemplateIndependent } from '../common-content';
import { serviceDeclarations } from '../service-declarations';
import { occupation, placeOfBirth, sharedFields } from '../shared-fields';
import type { DeclarationInput, OfferedCountryInput } from '../types';

const en = (text: string) => ({ en: text });

const CHECK = 'Home page: "Do I need a visa?" check';
const PERSONAL = 'Personal information';
const PASSPORT = 'Personal information: passport';
const TRIP = 'Further information: trip';
const ELIGIBILITY = 'Eligibility (first step of the form)';
/** Every page the portal shows, in its order. Pages without a mapped field are listed too. */
const PAGES = [CHECK, 'Email verification', ELIGIBILITY, 'Travel conditions', PERSONAL, PASSPORT, TRIP, 'Attachments'];
const MB = 1024 * 1024;

/**
 * The seven statements the portal makes the applicant tick ("Travel Conditions" page), copied word for
 * word from the family filler's fill.js (not from the live page). They are shown to the traveler, who accepts them for everyone on the
 * order, so the agent never ticks a statement the traveler did not make.
 */
const travelConditions: DeclarationInput[] = [
  { key: 'maRefusedNotRefundable', version: 1, source: 'government', text: en('Any refused request is non-refundable') },
  { key: 'maTravelingForTourism', version: 1, source: 'government', text: en('I am traveling for tourism purposes') },
  {
    key: 'maInformationAccurate',
    version: 1,
    source: 'government',
    text: en('I certify the accuracy of the information provided; in case of error my request will be refused'),
  },
  { key: 'maPassportValidOnExit', version: 1, source: 'government', text: en('I have a valid passport when leaving Morocco') },
  { key: 'maHotelOrInvitation', version: 1, source: 'government', text: en('I have hotel reservation or an invitation') },
  { key: 'maReturnTicket', version: 1, source: 'government', text: en('I have return ticket') },
  {
    key: 'maSufficientFunds',
    version: 1,
    source: 'government',
    text: en('I have sufficient financial means (70 EUR per day minimum)'),
  },
];

export const ma: OfferedCountryInput = {
  code: 'MA',
  /**
   * v2 (2026-12-01): express is the urgent track of the standard eVisa (Tal: urgent = the government's urgent track).
   * v3 (2026-12-01): the government's stated processing time on each product; child pricing recorded as not
   * stated by any official source. v2 is in history/ma.v2.ts.
   * v4 (2026-12-03): traveler-facing copy reworded as an independent service. v3 is in history/ma.v3.ts.
   * v7 (2026-12-25): at most 10 travelers per request (the portal's own limit), and the family steps as the
   * portal does them. v6 is in history/ma.v6.ts.
   * v8 (2026-12-26): the passport issuing authority and the home address are no longer asked (Tal); the country
   * of residence stays. v7 is in history/ma.v7.ts.
   */
  version: 8,
  availability: 'offered',
  content: {
    name: en('Morocco'),
    slug: 'morocco',
    adjective: en('Moroccan'),
    summary: en(
      'An electronic visa for short tourist visits to Morocco. We check your application and file it for you.',
    ),
    faqs: independentFaqs('the eVisa'),
    infoRequestTemplates: [...commonInfoRequestTemplates(), photoRetakeTemplateIndependent],
  },
  products: [
    {
      code: 'evisa-standard',
      /** v2: no processing time in the name (the government decides; the portal says 72 working hours). */
      name: en('eVisa · single entry'),
      entries: 'single',
      validityDays: 180,
      stayDays: 30,
      nationalities: ['ISR'],
      track: 'standard',
      /** The portal's "Processing" choice: Standard (72 working hours) or Express (24 working hours). */
      urgentProduct: 'evisa-express',
      /** The government's own statement, not our promise (Tal 2026-12-01: "in Morocco regular is 72 hours and urgent is 24"). */
      governmentProcessing: {
        amount: 72,
        unit: 'workingHours',
        sourceUrl: 'https://www.acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf',
        checkedAt: '2026-12-01',
        note: 'Conditions of use: "72 hours (working days in Morocco) for the standard visa".',
      },
    },
    {
      code: 'evisa-express',
      /** v2: the portal's "Express" processing (24 working hours on the portal; not promised to travelers). */
      name: en('eVisa · single entry, urgent track (Express)'),
      entries: 'single',
      validityDays: 180,
      stayDays: 30,
      nationalities: ['ISR'],
      /** Filed with Processing = Express. Reached only by choosing "urgent" on evisa-standard. */
      track: 'urgent',
      /** The government's own statement, not our promise (Tal 2026-12-01: "in Morocco regular is 72 hours and urgent is 24"). */
      governmentProcessing: {
        amount: 24,
        unit: 'workingHours',
        sourceUrl: 'https://www.acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf',
        checkedAt: '2026-12-01',
        note: 'Conditions of use: "24 hours (working days in Morocco) for the express visa".',
      },
    },
  ],
  fees: {
    service: { amount: 9900, currency: 'ILS', per: 'traveler', placeholder: true },
    government: [
      {
        product: 'evisa-standard',
        nationality: 'ISR',
        amount: 77000,
        currency: 'MAD',
        per: 'traveler',
        /** Seen on the portal's price choice on 2026-11-27 (Tal's own application); not readable from our environment on 2026-12-01. */
        sourceUrl: 'https://www.acces-maroc.ma',
        checkedAt: '2026-11-27',
        childPricing: {
          finding: 'notStated',
          sourceUrl: 'https://www.acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf',
          checkedAt: '2026-12-01',
          note: 'The official conditions of use state no age-based fee or exemption (minors under 18 only need a parent or legal representative to enter). The portal home page is script-only and its price table could not be read from our environment. No official child price found, so no band. Confirm on the portal payment page at the first real filing with a child.',
        },
      },
      {
        product: 'evisa-express',
        nationality: 'ISR',
        amount: 110000,
        currency: 'MAD',
        per: 'traveler',
        /** Seen on the portal's price choice on 2026-11-27 (Tal's own application); not readable from our environment on 2026-12-01. */
        sourceUrl: 'https://www.acces-maroc.ma',
        checkedAt: '2026-11-27',
        childPricing: {
          finding: 'notStated',
          sourceUrl: 'https://www.acces-maroc.ma/assets/docs/Conditions%20utilisation%20eVisa%20-%20An.pdf',
          checkedAt: '2026-12-01',
          note: 'The official conditions of use state no age-based fee or exemption (minors under 18 only need a parent or legal representative to enter). The portal home page is script-only and its price table could not be read from our environment. No official child price found, so no band. Confirm on the portal payment page at the first real filing with a child.',
        },
      },
    ],
  },
  timing: {
    earliestDaysBeforeArrival: 150,
    latestDaysBeforeArrival: 7,
    /**
     * The conditions of use say: valid 90 days or more from the application day, and past the departure
     * date. On 2026-12-12 the live portal refused a passport expiring 10 days after the trip's exit date
     * with "The validity of your passport must be greater than 90 days", and the form could not
     * continue. Which date the portal counts from is unknown, so we use the latest one it could use, the
     * exit date, and "greater than": expiry must be at least 91 days after exit (`checkPassportValidity`
     * passes when expiry >= exit + passportValidDays). Exit + 91 is also later than application day + 90,
     * so this covers the written rule too.
     */
    passportValidDays: 91,
    passportValidFrom: 'exit',
    /** Standard processing (72 working hours). Each product's `governmentProcessing` holds the government's stated time. */
    typicalDecisionDays: 3,
    filingPromiseHours: 16,
    illustrative: ['earliestDaysBeforeArrival', 'latestDaysBeforeArrival', 'typicalDecisionDays', 'filingPromiseHours'],
  },
  fields: [
    ...sharedFields({
      nationality: {
        page: CHECK,
        name: 'Nationality (first list)',
        order: 1,
        transform: 'map',
        map: { ISR: 'ISRAEL' },
        also: [
          { page: ELIGIBILITY, name: 'Nationality [nationaliteActuel]', order: 1 },
          { page: PERSONAL, name: 'Nationality [nationaliteActuel]', order: 7 },
        ],
      },
      'home.country': {
        page: CHECK,
        name: 'Country of residence (second list)',
        order: 2,
        transform: 'map',
        map: { ISR: 'ISRAEL' },
        also: [{ page: ELIGIBILITY, name: 'Country of residence [refPaysResidence]', order: 2 }],
      },
      'passport.type': {
        page: CHECK,
        name: 'Passport type (third list)',
        order: 3,
        transform: 'map',
        map: { ordinary: 'ORDINARY PASSPORT' },
        also: [
          { page: ELIGIBILITY, name: 'Passport type [refTypePasseport]', order: 4 },
          { page: PASSPORT, name: 'Passport type [refTypePasseport]', order: 1 },
        ],
      },
      surname: { page: PERSONAL, name: 'Surname [nom]', order: 1, transform: 'upper' },
      givenNames: { page: PERSONAL, name: 'Given names [prenom]', order: 2, transform: 'upper' },
      dateOfBirth: {
        page: PERSONAL,
        name: 'Date of birth [dateNaissance] (dd/MM/yyyy)',
        order: 3,
        transform: 'dateDMYSlash',
        // The Eligibility step asks for it first: the emailed link carries no date of birth.
        also: [{ page: ELIGIBILITY, name: 'Date of birth [dateNaissance] (dd/MM/yyyy)', order: 3 }],
      },
      mobile: {
        page: PERSONAL,
        name: 'Telephone [telephone] (pick the country in the flag list, then the national number)',
        order: 5,
        transform: 'e164',
      },
      sex: { page: PERSONAL, name: 'Sex (from the mock; not seen on the live form)', order: 9, transform: 'map', map: { F: 'Female', M: 'Male' } },
      'passport.number': { page: PASSPORT, name: 'Passport number [numPasseport]', order: 2, transform: 'upper' },
      'passport.issueDate': { page: PASSPORT, name: 'Date of issue [dateDelivrance] (dd/MM/yyyy)', order: 4, transform: 'dateDMYSlash' },
      'passport.expiryDate': { page: PASSPORT, name: 'Date of expiry [dateExpiration] (dd/MM/yyyy)', order: 5, transform: 'dateDMYSlash' },
      // email: deliberately unmapped. The address typed on the portal is the order's agency mailbox
      // (plan decision 3): the portal emails the link and the one-time code there.
    }, {
      // The portal asks only for the country of residence (home.country), and for the country that issued the
      // passport (passport.issuingCountry below), so the traveler is not asked for the rest.
      omit: ['passport.issuingAuthority', 'home.line1', 'home.line2', 'home.city', 'home.state', 'home.zip', 'homeAddress'],
    }),
    placeOfBirth({ page: PERSONAL, name: 'Place of birth [lieuNaissance]', order: 4, transform: 'none' }),
    occupation({
      page: PERSONAL,
      name: 'Profession [refProfession] (a list of 124 options on the live form: choose the closest; "Employee" exists)',
      order: 8,
      transform: 'none',
    }),
    {
      key: 'passport.issuingCountry',
      label: en('Country that issued the passport'),
      scope: 'country',
      level: 'traveler',
      type: 'country',
      required: true,
      sensitive: true,
      official: { page: PASSPORT, name: 'Country of issue [refPaysDelivrance]', order: 3, transform: 'map', map: { ISR: 'ISRAEL' } },
    },
    {
      key: 'trip.purpose',
      label: en('Purpose of the trip'),
      hint: en('We file tourist eVisas only.'),
      scope: 'country',
      level: 'trip',
      type: 'select',
      required: true,
      options: [{ value: 'tourism', label: en('Tourism') }],
      official: { page: CHECK, name: 'Purpose (fifth list)', order: 5, transform: 'map', map: { tourism: 'TOURIST' } },
    },
    {
      key: 'trip.arrivalDate',
      label: en('Arrival date'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [{ name: 'notPast' }],
      official: { page: TRIP, name: 'Arrival date [dateArrivee] (dd/MM/yyyy)', order: 1, transform: 'dateDMYSlash' },
    },
    {
      key: 'trip.departureDate',
      label: en('Departure date'),
      scope: 'country',
      level: 'trip',
      type: 'date',
      required: true,
      rules: [
        { name: 'notBeforeField', params: { field: 'trip.arrivalDate' } },
        { name: 'maxDaysAfter', params: { days: 30, on: 'arrival' } },
      ],
      official: { page: TRIP, name: 'Exit date [dateSortie] (dd/MM/yyyy)', order: 2, transform: 'dateDMYSlash' },
    },
    {
      key: 'trip.addressInMorocco',
      label: en('Where you will stay in Morocco'),
      hint: en('Hotel name, street and city.'),
      scope: 'country',
      level: 'trip',
      type: 'textarea',
      required: true,
      rules: [{ name: 'latinOnly' }, { name: 'maxLength', params: { max: 200 } }],
      official: { page: TRIP, name: 'Address in Morocco (from the mock; not seen on the live form)', order: 3, transform: 'none' },
    },
    {
      key: 'trip.entryPoint',
      label: en('Port of entry (optional)'),
      hint: en('The airport or port where you will enter Morocco. Helps us if we are asked for it later.'),
      scope: 'country',
      level: 'trip',
      type: 'latinText',
      required: false,
    },
    {
      key: 'trip.flightNumbers',
      label: en('Flight numbers (optional)'),
      scope: 'country',
      level: 'trip',
      type: 'text',
      required: false,
    },
  ],
  documents: [
    {
      kind: 'photo',
      label: en('Face photo'),
      hint: en('A colour photo taken in the last 6 months, on a plain white background. You can take it with your phone.'),
      required: true,
      accept: ['image/jpeg', 'image/png', 'image/heic'],
      maxBytes: 10 * MB,
      sentToGovernment: true,
      convertTo: 'jpeg',
      maxOutputBytes: 1 * MB,
      /** 35 x 45 mm at 300 dpi, as the filler's crop_photo.py produces. */
      photo: { widthPx: 413, heightPx: 531, background: 'plain white' },
    },
    {
      kind: 'passportPage',
      label: en('Passport photo page'),
      hint: en('A photo or scan of the whole photo page.'),
      required: true,
      accept: ['image/jpeg', 'image/png', 'image/heic', 'application/pdf'],
      maxBytes: 10 * MB,
      sentToGovernment: true,
      convertTo: 'pdf',
      maxOutputBytes: 1 * MB,
    },
  ],
  declarations: [...serviceDeclarations('the government of Morocco'), ...travelConditions],
  portal: {
    officialUrl: 'https://www.acces-maroc.ma',
    filingUnit: 'family',
    /** The portal's script (app.js, saved 2026-12-25): MAX_EVISA_DEMANDE_PAR_DOSSIER = 10, "Add beneficiary" is disabled at 10 rows. */
    maxGroup: 10,
    pages: PAGES,
    steps: [
      {
        key: 'eligibilityCheck',
        label: en(
          'On the home page fill "Do I need a visa?": nationality, residence, passport type, event: No, purpose, other visa: NONE. Click CHECK, then "Apply for eVisa"',
        ),
        kind: 'fill',
        byHand: false,
      },
      {
        key: 'enterEmail',
        label: en('Type this order’s agency mailbox address twice'),
        kind: 'fill',
        byHand: false,
      },
      { key: 'acceptTerms', label: en('Read the General Terms and tick the box'), kind: 'terms', byHand: true },
      { key: 'captcha', label: en('Solve the CAPTCHA if one is shown, then click Enter'), kind: 'captcha', byHand: true },
      { key: 'openEmailLink', label: en('Open the link the portal emailed to the agency mailbox'), kind: 'emailLink', byHand: true },
      {
        key: 'oneTimeCode',
        label: en('Type the 6-digit code from the second email (valid 10 minutes) and click Verify'),
        kind: 'otp',
        byHand: true,
      },
      {
        key: 'confirmEligibility',
        label: en('Eligibility step: check the pre-filled values, type the date of birth (the link does not carry it) and click Next'),
        kind: 'fill',
        byHand: false,
      },
      {
        key: 'travelConditions',
        label: en('Tick the seven travel conditions, only after checking the traveler accepted all seven on our site'),
        kind: 'declaration',
        byHand: true,
      },
      {
        key: 'personalInformation',
        label: en('Fill Personal Information for the lead applicant. Clicking Next creates the request code: copy it into the filing'),
        kind: 'fill',
        byHand: false,
      },
      {
        key: 'furtherInformation',
        label: en('Fill Further Information: trip dates and address, and processing speed as paid (standard or express)'),
        kind: 'fill',
        byHand: false,
      },
      {
        key: 'attachments',
        label: en('Attachments: upload the PHOTO (JPG) and PASSPORT (PDF), then Save. For each family member click "Add beneficiary" on the page that follows and do the same steps again from Eligibility (nothing is pre-filled for them)'),
        kind: 'upload',
        byHand: false,
      },
      { key: 'review', label: en('Check every field against the passports, and that each passport is valid more than 90 days after the exit date. Validation is final and the fee is not refunded'), kind: 'review', byHand: true },
      { key: 'finalSubmit', label: en('Validate the application'), kind: 'finalSubmit', byHand: true },
      {
        key: 'payment',
        label: en('Pay the government fee on the Treasury payment page with the company card, including the bank’s 3-D Secure code'),
        kind: 'payment',
        byHand: true,
      },
      {
        key: 'recordReference',
        label: en('Copy the application number from the page or the confirmation email into the filing'),
        kind: 'navigate',
        byHand: true,
      },
    ],
    /** "Conditions utilisation eVisa", read on 2026-11-27 (family filler README). */
    termsCheckedAt: '2026-11-27',
    needsMailbox: true,
  },
  verification: {
    fieldsVerified: false,
    eligibilityCheckedAt: '2026-11-27',
    notes: [
      'Drafted from the family filler’s live notes (one real application on 2026-11-27 reached Personal Information) and the local mock. The field list has not been confirmed by a watched filing.',
      'Unverified: visible labels and field order (names in [brackets] are the form’s model names); whether the live form asks for sex and the address in Morocco (both come from the mock only); the passport block’s page; the profession list (124 options, only "Employee" recorded); country of issue is a country list on the live form (we ask for the issuing country, not the issuing authority); the family members’ pages (how they are added is known from the portal’s script, read 2026-12-25, not seen live); validation and payment; whether a CAPTCHA appears on the email step.',
      'The seven travel conditions are copied word for word from the filler, not from the live page. Conditions for fieldsVerified: compare them with the live page, and record any declaration box on the review page (the mock has one).',
      'The telephone is sent as +972...; the live widget wants the country picked from a flag list and the national number typed. Names and passport numbers are sent in capitals: our choice.',
      'The portal takes at most 10 travelers in one request (its script, read 2026-12-25). Timing is illustrative except the 30-day stay and the 180-day validity. The official passport rule is 90 days from the application day and valid past departure; the live portal refused (2026-12-12) a passport valid less than 90 days past the trip with "must be greater than 90 days", reference date unknown. The config requires 91 days from exit, which covers both readings. The decision time is the standard one; express is about 1 business day.',
      'Fees were seen on the portal on 2026-11-27. The traveler’s own email is not typed on the portal: the agency mailbox is (plan decision 3, pending).',
    ].join(' '),
  },
};
