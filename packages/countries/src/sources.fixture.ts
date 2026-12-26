/**
 * Test fixture: what the SOURCES say, typed by hand from the fillers and the project notes, independently
 * of the configs. The tests compare each config with this file, so a field that is missing from a config
 * and from its own test cannot go unnoticed: every id the fillers know must be mapped, named in a step,
 * covered by a declaration, typed from the agency mailbox, or listed as a known gap.
 *
 * LK: also the portal's saved application page. Sources: <filler>/targets/live.js, <filler>/targets/mock.js, <filler>/fill.js, and the notes
 * reference-srilanka-eta-family, reference-morocco-evisa-portal, reference-vietnam-evisa-family.
 * Entries are in the order the source lists them.
 */
export type SourceEntry = { id: string } & (
  | { key: string; page?: string; named?: string } // mapped to this config field (on this page, with this text in the name)
  | { step: string; mention: string } // set by the agent in this step; the label must say so
  | { stepKind: string } // done in a step of this kind
  | { mailbox: true } // the agency mailbox is typed, not a traveler answer
  | { declaration: string } // covered by this government declaration key
  | { document: 'photo' | 'passportPage' } // an upload the portal takes
  | { notMapped: string } // deliberately unmapped; the reason
  | { notAsked: string } // known gap; this phrase must appear in verification.notes
);

export interface CountrySource {
  live: SourceEntry[];
  mock: SourceEntry[];
  /** Portal pages in the live order. */
  pages: string[];
  /** Statements recorded word for word in fill.js. */
  statements: string[];
  /** Statements known to exist whose wording was never recorded (government declaration keys). */
  unrecordedStatements: string[];
  /** Step kinds in the order the filler's flow meets them (first occurrence of each). */
  stepChain: string[];
  /** Government fees as the notes record them: [entries, amount in minor units, currency]. */
  fees: Array<[entries: string, amountMinor: number, currency: string]>;
  feesCheckedAt: string;
  /** Host of the official page the adult fees were read on (the portal itself, or another government site). */
  feesSourceHost: string;
  filingUnit: 'group' | 'family' | 'person';
}

const b = (id: string, key: string, page?: string): SourceEntry => ({ id, key, named: `[${id}]`, ...(page ? { page } : {}) });

const LK_FORM = 'Application form (one page per applicant)';
const MA_CHECK = 'Home page: "Do I need a visa?" check';
const MA_ELIG = 'Eligibility (first step of the form)';
const MA_PERSONAL = 'Personal information';
const MA_PASSPORT = 'Personal information: passport';
const MA_TRIP = 'Further information: trip';

