-- The automatic order flow (Tal, 2026-12-05; plan section "How an order runs").
--
-- Eight statuses: draft, paid, needs_fixes, filing, submitted, in_process, approved, rejected.
--   needs_info      is now needs_fixes  (and can follow a government email, not only our own checks)
--   ready_to_submit is now filing       (entered by the system when the checks pass)
--   paid            is new: payment received, checks running
--   in_process      is new: the government confirmed it is processing the request
-- Plus the two tables the mailbox watcher and the staff task queue rest on.

-- 1. Rename the stored statuses. The guard trigger only lets transition() write a status, so it is off while
--    the names change (this migration runs as the owner, in one transaction).
ALTER TABLE applications DISABLE TRIGGER applications_status_guard;
ALTER TABLE applications DROP CONSTRAINT applications_status_check;
UPDATE applications SET status = 'needs_fixes' WHERE status = 'needs_info';
UPDATE applications SET status = 'filing' WHERE status = 'ready_to_submit';
UPDATE applications a SET status = 'paid' FROM orders o WHERE o.id = a.order_id AND a.status = 'draft' AND o.paid_at IS NOT NULL;
ALTER TABLE applications ADD CONSTRAINT applications_status_check
  CHECK (status IN ('draft', 'paid', 'needs_fixes', 'filing', 'submitted', 'in_process', 'approved', 'rejected'));
ALTER TABLE applications DROP CONSTRAINT applications_gov_reference_required;
ALTER TABLE applications ADD CONSTRAINT applications_gov_reference_required
  CHECK (status NOT IN ('submitted', 'in_process', 'approved', 'rejected') OR (gov_reference IS NOT NULL AND btrim(gov_reference) <> ''));
ALTER TABLE applications ENABLE TRIGGER applications_status_guard;

-- 2. A fix request can be opened by the system (failed checks at payment) as well as by staff, and from any
--    open status after payment.
ALTER TABLE info_requests DROP CONSTRAINT info_requests_from_status_check;
UPDATE info_requests SET from_status = 'paid' WHERE from_status = 'draft';
UPDATE info_requests SET from_status = 'filing' WHERE from_status = 'ready_to_submit';
ALTER TABLE info_requests ADD CONSTRAINT info_requests_from_status_check CHECK (from_status IN ('paid', 'filing', 'submitted', 'in_process'));
ALTER TABLE info_requests ALTER COLUMN created_by DROP NOT NULL;
-- What a request without a staff author rests on: `checks:<run id>`.
ALTER TABLE info_requests ADD COLUMN created_basis text CHECK (created_basis IS NULL OR length(created_basis) <= 200);
ALTER TABLE info_requests ADD CONSTRAINT info_requests_author CHECK (created_by IS NOT NULL OR created_basis IS NOT NULL);

-- 3. A decision can be recorded by the mailbox watcher from the government's email. Then `recorded_basis`
--    holds `mailbox:<Message-ID>` and there is no staff author.
ALTER TABLE decisions ALTER COLUMN recorded_by DROP NOT NULL;
ALTER TABLE decisions ADD COLUMN recorded_basis text CHECK (recorded_basis IS NULL OR length(recorded_basis) <= 1000);
ALTER TABLE decisions ADD CONSTRAINT decisions_author CHECK (recorded_by IS NOT NULL OR recorded_basis IS NOT NULL);

CREATE OR REPLACE FUNCTION decisions_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM applications a WHERE a.id = NEW.application_id AND a.status IN ('submitted', 'in_process')) THEN
    RAISE EXCEPTION 'a decision can only be recorded for a submitted application' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT EXISTS (
       SELECT 1 FROM documents d JOIN applications a ON a.id = NEW.application_id
        WHERE d.id = NEW.document_id AND d.source = 'government' AND d.order_id = a.order_id) THEN
    RAISE EXCEPTION 'decision file must be a government document of the same order' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

