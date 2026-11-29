-- Sign-in schemas of the two apps (0100 site_auth, 0200 bo_auth): rights for later tables, and indexes for
-- the expiry purge (purgeExpiredAuth). Site review N15. Runs after both, so both schemas exist on a full
-- migration; each block is skipped when its schema is absent.
--
-- ALTER DEFAULT PRIVILEGES covers tables and sequences that this same owner (the role that runs the
-- migrations) creates later in these schemas. Login roles get the rights through membership of evisa_app,
-- so a login role created after this migration needs only `GRANT evisa_app TO <role>`.
DO $$
BEGIN
  IF to_regnamespace('site_auth') IS NOT NULL THEN
    GRANT USAGE ON SCHEMA site_auth TO evisa_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA site_auth TO evisa_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA site_auth TO evisa_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA site_auth GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO evisa_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA site_auth GRANT USAGE, SELECT ON SEQUENCES TO evisa_app;
    IF to_regclass('site_auth.session') IS NOT NULL THEN
      CREATE INDEX IF NOT EXISTS site_auth_session_expires_idx ON site_auth."session" ("expiresAt");
    END IF;
    IF to_regclass('site_auth.verification') IS NOT NULL THEN
      CREATE INDEX IF NOT EXISTS site_auth_verification_expires_idx ON site_auth."verification" ("expiresAt");
    END IF;
  END IF;

  IF to_regnamespace('bo_auth') IS NOT NULL THEN
    GRANT USAGE ON SCHEMA bo_auth TO evisa_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA bo_auth TO evisa_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA bo_auth TO evisa_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA bo_auth GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO evisa_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA bo_auth GRANT USAGE, SELECT ON SEQUENCES TO evisa_app;
    IF to_regclass('bo_auth.session') IS NOT NULL THEN
      CREATE INDEX IF NOT EXISTS bo_auth_session_expires_idx ON bo_auth."session" ("expiresAt");
    END IF;
    IF to_regclass('bo_auth.verification') IS NOT NULL THEN
      CREATE INDEX IF NOT EXISTS bo_auth_verification_expires_idx ON bo_auth."verification" ("expiresAt");
    END IF;
  END IF;
END $$;
