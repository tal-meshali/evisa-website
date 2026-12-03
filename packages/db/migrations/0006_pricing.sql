-- Service-fee pricing platform (pricing squad, docs/squads/pricing/DESIGN.md).
-- The service fee is set per country by an admin in the back office, with modifiers (urgent, minor, group
-- size). Rules are versioned and insert-only; a frozen price keeps the rule version it was priced with, and
-- neither a price snapshot nor its lines can change afterwards. The government fee is never priced here.

-- 1. Rules: one row per saved version. Never updated, never deleted (grants and trigger).
CREATE TABLE service_price_rules (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code text NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  version      integer NOT NULL CHECK (version >= 1),
  currency     text NOT NULL DEFAULT 'ILS' CHECK (currency = 'ILS'),
  base_minor   bigint NOT NULL CHECK (base_minor >= 0 AND base_minor <= 10000000),
  per          text NOT NULL CHECK (per IN ('traveler', 'order')),
  -- [{ kind, adjust: { mode: 'flat', amountMinor } | { mode: 'percent', percent }, underAge?, minTravelers? }]
  -- validated by validateServiceRule in @evisa/core before every insert.
  modifiers    jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(modifiers) = 'array'),
  note         text CHECK (note IS NULL OR char_length(note) <= 500),
  created_by   uuid NOT NULL REFERENCES staff (id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_code, version)
);

-- Versions are consecutive per country: 1, 2, 3 ... (two admins saving at once: one gets a unique violation).
CREATE FUNCTION service_price_rules_next_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.version <> COALESCE((SELECT max(version) FROM service_price_rules WHERE country_code = NEW.country_code), 0) + 1 THEN
    RAISE EXCEPTION 'service_price_rules versions must be consecutive' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER service_price_rules_next_version BEFORE INSERT ON service_price_rules FOR EACH ROW EXECUTE FUNCTION service_price_rules_next_version();
CREATE TRIGGER service_price_rules_insert_only BEFORE UPDATE OR DELETE ON service_price_rules FOR EACH ROW EXECUTE FUNCTION forbid_change();
CREATE TRIGGER service_price_rules_no_truncate BEFORE TRUNCATE ON service_price_rules FOR EACH STATEMENT EXECUTE FUNCTION forbid_change();
REVOKE UPDATE, DELETE, TRUNCATE ON service_price_rules FROM evisa_app;

-- 2. The traveler's pricing choices on an order (urgent filing). Changeable only while the order is unpaid.
CREATE TABLE order_price_options (
  order_id   uuid PRIMARY KEY REFERENCES orders (id),
  urgent     boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION order_price_options_unpaid() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM orders o WHERE o.id = (CASE WHEN TG_OP = 'DELETE' THEN OLD.order_id ELSE NEW.order_id END) AND o.paid_at IS NOT NULL) THEN
    RAISE EXCEPTION 'pricing choices of a paid order cannot change' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;
CREATE TRIGGER order_price_options_unpaid BEFORE INSERT OR UPDATE OR DELETE ON order_price_options FOR EACH ROW EXECUTE FUNCTION order_price_options_unpaid();

-- 3. A frozen price records the rule (and version) that priced its service fee, and the urgent choice.
--    Existing snapshots were priced from the config file: source 'config', placeholder true.
ALTER TABLE price_snapshots
  ADD COLUMN service_rule_id      uuid REFERENCES service_price_rules (id),
  ADD COLUMN service_rule_version integer,
  ADD COLUMN service_rule_source  text NOT NULL DEFAULT 'config' CHECK (service_rule_source IN ('config', 'admin')),
  ADD COLUMN service_placeholder  boolean NOT NULL DEFAULT true,
  ADD COLUMN urgent               boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT price_snapshots_rule_check CHECK (
    (service_rule_source = 'admin') = (service_rule_id IS NOT NULL)
    AND (service_rule_id IS NULL) = (service_rule_version IS NULL)
    AND (service_rule_source = 'config' OR NOT service_placeholder));

-- 4. Each service fee line keeps its explained sub-lines (base, each modifier applied). They add up to the
--    line amount (checked by the service layer). Government fee lines never have any (ground rule 2).
ALTER TABLE order_lines
  ADD COLUMN components jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(components) = 'array'),
  ADD CONSTRAINT order_lines_components_service_only CHECK (kind = 'service_fee' OR components = '[]'::jsonb);

-- 5. Snapshot immutability: a frozen price never changes. The only change allowed is marking it superseded,
--    once (an unpaid order priced again). Order lines are never updated.
CREATE FUNCTION price_snapshots_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.superseded_at IS NOT NULL OR NEW.superseded_at IS NULL
     OR (to_jsonb(NEW) - 'superseded_at') IS DISTINCT FROM (to_jsonb(OLD) - 'superseded_at') THEN
    RAISE EXCEPTION 'a frozen price cannot change' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER price_snapshots_immutable BEFORE UPDATE ON price_snapshots FOR EACH ROW EXECUTE FUNCTION price_snapshots_immutable();
CREATE TRIGGER order_lines_no_update BEFORE UPDATE ON order_lines FOR EACH ROW EXECUTE FUNCTION forbid_change();
