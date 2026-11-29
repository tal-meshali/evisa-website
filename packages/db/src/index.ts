/**
 * @evisa/db: database schema, migrations and the service layer both apps call (server code only).
 *
 * Every service function is `async (db, actor, input)`, runs in one transaction, writes `activity_log`
 * (field names only, never values) in that transaction, and refuses with a typed `ServiceError`.
 * See README.md for the full reference.
 */
export { createDb, createDbFromEnv, DEFAULT_MFA_MAX_AGE_MS, versionedCountries, type CountryResolver, type Db, type DbDeps } from './client';
export { attempt, isServiceError, ServiceError, toServiceError, type RefusalCode, type ServiceResult } from './errors';
export { LocalDiskFileStore, type LocalDiskFileStoreOptions } from './localFileStore';
export { adminUrlFromEnv, ensureRuntimeRole, migrate } from './migrate';
export { devCountries } from './devCountries';
export * as schema from './schema';
export type { AccessPurpose, InfoRequestItem } from './schema';

// Traveler side: accounts, drafts, answers, consents, price.
export {
  addTraveler, createDraftOrder, createStaff, ensureUser, freezePriceSnapshot, listMyOrders, quoteOrder, recordConsents, removeTraveler, resumeOrder,
  saveAnswer, saveAnswers, saveTripAnswers, updateStaff, updateTrip,
  type OrderSummary, type OrderView, type PriceSnapshotView, type SaveResult, type TravelerApplicationView,
} from './services/orders';
// Checks.
export { overrideCheck, runChecks, type CheckResultView, type CheckRunView } from './services/checks';
// Money.
export {
  getOrderMoney, markPaidFromPaymentEvent, recordRefund, REFUND_REASON_CODES,
  type OrderMoney, type PaymentSucceededInput, type RefundReasonCode,
} from './services/payments';
// Documents.
export {
  getDecisionFileForTraveler, issueDecisionLink, issueDocumentLink, listDocuments, listOrderDocuments, registerDocument, STAFF_DOCUMENT_KINDS,
  type DocumentSource, type StaffDocumentKind, type DocumentView, type RegisterDocumentInput,
} from './services/documents';
// Back office.
export {
  assignOrder, assignToMe, FORM_CHANGE_KINDS, getApplicationDetail, getFiling, getOrderOverview, listActivity, listFormReports, listStaff, markReady,
  markSubmitted, previewInfoRequest, queryQueue, recordDecision, recordGovFeePayment, reportFormChanged, requestInfo, resolveFormReport, resolveInfo,
  setGovernmentReference, tickFilingStep, transition,
  type ActivityEntry, type ApplicationDetail, type FilingStepView, type FilingSummary, type FilingView, type FormChangeKind, type FormReportView,
  type InfoRequestInput, type InfoRequestPreview, type OrderOverview, type QueueInput, type QueueResult, type QueueRow, type RecordDecisionInput,
  type StaffView, type TransitionInput,
} from './services/backoffice';
// Admin and jobs.
export {
  claimOutbox, completeOutbox, getCountryStates, isCountryLive, logEmail, purgeExpired, setCountryState,
  type CountryStateValue, type OutboxEvent,
} from './services/admin';
// Traveler site read models and pay step.
export {
  getCountryState, getMyOrder, getOrderCompleteness, listMyInfoRequests, recordCollectionNoticeShown, recordPassportScan, startPayment,
  type MyInfoRequest, type MyOrderDetail, type OrderCompleteness,
} from './services/traveler';
