-- Traveler site sign-in tables (better-auth, email one-time code). Owner: traveler frontend squad.
-- Self-contained: everything lives in the schema "site_auth", so it cannot collide with the service layer's
-- tables or with the back office's own auth tables. The service layer never reads these; the site maps a
-- signed-in email to the service layer's users row with ensureUser().
CREATE SCHEMA IF NOT EXISTS site_auth;

CREATE TABLE site_auth."user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL DEFAULT false,
  "image" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE site_auth."session" (
  "id" text PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text NOT NULL REFERENCES site_auth."user" ("id") ON DELETE CASCADE
);
CREATE INDEX site_auth_session_user_idx ON site_auth."session" ("userId");

CREATE TABLE site_auth."account" (
  "id" text PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES site_auth."user" ("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX site_auth_account_user_idx ON site_auth."account" ("userId");

-- One-time codes (hashed by the site's auth configuration) and their attempt counters.
CREATE TABLE site_auth."verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now(),
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX site_auth_verification_identifier_idx ON site_auth."verification" ("identifier");

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'evisa_app') THEN
    GRANT USAGE ON SCHEMA site_auth TO evisa_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA site_auth TO evisa_app;
  END IF;
END $$;
