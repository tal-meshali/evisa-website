-- The back office's notification bell: which staff member has read which attention flag.
--
-- Read is per staff member and is not the same as resolved: it only takes the flag off that person's bell. The
-- flag stays open, keeps driving its queue task, and is closed by a worker's note or by the system as before.
CREATE TABLE attention_reads (
  attention_id uuid NOT NULL REFERENCES attention_flags (id),
  staff_id     uuid NOT NULL REFERENCES staff (id),
  read_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (attention_id, staff_id)
);
REVOKE UPDATE, DELETE, TRUNCATE ON attention_reads FROM evisa_app;
