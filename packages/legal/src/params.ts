/**
 * Parameters for the legal drafts. The required groups have the same shape as `POLICY` in `@evisa/core`,
 * so the apps can pass `POLICY.brand`, `POLICY.retention`, `POLICY.refunds` and `POLICY.vat` as they are.
 * This package never imports the policy itself.
 *
 * Optional values that are `null` or left out are still open. They stay visible in the text as
 * `[PENDING <OWNER>: what]` and are listed in the page's `pending` array.
 */
export interface LegalBrand {
  readonly name: string;
  /** True while the brand name is a placeholder (plan decision 7). */
  readonly placeholder?: boolean;
  readonly legalName: string;
  readonly companyNumber: string;
  readonly address: string;
  readonly supportEmail: string;
  readonly domain: string;
}

export interface LegalRetention {
  readonly afterTripEndDays: number;
  readonly afterRefusalDays: number;
  readonly unpaidDraftDays: number;
  readonly accountingRecordYears: number;
}

export interface LegalRefunds {
  /** Known values: `service_fee_kept_one_free_refiling_if_fixable`, `service_fee_refunded`, `service_fee_kept`. */
  readonly onGovernmentRefusal: string;
  /** Known values: `full_refund`, `full_refund_or_free_refiling`. */
  readonly onOurError: string;
  readonly absorbGovernmentFeeChangeUpToPct: number;
}

export interface LegalVat {
  readonly ratePct: number;
  /** `null`: the accountant has not decided. */
  readonly appliesToServiceFee: boolean | null;
  /** `null`: the accountant has not decided. */
  readonly appliesToGovernmentFee: boolean | null;
}

export type SubProcessorRole = 'gateway' | 'invoicing' | 'hosting' | 'storage' | 'email';

export interface SubProcessorEntry {
  readonly name: string;
  readonly location: string;
}

export interface LegalCountry {
  /** Display name, for example "Sri Lanka". */
  readonly name: string;
  /** The government's own application site, shown beside our price so people can apply themselves. */
  readonly officialUrl: string;
  /** For example "USD 50 per person" or "Free for Israeli passports". */
  readonly governmentFeeText?: string;
  /** For example "₪149 per traveler". */
  readonly serviceFeeText?: string;
}

export interface LegalParams {
  readonly brand: LegalBrand;
  readonly retention: LegalRetention;
  readonly refunds: LegalRefunds;
  readonly vat: LegalVat;
  /** ISO currency of the charge, `POLICY.chargeCurrency`. */
  readonly chargeCurrency: string;
  /** ISO date shown as "Last updated". */
  readonly lastUpdated?: string | null;

  /**
   * Which policy groups a person has confirmed. Default: none. The values in `POLICY` are plan defaults,
   * and this package cannot tell a default from a decision. While a group is unconfirmed its values are
   * still printed, each followed by a visible `[PENDING ...: confirm ...]` marker, and listed in `pending`.
   * Set a flag to `true` only after Tal (retention, refunds, markets served) or the accountant (VAT) said so.
   */
  readonly confirmed?: {
    /** Decision 5: the retention periods. */
    readonly retention?: boolean;
    /** Decision 4: the refund rules and the fee-change threshold. */
    readonly refunds?: boolean;
    /** Decision 1, accountant: the VAT rate, that prices include VAT, and how VAT applies to each fee. */
    readonly vat?: boolean;
    /** Decision 6: which passports we serve and whether the service is directed at people in the EU. */
    readonly marketsServed?: boolean;
  } | null;
  /**
   * Decision 6. `true`: the privacy policy says the service is not directed at people in the European
   * Union. `false`: it says nothing. `null` or left out: a pending item.
   */
  readonly notDirectedAtEu?: boolean | null;
  /**
   * Wording that needs a lawyer's (or Tal's) sign-off before it may appear as plain text. Give the approved
   * sentence as a string, or `true` to accept the draft sentence where one exists. Anything not given
   * stays a visible pending item. Keys are listed in `APPROVAL_ITEMS`.
   */
  readonly approved?: Partial<Record<ApprovalKey, string | true>> | null;

  /** Decision 6. Display names of the passports served, for example `['Israeli']`. */
  readonly passportsServed?: readonly string[] | null;
  /** Decision 9. For example "the European Union (Frankfurt, Germany)". */
  readonly hostingRegion?: string | null;
  /**
   * Decision 3: which email address goes on the government application.
   * `agency_mailbox`: a mailbox we run for the order. `traveler_email`: the traveler's own address.
   */
  readonly applicationEmail?: 'agency_mailbox' | 'traveler_email' | null;
  /** Who pays the government fee of the one free refiling after a fixable refusal. Decision 4. */
  readonly refilingGovernmentFee?: 'traveler_pays' | 'we_pay' | null;
  /** Lawyer. Full sentences describing what is refunded on cancellation. */
  readonly cancellation?: { readonly beforeFiling?: string | null; readonly afterFiling?: string | null } | null;
  /** Lawyer. Whether a privacy officer is required is open; the plan assumes one is named. */
  readonly privacyOfficer?: { readonly name: string; readonly email: string } | null;
  /** Lawyer. Days within which we answer a data request. */
  readonly dataRequestResponseDays?: number | null;
  /** Lawyer. For example "the laws of the State of Israel, and the courts of Tel Aviv". */
  readonly governingLawAndCourts?: string | null;
  /** Lawyer. The liability clause for the terms, as full sentences. */
  readonly liabilityClause?: string | null;
  /** Each role that is `null` or left out reads "to be chosen". */
  readonly subProcessors?: Partial<Record<SubProcessorRole, SubProcessorEntry | null>> | null;
  /** From the country configs. Needed by the pricing explainer. */
  readonly countries?: readonly LegalCountry[] | null;
  readonly accessibility?: {
    /** Lawyer. The standard and level we state conformance with. */
    readonly standard?: string | null;
    /** ISO date of the last accessibility review. */
    readonly lastReviewed?: string | null;
    /** Defaults to the support email. */
    readonly contactEmail?: string | null;
    readonly knownLimitations?: readonly string[] | null;
  } | null;
  /** Internal documents. */
  readonly incident?: {
    readonly leadName?: string | null;
    readonly leadContact?: string | null;
    readonly lawyerContact?: string | null;
  } | null;
  /** Path or URL of the privacy policy, linked from the collection notice. Default `/legal/privacy`. */
  readonly privacyPolicyUrl?: string | null;
}

export type ApprovalKey =
  | 'legallyRequired'
  | 'minimumAge'
  | 'governmentFeeAfterRefusal'
  | 'duplicatePayment'
  | 'limitedRecordDeletion'
  | 'termsVersion'
  | 'privacyLawFraming'
  | 'refundMethod'
  | 'subProcessorUpdates'
  | 'specialCategoryData';

export type PendingOwner = 'tal' | 'lawyer' | 'accountant' | 'app';

export interface PendingItem {
  /** The exact text left in the document, for example `[PENDING LAWYER: governing law and courts]`. */
  token: string;
  owner: PendingOwner;
  what: string;
}
