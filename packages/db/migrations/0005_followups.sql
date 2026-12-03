-- Follow-ups requested by the two apps (docs/squads/backend/PROGRESS.md, "Follow-ups for the apps").
-- Additive only: two new tables. Table rights come from the default privileges of 0004 and are narrowed here.

-- Shared rate limits and attempt counters, so limits hold across several app instances
-- (hitRateLimit / reserveAttempt / clearRateLimit). The key is a keyed hash (HMAC) of the caller's key, so no
-- email address or IP address is stored. One fixed window per key: the window starts at the first hit and
-- ends at expires_at; the next hit after that starts a new window.
CREATE TABLE rate_limits (
  key_hash     text PRIMARY KEY CHECK (key_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz NOT NULL,
  expires_at   timestamptz NOT NULL,
  count        integer NOT NULL CHECK (count >= 0),
  CHECK (expires_at > window_start)
);
CREATE INDEX rate_limits_expires_idx ON rate_limits (expires_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON rate_limits TO evisa_app;

-- The reason the government gave for a refusal, as typed by the agent (optional, recordDecision { reason }).
-- Kept apart from the insert-only `decisions` table so the retention purge can delete the text: a row is
-- written once, and afterwards the reason can only be set to NULL. Rows are never deleted.
CREATE TABLE decision_reasons (
  decision_id uuid PRIMARY KEY REFERENCES decisions (id),
  reason      text CHECK (reason IS NULL OR length(reason) BETWEEN 1 AND 1000),
  recorded_by uuid NOT NULL REFERENCES staff (id),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION decision_reasons_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.decision_id IS DISTINCT FROM OLD.decision_id OR NEW.recorded_by IS DISTINCT FROM OLD.recorded_by
     OR NEW.created_at IS DISTINCT FROM OLD.created_at OR (NEW.reason IS NOT NULL AND NEW.reason IS DISTINCT FROM OLD.reason) THEN
    RAISE EXCEPTION 'decision_reasons can only be cleared' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER decision_reasons_guard BEFORE UPDATE ON decision_reasons FOR EACH ROW EXECUTE FUNCTION decision_reasons_guard();
CREATE TRIGGER decision_reasons_no_delete BEFORE DELETE ON decision_reasons FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER decision_reasons_no_truncate BEFORE TRUNCATE ON decision_reasons FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();
GRANT SELECT, INSERT, UPDATE ON decision_reasons TO evisa_app;
REVOKE DELETE, TRUNCATE ON decision_reasons FROM evisa_app;
