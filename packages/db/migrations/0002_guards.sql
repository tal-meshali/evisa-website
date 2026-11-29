-- Guards the database enforces on its own, whatever the application code does.

-- 1. applications.status can only change through transition().
--    transition() sets the transaction-local setting  evisa.transition = '<application id>:<new status>'
--    immediately before its UPDATE. Any other UPDATE of status is refused, as is any illegal from/to pair,
--    and approved/rejected is refused unless this application's decision row with that outcome exists.
CREATE FUNCTION applications_status_guard() RETURNS trigger LANGUAGE plpgsql AS $$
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
      OR (OLD.status = 'ready_to_submit' AND NEW.status IN ('needs_info', 'submitted'))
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
    NEW.status_changed_at := now();
  ELSIF OLD.status IN ('submitted', 'approved', 'rejected') AND NEW.gov_reference IS DISTINCT FROM OLD.gov_reference THEN
    RAISE EXCEPTION 'gov_reference cannot change after submission' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER applications_status_guard
  BEFORE INSERT OR UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION applications_status_guard();

-- 2. Insert-only tables: no UPDATE, DELETE or TRUNCATE, for any role.
CREATE FUNCTION forbid_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION '% is insert-only (% refused)', TG_TABLE_NAME, TG_OP USING ERRCODE = 'insufficient_privilege';
END $$;

CREATE TRIGGER activity_log_insert_only BEFORE UPDATE OR DELETE ON activity_log FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER activity_log_no_truncate BEFORE TRUNCATE ON activity_log FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();
CREATE TRIGGER access_log_insert_only BEFORE UPDATE OR DELETE ON access_log FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER access_log_no_truncate BEFORE TRUNCATE ON access_log FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();
CREATE TRIGGER decisions_insert_only BEFORE UPDATE OR DELETE ON decisions FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER decisions_no_truncate BEFORE TRUNCATE ON decisions FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();

-- 3. A decision can only be recorded for a submitted application, and its file must be a government document
--    of the same order.
CREATE FUNCTION decisions_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM applications a WHERE a.id = NEW.application_id AND a.status = 'submitted') THEN
    RAISE EXCEPTION 'a decision can only be recorded for a submitted application' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT EXISTS (
       SELECT 1 FROM documents d JOIN applications a ON a.id = NEW.application_id
        WHERE d.id = NEW.document_id AND d.source = 'government' AND d.order_id = a.order_id) THEN
    RAISE EXCEPTION 'decision file must be a government document of the same order' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER decisions_guard BEFORE INSERT ON decisions FOR EACH ROW EXECUTE FUNCTION decisions_guard();

-- 4. Payment is recorded once: paid_at never changes or clears after it is set.
CREATE FUNCTION orders_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.paid_at IS NOT NULL AND NEW.paid_at IS DISTINCT FROM OLD.paid_at THEN
    RAISE EXCEPTION 'orders.paid_at cannot change once set' USING ERRCODE = 'check_violation';
  END IF;
  IF OLD.public_no IS DISTINCT FROM NEW.public_no THEN
    RAISE EXCEPTION 'orders.public_no cannot change' USING ERRCODE = 'check_violation';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER orders_guard BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION orders_guard();

-- 5. A government document's bytes are stored exactly as uploaded: its hash and size never change.
CREATE FUNCTION documents_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.sha256 IS DISTINCT FROM OLD.sha256 OR NEW.bytes IS DISTINCT FROM OLD.bytes OR NEW.source IS DISTINCT FROM OLD.source
     OR NEW.order_id IS DISTINCT FROM OLD.order_id THEN
    RAISE EXCEPTION 'documents.sha256, bytes, source and order_id cannot change' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER documents_guard BEFORE UPDATE ON documents FOR EACH ROW EXECUTE FUNCTION documents_guard();
