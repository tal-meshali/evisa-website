-- The language the traveler last used on the site for this order. Emails sent later (payment received, action
-- needed, filed, decision) are written in it: no browser is there to ask at that moment.
ALTER TABLE orders
  ADD COLUMN locale text NOT NULL DEFAULT 'en' CONSTRAINT orders_locale_check CHECK (locale IN ('en', 'he'));
