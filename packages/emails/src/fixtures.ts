import type { EmailBrand, EmailContext, EmailPayloads } from './types';

/** Fake brand for tests and previews. Mirrors the placeholders in `POLICY.brand`. */
export const FIXTURE_BRAND: EmailBrand = {
  name: 'Discovery Visas',
  placeholder: true,
  legalName: '[COMPANY LEGAL NAME]',
  companyNumber: '[COMPANY NUMBER]',
  address: '[REGISTERED ADDRESS]',
  supportEmail: 'support@example.test',
  domain: 'example.test',
};

/** Fake allow-lists for tests and previews. In the apps these come from the site origin and the country configs. */
export const FIXTURE_CONTEXT: EmailContext = {
  allowedOrigins: ['https://example.test'],
  destinationNames: ['Morocco', 'Sri Lanka', 'Vietnam'],
  fieldLabels: ['Passport photo page', 'Passport issue date', 'Arrival date', 'Date of birth', 'Mobile number'],
};

/** One fake payload per email kind. Used by the guard test and handy for a dev preview page. */
export const EMAIL_FIXTURES: EmailPayloads = {
  payment_received: {
    orderPublicNo: 'DV-10482',
    destinationName: 'Morocco',
    currency: 'ILS',
    governmentFeeLines: [
      { travelerNo: 1, amountMinor: 18250, original: { amountMinor: 5000, currency: 'USD', fxRate: '3.6500', fxDate: '2026-11-30' } },
      { travelerNo: 2, amountMinor: 18250, original: { amountMinor: 5000, currency: 'USD', fxRate: '3.6500', fxDate: '2026-11-30' } },
    ],
    serviceFeeLines: [
      { travelerNo: 1, amountMinor: 14900 },
      { travelerNo: 2, amountMinor: 14900 },
    ],
    paidOn: '2026-12-01',
    orderUrl: 'https://example.test/trips/DV-10482',
    fileByDate: '2026-12-03',
  },
  action_needed: {
    orderPublicNo: 'DV-10482',
    destinationName: 'Morocco',
    items: [
      { travelerNo: 1, fieldLabel: 'Passport photo page' },
      { travelerNo: 2, fieldLabel: 'Passport issue date' },
      { fieldLabel: 'Arrival date' },
    ],
    fixUrl: 'https://example.test/trips/DV-10482/fix',
    respondByDate: '2026-12-05',
  },
  filed: {
    orderPublicNo: 'DV-10482',
    destinationName: 'Morocco',
    filedOn: '2026-12-02',
    governmentReferences: [{ reference: 'MA-EV-55120', checkedNotPassportNumber: true }],
    travelerCount: 2,
    orderUrl: 'https://example.test/trips/DV-10482',
  },
  decision_ready: {
    orderPublicNo: 'DV-10482',
    destinationName: 'Morocco',
    signInUrl: 'https://example.test/sign-in?next=%2Ftrips%2FDV-10482',
  },
  sign_in_code: { code: '482913', expiresInMinutes: 10 },
  resume_link: { resumeUrl: 'https://example.test/resume/tok_fixture', destinationName: 'Sri Lanka', expiresInHours: 72 },
};
