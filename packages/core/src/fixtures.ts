/**
 * Small fixture country configs for tests and the seed script: one per filing unit.
 * They are NOT the real configs (those live in @evisa/countries); fees and rules here are invented.
 */
import { OfferedCountry } from '@evisa/countries';

const t = (en: string) => ({ en });

const sharedFields = [
  { key: 'surname', label: t('Surname'), scope: 'shared', level: 'traveler', type: 'latinText', required: true, sensitive: true, rules: [{ name: 'latinName' }, { name: 'maxLength', params: { max: 40 } }] },
  { key: 'givenNames', label: t('Given names'), scope: 'shared', level: 'traveler', type: 'latinText', required: true, sensitive: true, rules: [{ name: 'latinName' }, { name: 'minLength', params: { min: 2 } }] },
  { key: 'dateOfBirth', label: t('Date of birth'), scope: 'shared', level: 'traveler', type: 'date', required: true, sensitive: true, rules: [{ name: 'notFuture' }] },
  { key: 'sex', label: t('Sex'), scope: 'shared', level: 'traveler', type: 'select', required: true, options: [{ value: 'M', label: t('Male') }, { value: 'F', label: t('Female') }] },
  { key: 'nationality', label: t('Nationality'), scope: 'shared', level: 'traveler', type: 'country', required: true },
  { key: 'passport.number', label: t('Passport number'), scope: 'shared', level: 'traveler', type: 'latinText', required: true, sensitive: true, rules: [{ name: 'passportNumber' }] },
  { key: 'passport.expiryDate', label: t('Passport expiry'), scope: 'shared', level: 'traveler', type: 'date', required: true, sensitive: true, rules: [{ name: 'notPast' }] },
  { key: 'contact.phone', label: t('Phone'), scope: 'shared', level: 'trip', type: 'phone', required: true },
  { key: 'hasOtherNames', label: t('Used other names?'), scope: 'country', level: 'traveler', type: 'boolean', required: false },
  { key: 'otherNames', label: t('Other names'), scope: 'country', level: 'traveler', type: 'latinText', required: true, when: { field: 'hasOtherNames', equals: true }, rules: [{ name: 'latinName' }] },
];

const steps = [
  { key: 'fillForm', label: t('Fill the form'), kind: 'fill', byHand: false },
  { key: 'captcha', label: t('Solve the CAPTCHA'), kind: 'captcha', byHand: true },
  { key: 'declaration', label: t('Tick the declaration'), kind: 'declaration', byHand: true },
  { key: 'payFee', label: t('Pay the government fee'), kind: 'payment', byHand: true },
  { key: 'finalSubmit', label: t('Final submit'), kind: 'finalSubmit', byHand: true },
];

const declarations = [
  { key: 'detailsTrue', version: 1, text: t('The details I entered are true.'), source: 'service' },
  { key: 'privateService', version: 2, text: t('I understand this is a private service and the government decides.'), source: 'service' },
];

const base = (code: string, name: string) => ({
  code,
  version: 1,
  availability: 'offered' as const,
  content: { name: t(name), slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), adjective: t(name), summary: t(`Fixture ${name}`) },
  fields: sharedFields,
  declarations,
  verification: { fieldsVerified: true, verifiedAt: '2026-11-01' },
});

/** Family unit: one filing per order, government fee per filing in MAD, photo required. */
export const fixtureFamily: OfferedCountry = OfferedCountry.parse({
  ...base('MA', 'Fixture Family'),
  products: [{ code: 'tourist-30', name: t('Tourist 30 days'), entries: 'single', validityDays: 180, stayDays: 30, nationalities: ['ISR'] }],
  fees: {
    service: { amount: 14900, currency: 'ILS', per: 'traveler', placeholder: true },
    government: [{ product: 'tourist-30', nationality: 'ISR', amount: 77000, currency: 'MAD', per: 'filing' }],
  },
  timing: { earliestDaysBeforeArrival: 90, latestDaysBeforeArrival: 7, passportValidDays: 180, passportValidFrom: 'arrival', typicalDecisionDays: 3, filingPromiseHours: 8 },
  documents: [
    { kind: 'passportPage', label: t('Passport page'), required: true, accept: ['image/jpeg', 'image/png'], maxBytes: 5_000_000, sentToGovernment: true },
    { kind: 'photo', label: t('Photo'), required: true, accept: ['image/jpeg'], maxBytes: 2_000_000, sentToGovernment: true },
  ],
  portal: { officialUrl: 'https://portal.example.test/ma', filingUnit: 'family', steps, termsCheckedAt: null, needsMailbox: true },
});

