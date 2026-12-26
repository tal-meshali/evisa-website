/**
 * @evisa/db: database schema, migrations and the service layer both apps call (server code only).
 *
 * Every service function is `async (db, actor, input)`, runs in one transaction, writes `activity_log`
 * (field names only, never values) in that transaction, and refuses with a typed `ServiceError`.
 * See README.md for the full reference.
 *
 * Follow-ups for the apps (README "Follow-ups for the apps"):
 *  - `purgeExpiredAuth(db, systemOrAdmin, { now? })`: delete expired site_auth / bo_auth sessions and verification
 *    values, stale back office lockout rows and ended rate-limit windows; also `purgeExpired(..., { includeAuth: true })`.
 *  - `fileExtensionFor(mime)`: `pdf jpg png heic webp` or `bin`; new files are stored as `<documentId>.<ext>`.
 *  - `hitRateLimit(db, key, limit, windowSeconds)`, `reserveAttempt(db, key, { max, windowSeconds })`,
 *    `clearRateLimit(db, key)`: shared, atomic counters across app instances (key stored as an HMAC).
 *  - `recordDecision(..., { reason? })`: optional refusal reason, read back in `getApplicationDetail().decision.reason`.
 *  - `discardDecisionDocument(db, staff, { documentId })`: delete an unused decision file.
 *  - `getFilingOrder(db, staff, { filingId })`: the order of a filing, no access row.
 *  - `countOpenOrders(db, staff, { countryCode })`: open paid orders, for the Live/Draft confirmation.
 *  - `recordStaffAdminEvent(db, adminOrSystem, { event, staffId, fromRole?, toRole? })`: `staff.<event>` in activity_log.
 *  - `recordSpecialCategoryConsent(db, traveler, { applicationId, noticeVersion, noticeSha256 })` before a religion or
 *    health answer can be saved; `getSpecialCategoryConsents(db, traveler, { orderId })`; `getApplicationDetail().specialCategory`.
 *  - Files are sealed with AES-256-GCM by `LocalDiskFileStore` (FILE_ENCRYPTION_KEY); `reencrypt-files` script.
 *  - `paidOnly?: boolean` on the staff reads, `createDb({ staffReadsPaidOnly })` as the default: unpaid orders are `not_found`.
 */
