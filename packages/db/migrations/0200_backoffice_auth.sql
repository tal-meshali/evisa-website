-- Back office staff sign-in tables (owner: Back office squad, apps/backoffice).
--
-- These tables belong to the staff sign-in library (better-auth 1.7 with its two-factor plugin); the app
-- never writes passwords or codes itself. They live in their own schema, `bo_auth`, so nothing here can
-- collide with the traveler site's tables or with the service layer's `staff` table.
-- Column names are the library's own (camelCase, quoted). Generated with the library's migration compiler
-- for the options in apps/backoffice/lib/auth.ts, then schema-qualified by hand.
--
-- Link to the service layer: bo_auth."user".email = public.staff.email (lower case). The role and the active
-- flag are read from public.staff on every request; nothing about roles is stored here.
-- No traveler data and no passport data is ever stored in this schema.

CREATE SCHEMA IF NOT EXISTS bo_auth;

CREATE TABLE bo_auth."user" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL,
  "image" text,
  "createdAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "twoFactorEnabled" boolean,
  -- Set when the staff member confirmed that the recovery codes were saved (last step of enrolment).
  "enrolledAt" timestamptz
);

CREATE TABLE bo_auth."session" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "expiresAt" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "createdAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt" timestamptz NOT NULL,
  "ipAddress" text,
  "userAgent" text,
  "userId" uuid NOT NULL REFERENCES bo_auth."user" ("id") ON DELETE CASCADE,
  -- When the second factor was verified in this session. NULL = password only: no app route is reachable.
  "mfaVerifiedAt" timestamptz
);

CREATE TABLE bo_auth."account" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "accountId" text NOT NULL,
  "providerId" text NOT NULL,
  "userId" uuid NOT NULL REFERENCES bo_auth."user" ("id") ON DELETE CASCADE,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  "scope" text,
  "password" text,
  "createdAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt" timestamptz NOT NULL
);

CREATE TABLE bo_auth."verification" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updatedAt" timestamptz DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE bo_auth."twoFactor" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "secret" text NOT NULL,
  "backupCodes" text NOT NULL,
  "userId" uuid NOT NULL REFERENCES bo_auth."user" ("id") ON DELETE CASCADE,
  "verified" boolean,
  "failedVerificationCount" integer,
  "lockedUntil" timestamptz
);

-- Failed password attempts per staff email: five within fifteen minutes lock the password step for that email.
-- Same shape as the library's rate-limit table; the counter is kept by apps/backoffice/lib/lockout.ts (key = "pw:" + SHA-256 of the email).
CREATE TABLE bo_auth."rateLimit" (
  "id" uuid DEFAULT pg_catalog.gen_random_uuid() NOT NULL PRIMARY KEY,
  "key" text NOT NULL UNIQUE,
  "count" integer NOT NULL,
  "lastRequest" bigint NOT NULL
);

CREATE INDEX "bo_auth_session_userId_idx" ON bo_auth."session" ("userId");
CREATE INDEX "bo_auth_account_userId_idx" ON bo_auth."account" ("userId");
CREATE INDEX "bo_auth_verification_identifier_idx" ON bo_auth."verification" ("identifier");
CREATE INDEX "bo_auth_twoFactor_secret_idx" ON bo_auth."twoFactor" ("secret");
CREATE INDEX "bo_auth_twoFactor_userId_idx" ON bo_auth."twoFactor" ("userId");

-- The application role of 0003_grants.sql may use these tables; nobody else is granted anything.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'evisa_app') THEN
    GRANT USAGE ON SCHEMA bo_auth TO evisa_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA bo_auth TO evisa_app;
  END IF;
END $$;