/** Group unit: one filing per group of up to 3 (small on purpose), zero government fee, service fee per order. */
export const fixtureGroup: OfferedCountry = OfferedCountry.parse({
  ...base('LK', 'Fixture Group'),
  products: [
    { code: 'eta-30', name: t('ETA 30 days'), entries: 'double', validityDays: 180, stayDays: 30, nationalities: ['ISR'], urgentProduct: 'eta-30-urgent' },
    { code: 'eta-30-urgent', name: t('ETA 30 days, urgent'), entries: 'double', validityDays: 180, stayDays: 30, nationalities: ['ISR'], track: 'urgent' },
  ],
  fees: {
    service: { amount: 9900, currency: 'ILS', per: 'order', placeholder: true },
    government: [
      { product: 'eta-30', nationality: 'ISR', amount: 0, currency: 'USD', per: 'traveler' },
      { product: 'eta-30-urgent', nationality: 'ISR', amount: 0, currency: 'USD', per: 'traveler' },
    ],
  },
  timing: { earliestDaysBeforeArrival: 90, latestDaysBeforeArrival: 3, passportValidDays: 180, passportValidFrom: 'arrival', typicalDecisionDays: 2, filingPromiseHours: 4 },
  documents: [{ kind: 'passportPage', label: t('Passport page'), required: false, accept: ['image/jpeg'], maxBytes: 5_000_000, sentToGovernment: false }],
  portal: { officialUrl: 'https://portal.example.test/lk', filingUnit: 'group', maxGroup: 3, steps, termsCheckedAt: null, needsMailbox: false },
});

/**
 * Person unit: one filing per traveler, USD fee per traveler with a child price (the old single `child` field),
 * passport rule counted from exit. Its urgent track (`evisa-90-urgent`) has two government age bands and a
 * stated government processing time (24 working hours, fake).
 */
export const fixturePerson: OfferedCountry = OfferedCountry.parse({
  ...base('VN', 'Fixture Person'),
  products: [
    { code: 'evisa-90', name: t('eVisa 90 days'), entries: 'single', validityDays: 90, stayDays: 90, nationalities: ['ISR'], urgentProduct: 'evisa-90-urgent' },
    { code: 'evisa-90-urgent', name: t('eVisa 90 days, urgent'), entries: 'single', validityDays: 90, stayDays: 90, nationalities: ['ISR'], track: 'urgent',
      governmentProcessing: { amount: 24, unit: 'workingHours', sourceUrl: 'https://portal.example.test/vn/conditions', checkedAt: '2026-12-01' } },
  ],
  fees: {
    service: { amount: 12900, currency: 'ILS', per: 'traveler', placeholder: true },
    government: [
      { product: 'evisa-90', nationality: 'ISR', amount: 2500, currency: 'USD', per: 'traveler', child: { underAge: 12, amount: 1000 } },
      { product: 'evisa-90-urgent', nationality: 'ISR', amount: 6000, currency: 'USD', per: 'traveler', ageBands: [{ underAge: 2, amount: 0 }, { underAge: 12, amount: 3000 }] },
    ],
  },
  timing: { earliestDaysBeforeArrival: 60, latestDaysBeforeArrival: 10, passportValidDays: 30, passportValidFrom: 'exit', typicalDecisionDays: 5, filingPromiseHours: 16 },
  documents: [],
  portal: { officialUrl: 'https://portal.example.test/vn', filingUnit: 'person', steps, termsCheckedAt: null, needsMailbox: false },
});

/** Same as the person fixture but not verified, so it cannot go Live. */
export const fixtureUnverified: OfferedCountry = OfferedCountry.parse({
  ...JSON.parse(JSON.stringify(fixturePerson)),
  code: 'TZ',
  verification: { fieldsVerified: false },
});

export const FIXTURE_COUNTRIES: Readonly<Record<string, OfferedCountry>> = {
  MA: fixtureFamily,
  LK: fixtureGroup,
  VN: fixturePerson,
  TZ: fixtureUnverified,
};

/** Fake traveler answers that pass every fixture rule. Passport numbers use the ZZ fake prefix. */
export function fixtureAnswers(n = 1, over: Record<string, string | number | boolean | null> = {}) {
  return {
    surname: 'TESTER',
    givenNames: `FAKE ${'ABCDEFGHIJ'[n % 10]}`,
    dateOfBirth: '1990-03-15',
    sex: 'F',
    nationality: 'ISR',
    'passport.number': `ZZ${String(1234567 + n).padStart(7, '0')}`,
    'passport.expiryDate': '2032-01-01',
    ...over,
  };
}

export const FIXTURE_FX = [
  { from: 'USD', to: 'ILS' as const, rate: '3.70', source: 'fixture', asOf: '2026-11-29' },
  { from: 'MAD', to: 'ILS' as const, rate: '0.3712', source: 'fixture', asOf: '2026-11-29' },
];
