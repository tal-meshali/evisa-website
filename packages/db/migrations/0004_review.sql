-- Changes after the backend review (docs/reviews/backend.md).

-- B2. A check run records the trip answers version it was made for, next to the traveler answers version.
ALTER TABLE check_runs ADD COLUMN trip_answers_version integer;
UPDATE check_runs r SET trip_answers_version = o.trip_answers_version
  FROM applications a JOIN orders o ON o.id = a.order_id WHERE a.id = r.application_id;
UPDATE check_runs SET trip_answers_version = 0 WHERE trip_answers_version IS NULL;
ALTER TABLE check_runs ALTER COLUMN trip_answers_version SET NOT NULL;

-- S2. A verified charge that could not be matched to an order's price is recorded, flagged for refund.
ALTER TABLE payments DROP CONSTRAINT payments_status_check;
ALTER TABLE payments ADD CONSTRAINT payments_status_check CHECK (status IN ('succeeded', 'unmatched'));
ALTER TABLE payments ADD COLUMN unmatched_reason text;
ALTER TABLE payments ADD CONSTRAINT payments_unmatched_reason_check CHECK ((status = 'unmatched') = (unmatched_reason IS NOT NULL));

-- B4. Search finds a government reference by keyed hash, so a typed search term that looks like a passport
--     number is never sent to the database as text.
ALTER TABLE filings ADD COLUMN gov_reference_hmac text;
CREATE INDEX filings_gov_reference_hmac_idx ON filings (gov_reference_hmac) WHERE gov_reference_hmac IS NOT NULL;

-- B1. Price lines can be deleted only while the order is unpaid (a traveler removed from a draft).
CREATE FUNCTION order_lines_delete_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM orders o WHERE o.id = OLD.order_id AND o.paid_at IS NOT NULL) THEN
    RAISE EXCEPTION 'order_lines of a paid order cannot be deleted' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN OLD;
END $$;
CREATE TRIGGER order_lines_delete_guard BEFORE DELETE ON order_lines FOR EACH ROW EXECUTE FUNCTION order_lines_delete_guard();
CREATE TRIGGER order_lines_no_truncate BEFORE TRUNCATE ON order_lines FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();
GRANT DELETE ON order_lines TO evisa_app;

-- B1. Tables and sequences created by later migrations (run by this same owner) get the app role's rights.
--     A later migration that adds an insert-only or money table must revoke UPDATE/DELETE itself.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO evisa_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO evisa_app;

-- B2 + S9. Status guard, replaced:
--   * ready_to_submit -> draft is legal (an edit after "ready" sends the application back);
--   * ready_to_submit needs a check run made for the current answers version;
--   * submitted needs the application's filing to hold the same government reference and every by-hand
--     step ticked by staff.
-- These repeat what the service layer checks, so a forged token alone is no longer enough.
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
         (OLD.status = 'draft'           AND NEW.status IN ('needs_info', 'ready_to_submit'))
      OR (OLD.status = 'ready_to_submit' AND NEW.status IN ('needs_info', 'submitted', 'draft'))
      OR (OLD.status = 'needs_info'      AND NEW.status = 'draft')
      OR (OLD.status = 'submitted'       AND NEW.status IN ('approved', 'rejected'))
    ) THEN
      RAISE EXCEPTION 'illegal status change % -> %', OLD.status, NEW.status USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status IN ('approved', 'rejected') AND NOT EXISTS (
         SELECT 1 FROM decisions d
          WHERE d.id = NEW.decision_id AND d.application_id = NEW.id AND d.outcome = NEW.status) THEN
      RAISE EXCEPTION 'status % needs a recorded decision with that outcome', NEW.status USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status <> 'draft' AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = NEW.order_id AND o.paid_at IS NOT NULL) THEN
      RAISE EXCEPTION 'status cannot change on an unpaid order' USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.status = 'ready_to_submit' AND NOT EXISTS (
         SELECT 1 FROM check_runs r WHERE r.application_id = NEW.id AND r.answers_version = NEW.answers_version) THEN
      RAISE EXCEPTION 'ready_to_submit needs a check run for the current answers' USING ERRCODE = 'check_violation';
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
  ELSIF OLD.status IN ('submitted', 'approved', 'rejected') AND NEW.gov_reference IS DISTINCT FROM OLD.gov_reference THEN
    RAISE EXCEPTION 'gov_reference cannot change after submission' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

-- S9. Answers cannot be changed by SQL once an application is with the government or decided, except to
--     delete them (the purge).
CREATE FUNCTION applications_answers_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.status IN ('submitted', 'approved', 'rejected') AND NEW.status = OLD.status
     AND NEW.answers_enc IS NOT NULL AND NEW.answers_enc IS DISTINCT FROM OLD.answers_enc THEN
    RAISE EXCEPTION 'answers cannot change after submission' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER applications_answers_guard BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION applications_answers_guard();