export { createDb, createDbFromEnv, DEFAULT_MFA_MAX_AGE_MS, versionedCountries, type CountryResolver, type Db, type DbDeps } from './client';
export { repoRoot, resolveDataDir } from './dataDir';
export { attempt, isServiceError, ServiceError, toServiceError, type RefusalCode, type ServiceResult } from './errors';
export { FileIntegrityError, fileKeyringFromEnv, LocalDiskFileStore, type FileEncryptionKeyring, type LocalDiskFileStoreOptions, type StoredFileInfo } from './localFileStore';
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
  discardDecisionDocument, fileExtensionFor, getDecisionFileForTraveler, issueDecisionLink, issueDocumentLink, listDocuments, listOrderDocuments, registerDocument,
  STAFF_DOCUMENT_KINDS,
  type DocumentSource, type StaffDocumentKind, type DocumentView, type RegisterDocumentInput,
} from './services/documents';
// The automatic filer (back office browser filing): its actor id.
export { FILER_ID } from './services/internal';
// Back office.
export {
  assignOrder, assignToMe, FORM_CHANGE_KINDS, getApplicationDetail, getFiling, getFilingOrder, getOrderOverview, listActivity, listFormReports, listStaff, markReady,
  acknowledgeFiling, markSubmitted, previewInfoRequest, queryQueue, recordDecision, recordGovFeePayment, reportFormChanged, requestInfo, resolveFormReport, resolveInfo,
  setGovernmentReference, tickFilingStep, completeMailboxStep, CODE_NOT_ASKED_BASIS, transition, listFilingsToFile, startAutoFiling,
  type ActivityEntry, type ApplicationDetail, type FilingOrderRef, type FilingStepView, type FilingSummary, type FilingView, type FormChangeKind, type FormReportView,
  type InfoRequestInput, type InfoRequestPreview, type OrderOverview, type QueueInput, type QueueResult, type QueueRow, type RecordDecisionInput,
  type StaffView, type TransitionInput,
} from './services/backoffice';
export type { QueueTask } from './services/backoffice';
// Status watching: the scheduled mailbox watcher.
export {
  applyGovernmentEmail, GOVERNMENT_EMAIL_KINDS, handledMessages, listGovernmentEmails, listWatchedFilings, processingMs, raiseNoNewsAlarms, WATCHER_ACTOR, WATCHER_ID,
  type GovernmentEmailInput, type GovernmentEmailKind, type GovernmentEmailOutcome, type WatchedFiling,
} from './services/watch';
// Needs attention: what the automation hands to a person.
export {
  ATTENTION_KINDS, listAttention, listUnreadAttention, markAttentionRead, raiseAttention, resolveAttention,
  type AttentionKind, type AttentionView, type RaiseAttention, type UnreadAttention,
} from './services/attention';
// Admin and jobs.
export {
  claimOutbox, completeOutbox, countOpenOrders, getCountryStates, isCountryLive, logEmail, purgeExpired, purgeExpiredAuth, recordStaffAdminEvent,
  setCountryState, STAFF_ADMIN_EVENTS,
  type AuthPurgeResult, type CountryStateValue, type OutboxEvent, type StaffAdminEvent,
} from './services/admin';
// Special-category answers (religion, health): explicit per-traveler consent before saving (migration 0007).
export {
  getSpecialCategoryConsents, recordSpecialCategoryConsent, SPECIAL_CATEGORY_CONSENT_KEY, specialCategoryFields,
  type SpecialCategory, type SpecialCategoryConsentView, type SpecialCategoryStatus,
} from './services/sensitive';
// Shared rate limits and attempt counters (several app instances): one atomic statement per call.
export { clearRateLimit, hitRateLimit, reserveAttempt, type RateLimitResult } from './services/ratelimit';
/** Optional `paidOnly` of the staff reads (review S3); `createDb({ staffReadsPaidOnly: true })` makes it the default. */
export type { PaidOnlyOption } from './services/internal';
// Traveler site read models and pay step.
export {
  getCountryState, getMyOrder, getOrderCompleteness, listMyInfoRequests, recordCollectionNoticeShown, recordPassportScan, startPayment,
  type MyInfoRequest, type MyOrderDetail, type OrderCompleteness,
} from './services/traveler';
// The traveler's "every detail is correct" confirmation before paying (migration 0008): getDetailsConfirmation
// (owner or staff), confirmDetails (owner; refuses details_changed when the answers moved since the page was shown).
export { confirmDetails, DETAILS_ACCURACY_KEY, getDetailsConfirmation, type DetailsConfirmationView } from './services/details';
// Service-fee pricing platform (docs/squads/pricing): versioned per-country rules, admin edit with step-up,
// the traveler's urgent choice. `quoteOrder`/`freezePriceSnapshot`/`startPayment` price with the active rule.
//  - `getServicePricing(db, anyActor, { countryCodes })`: active rule per offered country (public prices).
//  - `listPricing(db, staff, { countryCodes })`, `getPricingDetail(db, staff, { countryCode })`: rule, config default, history.
//  - `saveServiceRule(db, admin, { countryCode, expectedVersion, baseMinor, per, modifiers, note? })`: new version;
//    step-up (second factor within PRICING_STEP_UP_MAX_AGE_MS); writes `pricing.rule_saved`.
//  - `setOrderUrgent(db, traveler, { orderId, urgent })`: the government's urgent track (migration 0009): switches
//    `orders.product_code` to the standard product's `urgentProduct` (refuses `not_offered` where there is none).
//  - `getOrderPricingChoices(db, traveler, { orderId })`: { urgent, urgentOffered, standardProductCode, urgentProductCode, surcharge }.
export {
  getOrderPricingChoices, getPricingDetail, getServicePricing, listPricing, PRICING_STEP_UP_MAX_AGE_MS, saveServiceRule, setOrderUrgent,
  type PricingDetail, type SaveServiceRuleInput, type ServicePricingView, type ServiceRuleVersionView,
} from './services/pricing';