-- 4. The status guard, for the new statuses. Same second line of defence as before:
--      * only transition() writes a status (token), and only along a legal pair;
--      * approved / rejected need the decision row; nothing but draft exists on an unpaid order;
--      * filing needs a check run for the current answers;
--      * submitted needs the filing's reference and every by-hand step (CAPTCHA, payment) ticked by staff.
CREATE OR REPLACE FUNCTION applications_status_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  token text := current_setting('evisa.transition', true);
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'draft' OR NEW.decision_id IS NOT NULL OR NEW.gov_reference IS NOT NULL THEN
      RAISE EXCEPTION 'applications must be created as draft' USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF OLD.decision_id IS NOT NULL AND NEW.decision_id IS DISTINCT FROM OLD.decision_id THEN
    RAISE EXCEPTION 'applications.decision_id cannot change once set' USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.decision_id IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM decisions d WHERE d.id = NEW.decision_id AND d.application_id = NEW.id) THEN
    RAISE EXCEPTION 'decision does not belong to this application' USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF token IS NULL OR token <> (NEW.id::text || ':' || NEW.status) THEN
      RAISE EXCEPTION 'applications.status can only be changed by transition()' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NOT (
         (OLD.status = 'draft'       AND NEW.status = 'paid')
      OR (OLD.status = 'paid'        AND NEW.status IN ('filing', 'needs_fixes'))
      OR (OLD.status = 'filing'      AND NEW.status IN ('paid', 'needs_fixes', 'submitted'))
      OR (OLD.status = 'needs_fixes' AND NEW.status = 'paid')
      OR (OLD.status = 'submitted'   AND NEW.status IN ('in_process', 'needs_fixes', 'approved', 'rejected'))
      OR (OLD.status = 'in_process'  AND NEW.status IN ('needs_fixes', 'approved', 'rejected'))
    ) THEN
      RAISE EXCEPTION 'illegal status change % -> %', OLD.status, NEW.status USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status IN ('approved', 'rejected') AND NOT EXISTS (
         SELECT 1 FROM decisions d
          WHERE d.id = NEW.decision_id AND d.application_id = NEW.id AND d.outcome = NEW.status) THEN
      RAISE EXCEPTION 'status % needs a recorded decision with that outcome', NEW.status USING ERRCODE = 'check_violation';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = NEW.order_id AND o.paid_at IS NOT NULL) THEN
      RAISE EXCEPTION 'status cannot change on an unpaid order' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status = 'filing' AND NOT EXISTS (
         SELECT 1 FROM check_runs r WHERE r.application_id = NEW.id AND r.answers_version = NEW.answers_version) THEN
      RAISE EXCEPTION 'filing needs a check run for the current answers' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status = 'submitted' THEN
      IF NEW.filing_id IS NULL OR NOT EXISTS (
           SELECT 1 FROM filings f WHERE f.id = NEW.filing_id AND f.gov_reference IS NOT NULL AND f.gov_reference = NEW.gov_reference) THEN
        RAISE EXCEPTION 'submitted needs the government reference of the filing' USING ERRCODE = 'check_violation';
      END IF;
      IF EXISTS (SELECT 1 FROM filing_steps s WHERE s.filing_id = NEW.filing_id AND s.by_hand
                  AND (s.done_at IS NULL OR s.done_by_kind IS DISTINCT FROM 'staff')) THEN
        RAISE EXCEPTION 'submitted needs every by-hand step ticked by staff' USING ERRCODE = 'check_violation';
      END IF;
    END IF;
    NEW.status_changed_at := now();
  END IF;
  -- The reference a request was filed under never changes afterwards (also while the customer fixes something
  -- the government asked for).
  IF OLD.status IN ('submitted', 'in_process', 'approved', 'rejected') AND NEW.gov_reference IS DISTINCT FROM OLD.gov_reference THEN
    RAISE EXCEPTION 'gov_reference cannot change after submission' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION applications_answers_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status IN ('submitted', 'in_process', 'approved', 'rejected') AND NEW.status = OLD.status
     AND NEW.answers_enc IS NOT NULL AND NEW.answers_enc IS DISTINCT FROM OLD.answers_enc THEN
    RAISE EXCEPTION 'answers cannot change after submission' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

-- 5. "Needs attention": the automation stopped and a person must look. One row per open problem. `detail` is
--    wording without personal values; `basis` says what raised it (`mailbox:<Message-ID>`, `run:<filing id>`).
--    An unmatched government email has no order.
CREATE TABLE attention_flags (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq            bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  kind           text NOT NULL CHECK (kind IN (
                   'run_stopped', 'checks_failed', 'email_unmatched', 'email_unrecognised', 'government_correction',
                   'decision_email', 'resubmit_correction', 'no_news', 'mailbox_unreadable')),
  order_id       uuid REFERENCES orders (id),
  application_id uuid REFERENCES applications (id),
  filing_id      uuid REFERENCES filings (id),
  country_code   text,
  detail         text CHECK (detail IS NULL OR length(detail) <= 500),
  basis          text CHECK (basis IS NULL OR length(basis) <= 1000),
  raised_by      text NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  resolved_at    timestamptz,
  resolved_by    uuid REFERENCES staff (id),
  resolution     text CHECK (resolution IS NULL OR length(resolution) <= 500),
  CHECK (resolved_at IS NOT NULL OR (resolved_by IS NULL AND resolution IS NULL))
);
-- One open flag of a kind per subject, and one flag per message, ever.
CREATE UNIQUE INDEX attention_flags_one_open ON attention_flags (kind, coalesce(filing_id, application_id, order_id))
  WHERE resolved_at IS NULL AND coalesce(filing_id, application_id, order_id) IS NOT NULL;
CREATE UNIQUE INDEX attention_flags_basis_once ON attention_flags (kind, basis) WHERE basis IS NOT NULL AND coalesce(filing_id, application_id, order_id) IS NULL;
CREATE INDEX attention_flags_open_order ON attention_flags (order_id) WHERE resolved_at IS NULL;
REVOKE DELETE, TRUNCATE ON attention_flags FROM evisa_app;

-- 6. Government emails the mailbox watcher has handled: one row per message, so nothing is applied twice.
--    Holds the Message-ID, the sender and what was done. Never the subject or the body.
CREATE TABLE mailbox_events (
  message_id   text PRIMARY KEY CHECK (length(message_id) BETWEEN 1 AND 900),
  received_at  timestamptz NOT NULL,
  sender       text NOT NULL CHECK (length(sender) <= 320),
  country_code text,
  kind         text NOT NULL CHECK (kind IN ('received', 'in_process', 'correction', 'approved', 'rejected', 'unrecognised', 'unmatched')),
  filing_id    uuid REFERENCES filings (id),
  outcome      text NOT NULL CHECK (length(outcome) <= 200),
  handled_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mailbox_events_filing_idx ON mailbox_events (filing_id, received_at DESC);
REVOKE UPDATE, DELETE, TRUNCATE ON mailbox_events FROM evisa_app;
