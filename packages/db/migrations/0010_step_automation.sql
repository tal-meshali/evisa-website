-- Submission steps the traveler's consent covers (Tal, 2026-12-03): only the CAPTCHA and the government payment
-- are done and ticked by a person. Terms, declarations, review and final submit are completed from the order's
-- consent records; an emailed link or one-time code is completed when the back office reads it from the agency
-- mailbox. `@evisa/core` step-automation.ts decides the mode; an order paid under the older consent wording
-- keeps by_hand = true on those steps, so a person still ticks them.

-- 1. Only the CAPTCHA and the payment are always by hand now (was: every portal-action kind).
ALTER TABLE filing_steps DROP CONSTRAINT filing_steps_hand_kinds;
ALTER TABLE filing_steps ADD CONSTRAINT filing_steps_hand_kinds CHECK (kind NOT IN ('captcha', 'payment') OR by_hand);

-- 2. What a step completed by the system rests on: `consent:submitToGovernment@2,maTravel…@1` or
--    `mailbox:<Message-ID>`. Never a code, a link or a personal value.
ALTER TABLE filing_steps ADD COLUMN done_basis text CHECK (done_basis IS NULL OR length(done_basis) <= 2000);
ALTER TABLE filing_steps ADD CONSTRAINT filing_steps_basis_when_done CHECK (done_at IS NOT NULL OR done_basis IS NULL);

-- 3. A portal-action step the system completed must say why.
ALTER TABLE filing_steps ADD CONSTRAINT filing_steps_system_needs_basis CHECK (
  NOT (done_by_kind = 'system' AND kind IN ('terms', 'declaration', 'review', 'finalSubmit', 'emailLink', 'otp') AND done_basis IS NULL));

-- 4. One agency-mailbox message completes one step, in one filing, ever.
CREATE UNIQUE INDEX filing_steps_mailbox_message_once ON filing_steps (done_basis) WHERE done_basis LIKE 'mailbox:%';
