-- Application role. Production connects as a login role that is a member of evisa_app (never as owner or
-- superuser), so the insert-only rule holds twice: by missing privileges and by trigger.
DO $$
BEGIN
  CREATE ROLE evisa_app NOLOGIN;
EXCEPTION WHEN duplicate_object OR unique_violation THEN
  NULL;
END $$;

GRANT USAGE ON SCHEMA public TO evisa_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO evisa_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO evisa_app;

REVOKE UPDATE, DELETE, TRUNCATE ON activity_log, access_log, decisions FROM evisa_app;
-- Money and consent records are never deleted either.
REVOKE DELETE, TRUNCATE ON orders, order_lines, price_snapshots, payments, refunds, gov_fee_payments, consents FROM evisa_app;
REVOKE ALL ON schema_migrations FROM evisa_app;
