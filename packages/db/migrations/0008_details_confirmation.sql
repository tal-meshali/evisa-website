-- Decision 1 (Tal): before paying, the traveler confirms that every detail matches the passport and is correct.
-- The confirmation is a `consents` row with declaration_key 'details_accuracy' whose `version` is the order's
-- details revision at the time of the tick. The revision moves on every change to the answers (trip answers,
-- any traveler's answers, a traveler added or removed), so an older confirmation stops counting by itself.
-- A trigger keeps the counter, so no service path can change the answers without moving it.

ALTER TABLE orders ADD COLUMN details_revision integer NOT NULL DEFAULT 0;

CREATE FUNCTION orders_details_revision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.trip_answers_version IS DISTINCT FROM OLD.trip_answers_version THEN
    NEW.details_revision := OLD.details_revision + 1;
  ELSIF NEW.details_revision < OLD.details_revision THEN
    RAISE EXCEPTION 'orders.details_revision cannot go back' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER orders_details_revision BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION orders_details_revision();

CREATE FUNCTION applications_details_revision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE orders SET details_revision = details_revision + 1 WHERE id = OLD.order_id;
    RETURN OLD;
  END IF;
  IF TG_OP = 'INSERT' OR NEW.answers_version IS DISTINCT FROM OLD.answers_version THEN
    UPDATE orders SET details_revision = details_revision + 1 WHERE id = NEW.order_id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER applications_details_revision AFTER INSERT OR DELETE OR UPDATE OF answers_version ON applications
  FOR EACH ROW EXECUTE FUNCTION applications_details_revision();
