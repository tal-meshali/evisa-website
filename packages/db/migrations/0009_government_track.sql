-- Government urgent track and government child age bands (pricing squad, round 2; docs/squads/pricing/DESIGN.md 5).
-- Tal: "urgent" = the visa is filed on the government's urgent/express track, so the filed product and the
-- government fee change; government child prices are age bands per country and product.
-- Both new columns are covered by the existing immutability triggers (a frozen price never changes).

-- 1. The product the frozen price was quoted for (the urgent-track product when urgent). NULL on prices frozen
--    before 0009. From 0009 on, `urgent` means "filed on the government's urgent track" (it meant "our urgent
--    surcharge applied" before; the surcharge is still visible in the service line's components).
ALTER TABLE price_snapshots
  ADD COLUMN product_code text CHECK (product_code IS NULL OR product_code ~ '^[a-z0-9-]+$');

-- 2. A government fee line priced by a government child band: the band's age limit ("child under 12").
--    Never on a service fee line (ground rule 2: the two fees stay separate).
ALTER TABLE order_lines
  ADD COLUMN age_band_under smallint,
  ADD CONSTRAINT order_lines_age_band_government_only CHECK (
    age_band_under IS NULL OR (kind = 'government_fee' AND age_band_under BETWEEN 1 AND 21));