export const SOURCES: Record<'LK' | 'MA' | 'VN', CountrySource> = {
  LK: {
    filingUnit: 'group',
    // targets/live.js, "Page 3, ONE page holds ..." in the order listed there.
    live: [
      b('surname', 'surname', LK_FORM),
      b('othernames', 'givenNames', LK_FORM),
      b('title', 'title', LK_FORM),
      b('bdate', 'dateOfBirth', LK_FORM),
      b('reenteredbdate', 'dateOfBirth', LK_FORM),
      b('gender', 'sex', LK_FORM),
      b('national', 'nationality', LK_FORM),
      b('conbirth', 'countryOfBirth', LK_FORM),
      { id: 'occupation', notAsked: 'occupation' },
      b('passportno', 'passport.number', LK_FORM),
      b('reenteredpassportno', 'passport.number', LK_FORM),
      b('pidate', 'passport.issueDate', LK_FORM),
      b('pedate', 'passport.expiryDate', LK_FORM),
      b('fromDeparture', 'trip.last14DaysCountry', LK_FORM),
      { id: 'RequestedVisaDays', step: 'fillApplicants', mention: 'Requested visa days: 30' },
      b('iadate', 'trip.arrivalDate', LK_FORM),
      b('puofvisit', 'trip.purpose', LK_FORM),
      { id: 'depcity', notAsked: 'port of departure' },
      { id: 'airline', notAsked: 'airline' },
      { id: 'flightno', notAsked: 'flight number' },
      b('addone', 'home.line1', LK_FORM),
      { id: 'addtwo', notAsked: 'address line 2' },
      b('city', 'home.city', LK_FORM),
      b('state', 'home.state', LK_FORM),
      { id: 'zipcode', notAsked: 'zip code' },
      b('adcountry', 'home.country', LK_FORM),
      b('addinsl', 'trip.addressInSriLanka', LK_FORM),
      { id: 'email', mailbox: true },
      { id: 'reenteremail', mailbox: true },
      b('telephon', 'mobile', LK_FORM),
      { id: 'mobileno', notAsked: 'mobile' },
      b('QN1', 'visaQuestions.hasResidenceVisa', LK_FORM),
      b('QN2', 'visaQuestions.inSriLankaNow', LK_FORM),
      b('QN3', 'visaQuestions.hasMultipleEntryVisa', LK_FORM),
      { id: 'conf', declaration: 'lkConfirm' },
      { id: 'COVID-vaccination Yes/No modal', key: 'covidVaccinated' },
      { id: 'terms', stepKind: 'terms' },
      { id: 'reCAPTCHA', stepKind: 'captcha' },
    ],
    // targets/mock.js: applicant.fields, applicant.selects, contact.fields.
    mock: [
      { id: 'surname', key: 'surname' },
      { id: 'givenNames', key: 'givenNames' },
      { id: 'dateOfBirth', key: 'dateOfBirth' },
      { id: 'countryOfBirth', key: 'countryOfBirth' },
      { id: 'occupation', notAsked: 'occupation' },
      { id: 'passportNumber', key: 'passport.number' },
      { id: 'passportIssueDate', key: 'passport.issueDate' },
      { id: 'passportExpiryDate', key: 'passport.expiryDate' },
      { id: 'arrivalDate', key: 'trip.arrivalDate' },
      { id: 'addressInSriLanka', key: 'trip.addressInSriLanka' },
      { id: 'homeAddress', notMapped: 'the live form takes the address in parts (home.*)' },
      { id: 'title', key: 'title' },
      { id: 'sex', key: 'sex' },
      { id: 'nationality', key: 'nationality' },
      { id: 'purpose', key: 'trip.purpose' },
      { id: 'email', mailbox: true },
      { id: 'confirmEmail', mailbox: true },
      { id: 'phone', key: 'mobile' },
      { id: 'terms', stepKind: 'terms' },
      { id: 'declaration', stepKind: 'declaration' },
    ],
    pages: [LK_FORM, 'COVID-19 vaccination question (pop-up after Next)'],
    // The saved application page, word for word.
    statements: ['I would like to confirm the above information is correct.'],
    unrecordedStatements: [],
    stepChain: ['terms', 'fill', 'declaration', 'finalSubmit', 'payment'],
    fees: [['double', 0, 'USD']],
    /** immigration.gov.lk "Free Tourist Visas for Nationals of 40 Selected Countries" (Israel no. 16), read 2026-12-01. */
    feesCheckedAt: '2026-12-01',
    feesSourceHost: 'www.immigration.gov.lk',
  },
  MA: {
    filingUnit: 'family',
    // targets/live.js: home-page widget order, then the verification page, then the stepper's models.
    live: [
      { id: 'nationality', key: 'nationality', page: MA_CHECK },
      { id: 'residence', key: 'home.country', page: MA_CHECK },
      { id: 'passport type', key: 'passport.type', page: MA_CHECK },
      { id: 'event?', step: 'eligibilityCheck', mention: 'event: No' },
      { id: 'purpose', key: 'trip.purpose', page: MA_CHECK },
      { id: 'other visa', step: 'eligibilityCheck', mention: 'other visa: NONE' },
      { id: 'eVisaVerifCtrl.mail', mailbox: true },
      { id: 'eVisaVerifCtrl.confirmMail', mailbox: true },
      { id: 'eVisaVerifCtrl.cgvAccepted', stepKind: 'terms' },
      { id: 'emailed link', stepKind: 'emailLink' },
      { id: 'eVisaCrtl.otpCode', stepKind: 'otp' },
      b('nationaliteActuel', 'nationality', MA_ELIG),
      b('refPaysResidence', 'home.country', MA_ELIG),
      b('dateNaissance', 'dateOfBirth', MA_ELIG),
      b('refTypePasseport', 'passport.type', MA_ELIG),
      { id: 'refCategoriesVisa', step: 'confirmEligibility', mention: 'pre-filled' },
      { id: 'refTypeVisaAdditionnel', step: 'confirmEligibility', mention: 'pre-filled' },
      { id: 'eVisaCrtl.options[$index]', stepKind: 'declaration' },
      b('nom', 'surname', MA_PERSONAL),
      b('prenom', 'givenNames', MA_PERSONAL),
      b('dateNaissance', 'dateOfBirth', MA_PERSONAL),
      b('lieuNaissance', 'placeOfBirth', MA_PERSONAL),
      b('telephone', 'mobile', MA_PERSONAL),
      { id: 'mail', mailbox: true },
      b('nationaliteActuel', 'nationality', MA_PERSONAL),
      b('refProfession', 'occupation', MA_PERSONAL),
      b('refTypePasseport', 'passport.type', MA_PASSPORT),
      b('numPasseport', 'passport.number', MA_PASSPORT),
      b('refPaysDelivrance', 'passport.issuingCountry', MA_PASSPORT),
      b('dateDelivrance', 'passport.issueDate', MA_PASSPORT),
      b('dateExpiration', 'passport.expiryDate', MA_PASSPORT),
      b('dateArrivee', 'trip.arrivalDate', MA_TRIP),
      b('dateSortie', 'trip.departureDate', MA_TRIP),
      { id: 'PHOTO', document: 'photo' },
      { id: 'PASSPORT', document: 'passportPage' },
    ],
    // targets/mock.js: applicant, trip, documents.
    mock: [
      { id: 'surname', key: 'surname' },
      { id: 'givenNames', key: 'givenNames' },
      { id: 'dateOfBirth', key: 'dateOfBirth' },
      { id: 'placeOfBirth', key: 'placeOfBirth' },
      { id: 'occupation', key: 'occupation' },
      { id: 'mobile', key: 'mobile' },
      { id: 'passportNumber', key: 'passport.number' },
      { id: 'passportIssuingAuthority', notMapped: 'the live form has a country list (passport.issuingCountry)' },
      { id: 'passportIssueDate', key: 'passport.issueDate' },
      { id: 'passportExpiryDate', key: 'passport.expiryDate' },
      { id: 'sex', notMapped: 'the live form does not ask for it' },
      { id: 'addressInMorocco', notMapped: 'the live form does not ask for it' },
      { id: 'arrivalDate', key: 'trip.arrivalDate' },
      { id: 'departureDate', key: 'trip.departureDate' },
      { id: 'purpose', key: 'trip.purpose' },
      { id: 'processing', step: 'furtherInformation', mention: 'standard or express' },
      { id: 'beneficiary', step: 'attachments', mention: 'family member' },
      { id: 'email', mailbox: true },
      { id: 'passportBio', document: 'passportPage' },
      { id: 'photo', document: 'photo' },
      { id: 'declaration', notAsked: 'declaration box on the review page' },
    ],
    pages: [MA_CHECK, 'Email verification', MA_ELIG, 'Travel conditions', MA_PERSONAL, MA_PASSPORT, MA_TRIP, 'Attachments'],
    // fill.js CONDITIONS, word for word.
    statements: [
      'Any refused request is non-refundable',
      'I am traveling for tourism purposes',
      'I certify the accuracy of the information provided; in case of error my request will be refused',
      'I have a valid passport when leaving Morocco',
      'I have hotel reservation or an invitation',
      'I have return ticket',
      'I have sufficient financial means (70 EUR per day minimum)',
    ],
    unrecordedStatements: [],
    stepChain: ['terms', 'emailLink', 'otp', 'declaration', 'upload', 'review', 'finalSubmit', 'payment'],
    fees: [
      ['single', 77000, 'MAD'],
      ['single', 110000, 'MAD'],
    ],
    /** Seen on the portal on 2026-11-27; the portal is script-only and could not be re-read on 2026-12-01. */
    feesCheckedAt: '2026-11-27',
    feesSourceHost: 'www.acces-maroc.ma',
  },
  VN: {
    filingUnit: 'person',
    // targets/live.js "Form sections (label keys from the bundle)", in the order listed there.
    live: [
      { id: 'surname', key: 'surname', page: 'Personal information' },
      { id: 'middle_given_name', key: 'givenNames', page: 'Personal information' },
      { id: 'sex', key: 'sex', page: 'Personal information' },
      { id: 'date_of_birth', key: 'dateOfBirth', page: 'Personal information' },
      { id: 'nationality', key: 'nationality', page: 'Personal information' },
      { id: 'email', mailbox: true },
      { id: 'confirm_email', mailbox: true },
      { id: 'place_of_birth', key: 'placeOfBirth', page: 'Personal information' },
      { id: 'religion', key: 'religion', page: 'Personal information' },
      { id: 'id_card', notAsked: 'ID card number' },
      { id: 'other passports used to enter VN', notAsked: 'other passports used to enter Vietnam' },
      { id: 'multiple nationalities', notAsked: 'multiple nationalities' },
      { id: 'violation of VN law', notAsked: 'violations of Vietnamese law' },
      { id: 'single_entry / multiple_entry', step: 'fillForm', mention: 'single or multiple entry' },
      { id: 'Grant e-Visa valid from', key: 'trip.validFrom', page: 'Requested information' },
      { id: 'To', key: 'trip.validTo', page: 'Requested information' },
      { id: 'passport number', key: 'passport.number', page: 'Passport' },
      { id: 'type ordinary', key: 'passport.type', page: 'Passport' },
      { id: 'place_of_issue', key: 'passport.issuingAuthority', page: 'Passport' },
      { id: 'date_of_issue', key: 'passport.issueDate', page: 'Passport' },
      { id: 'expiry_date', key: 'passport.expiryDate', page: 'Passport' },
      { id: 'other valid passports', notAsked: 'other valid passports' },
      { id: 'permanent residential address', key: 'homeAddress', page: 'Contact' },
      { id: 'contact address', key: 'homeAddress', page: 'Contact', named: 'Contact address' },
      { id: 'phone', key: 'mobile', page: 'Contact' },
      { id: 'emergency contact: full name', key: 'emergencyContact.fullName', page: 'Contact' },
      { id: 'emergency contact: address', key: 'emergencyContact.address', page: 'Contact' },
      { id: 'emergency contact: phone', key: 'emergencyContact.phone', page: 'Contact' },
      { id: 'emergency contact: relationship', key: 'emergencyContact.relationship', page: 'Contact' },
      { id: 'occupation', key: 'occupation', page: 'Occupation' },
      { id: 'company/agency/school name', notAsked: 'company name' },
      { id: 'position', notAsked: 'position' },
      { id: 'company address', notAsked: 'employer details' },
      { id: 'company phone', notAsked: 'employer details' },
      { id: 'purpose tourist', key: 'trip.purpose', page: 'Trip' },
      { id: 'contact in VN?', notAsked: 'contact in Vietnam' },
      { id: 'intended length of stay from/to', notAsked: 'intended length of stay' },
      { id: 'intended date of entry', key: 'trip.validFrom', page: 'Trip' },
      { id: 'border gate of entry', key: 'trip.entryPort', page: 'Trip' },
      { id: 'border gate of exit', key: 'trip.exitPort', page: 'Trip' },
      { id: 'residential address in VN', key: 'trip.addressInVietnam', page: 'Trip' },
      { id: 'province', key: 'trip.province', page: 'Trip' },
      { id: 'ward', notAsked: 'ward' },
      { id: 'VN phone', notAsked: 'Vietnamese phone' },
      { id: 'commitment to declare temporary residence', declaration: 'vnDeclareResidence' },
      { id: 'been to VN in the last year?', notAsked: 'visits in the last year' },
      { id: 'relatives in VN?', notAsked: 'relatives in Vietnam' },
      { id: 'children under 14 on the same passport', notAsked: 'children under 14 on the same passport' },
      { id: 'intended expenses in USD', key: 'trip.intendedExpensesUsd', page: 'Trip expenses' },
      { id: 'insurance bought?', notAsked: 'insurance' },
      { id: 'who covers', notAsked: 'who covers the expenses' },
      { id: 'payment method', notAsked: 'payment method' },
      { id: 'portrait', document: 'photo' },
      { id: 'passport data page', document: 'passportPage' },
      { id: 'verification code', stepKind: 'captcha' },
      { id: 'payment OTP', stepKind: 'otp' },
    ],
    // targets/mock.js: personal, trip, uploads, review.
    mock: [
      { id: 'surname', key: 'surname' },
      { id: 'givenNames', key: 'givenNames' },
      { id: 'dateOfBirth', key: 'dateOfBirth' },
      { id: 'placeOfBirth', key: 'placeOfBirth' },
      { id: 'religion', key: 'religion' },
      { id: 'occupation', key: 'occupation' },
      { id: 'email', mailbox: true },
      { id: 'confirmEmail', mailbox: true },
      { id: 'phone', key: 'mobile' },
      { id: 'passportNumber', key: 'passport.number' },
      { id: 'passportIssuingAuthority', key: 'passport.issuingAuthority' },
      { id: 'passportIssueDate', key: 'passport.issueDate' },
      { id: 'passportExpiryDate', key: 'passport.expiryDate' },
      { id: 'sex', key: 'sex' },
      { id: 'nationality', key: 'nationality' },
      { id: 'passportType', key: 'passport.type' },
      { id: 'validFrom', key: 'trip.validFrom' },
      { id: 'validTo', key: 'trip.validTo' },
      { id: 'addressInVietnam', key: 'trip.addressInVietnam' },
      { id: 'entryType', step: 'fillForm', mention: 'single or multiple entry' },
      { id: 'purpose', key: 'trip.purpose' },
      { id: 'entryPort', key: 'trip.entryPort' },
      { id: 'exitPort', key: 'trip.exitPort' },
      { id: 'province', key: 'trip.province' },
      { id: 'photo', document: 'photo' },
      { id: 'passportBio', document: 'passportPage' },
      { id: 'declaration', notAsked: 'declaration box on the review page' },
      { id: 'captcha', stepKind: 'captcha' },
    ],
    pages: ['Personal information', 'Requested information', 'Passport', 'Contact', 'Occupation', 'Trip', 'Trip expenses'],
    // fill.js DECLARATION, word for word.
    statements: [
      'All information is true, complete and in English (dishonest information = refusal).',
      'I am currently outside Viet Nam.',
      'I will enter and exit only through the designated international border gates.',
      'I am not in Article 8 clauses 1-4 (official delegations, diplomatic missions and their staff/visitors).',
      'I will comply with Vietnamese law upon entry.',
      'I have read the instructions carefully.',
    ],
    unrecordedStatements: ['vnDeclareResidence'],
    stepChain: ['declaration', 'upload', 'fill', 'captcha', 'finalSubmit', 'payment', 'otp'],
    fees: [
      ['single', 2500, 'USD'],
      ['multiple', 5000, 'USD'],
    ],
    /** Circular 28/2026/TT-BTC on the Government news portal, read 2026-12-01 (evisa.gov.vn is script-only). */
    feesCheckedAt: '2026-12-01',
    feesSourceHost: 'en.baochinhphu.vn',
  },
};
