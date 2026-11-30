-- Tal's decisions of 2026-11-30 (docs/squads/compliance-followups/DESIGN.md).
--
-- A. Special-category answers (Vietnam's religion, Sri Lanka's COVID-19 question) are saved only after the
--    traveler ticked an explicit consent for that traveler. The consent is a `consents` row of kind
--    'special_category' for one application: which notice (version, SHA-256 of the exact text shown), which
--    categories, when. It holds no answer value. Additive: existing rows become kind 'declaration'.
-- B. Documents are sealed with AES-256-GCM by the file store; `documents.enc_key_id` names the key, so keys can
--    rotate (`pnpm --filter @evisa/db reencrypt-files`). Null = stored before encryption.

ALTER TABLE consents
  ADD COLUMN kind text NOT NULL DEFAULT 'declaration' CHECK (kind IN ('declaration', 'special_category')),
  -- No foreign key: a traveler removed from an unpaid draft goes, the record that consent was given stays.
  ADD COLUMN application_id uuid,
  ADD COLUMN categories text[] NOT NULL DEFAULT '{}';

ALTER TABLE consents ADD CONSTRAINT consents_special_category_shape CHECK (
  (kind = 'declaration' AND application_id IS NULL AND categories = '{}')
  OR (kind = 'special_category' AND application_id IS NOT NULL AND cardinality(categories) > 0
      AND categories <@ ARRAY['religion', 'health']::text[])
);

-- One row per (order, key, version) stays the rule for order-level declarations; a per-traveler consent is
-- unique per (application, key, version) instead, so several travelers of one order can each consent.
ALTER TABLE consents DROP CONSTRAINT IF EXISTS consents_order_id_declaration_key_version_key;
CREATE UNIQUE INDEX consents_order_key_version_uq ON consents (order_id, declaration_key, version) WHERE application_id IS NULL;
CREATE UNIQUE INDEX consents_application_key_version_uq ON consents (application_id, declaration_key, version) WHERE application_id IS NOT NULL;
CREATE INDEX consents_application_idx ON consents (application_id) WHERE application_id IS NOT NULL;

-- Consent rows were never deletable (0003); they are not editable either: a new consent is a new row.
CREATE FUNCTION consents_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'consents are insert-only' USING ERRCODE = 'insufficient_privilege';
END $$;
CREATE TRIGGER consents_no_update BEFORE UPDATE ON consents FOR EACH ROW EXECUTE FUNCTION consents_guard();

ALTER TABLE documents ADD COLUMN enc_key_id text CHECK (enc_key_id IS NULL OR enc_key_id ~ '^[A-Za-z0-9._-]{1,64}$');
