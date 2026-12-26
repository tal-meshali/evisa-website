/**
 * Business policy constants. Every value marked PENDING is a plan default waiting on a decision from Tal
 * (see docs/ASSUMPTIONS.md). Change them here only; nothing else may hard-code these numbers.
 */
export const POLICY = {
  /** PENDING decision 7: brand, domain and company details. */
  brand: {
    name: 'Discovery Visas',
    placeholder: true,
    legalName: '[COMPANY LEGAL NAME]',
    companyNumber: '[COMPANY NUMBER]',
    address: '[REGISTERED ADDRESS]',
    supportEmail: 'support@example.test',
    domain: 'example.test',
  },
  /** PENDING decision 5: retention. */
  retention: {
    afterTripEndDays: 30,
    afterRefusalDays: 90,
    unpaidDraftDays: 30,
    accountingRecordYears: 7,
  },
  /** PENDING decision 4: refund rules. */
  refunds: {
    onGovernmentRefusal: 'service_fee_kept_one_free_refiling_if_fixable',
    onOurError: 'full_refund',
    absorbGovernmentFeeChangeUpToPct: 10,
  },
  /** Charge currency. Israeli gateway, shekels (decision 2 picks the gateway; stubbed until then). */
  chargeCurrency: 'ILS',
  /** VAT rate; treatment of the passed-on government fee is PENDING the accountant (decision 1). */
  vat: { ratePct: 18, appliesToServiceFee: true, appliesToGovernmentFee: null as boolean | null },
  /** Working week for the filing promise clock. */
  workWeek: { timeZone: 'Asia/Jerusalem', days: [0, 1, 2, 3, 4], startHour: 9, cutoffHour: 17 },
  /** PENDING decision 6: nationalities served at launch. */
  nationalitiesServed: ['ISR'],
  /** PENDING decision 8: languages. */
  locales: { launch: ['en', 'he'], planned: [] },
  /** Signed file links live this long. */
  fileLinkSeconds: 60,
} as const;

export type Policy = typeof POLICY;
