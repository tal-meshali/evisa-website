-- eVisa service: tables. Hand-written; mirrored by src/schema.ts (a test compares the two).
-- Conventions: uuid ids, timestamptz instants, date calendar dates, integer minor units for money.

CREATE SEQUENCE order_public_no_seq START WITH 20001;

CREATE TABLE users (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      text NOT NULL UNIQUE CHECK (email = lower(email)),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE staff (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email        text NOT NULL UNIQUE CHECK (email = lower(email)),
  display_name text NOT NULL,
  role         text NOT NULL CHECK (role IN ('agent', 'admin')),
  active       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  public_no            text NOT NULL UNIQUE DEFAULT ('DV-' || nextval('order_public_no_seq')) CHECK (public_no ~ '^DV-[0-9]{5,}$'),
  user_id              uuid REFERENCES users (id),
  email                text NOT NULL,
  country_code         text NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  product_code         text NOT NULL,
  nationality          text NOT NULL CHECK (nationality ~ '^[A-Z]{3}$'),
  config_version       integer NOT NULL CHECK (config_version > 0),
  arrival_date         date,
  exit_date            date,
  -- Encrypted trip-level answers (AES-256-GCM under the order's data key).
  trip_answers_enc     bytea,
  trip_answers_version integer NOT NULL DEFAULT 0,
  -- Per-order data key, wrapped by the master key. Nulled by the retention job.
  wrapped_dek          bytea,
  paid_at              timestamptz,
  assigned_to          uuid REFERENCES staff (id),
  assigned_at          timestamptz,
  promise_deadline_at  timestamptz,
  promise_paused_at    timestamptz,
  promise_remaining_ms bigint,
  hard_deadline_at     timestamptz,
  filing_deadline_at   timestamptz,
  purge_after          timestamptz,
  purged_at            timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  CHECK (exit_date IS NULL OR arrival_date IS NULL OR exit_date >= arrival_date),
  CHECK ((assigned_to IS NULL) = (assigned_at IS NULL)),
  CHECK (assigned_to IS NULL OR paid_at IS NOT NULL)
);
CREATE INDEX orders_user_idx ON orders (user_id);
CREATE INDEX orders_queue_idx ON orders (filing_deadline_at) WHERE paid_at IS NOT NULL;
CREATE INDEX orders_purge_idx ON orders (purge_after) WHERE purged_at IS NULL;

CREATE TABLE filings (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id             uuid NOT NULL REFERENCES orders (id),
  position             integer NOT NULL,
  unit                 text NOT NULL CHECK (unit IN ('family', 'group', 'person')),
  gov_reference        text CHECK (gov_reference IS NULL OR btrim(gov_reference) <> ''),
  gov_reference_set_by uuid REFERENCES staff (id),
  gov_reference_set_at timestamptz,
  submitted_at         timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, position),
  CHECK (submitted_at IS NULL OR gov_reference IS NOT NULL)
);

CREATE TABLE applications (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id          uuid NOT NULL REFERENCES orders (id),
  -- 0 = lead traveler.
  position          integer NOT NULL CHECK (position >= 0),
  status            text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'needs_info', 'ready_to_submit', 'submitted', 'approved', 'rejected')),
  status_changed_at timestamptz NOT NULL DEFAULT now(),
  -- Encrypted answers (AES-256-GCM under the order's data key). Nulled by the retention job.
  answers_enc       bytea,
  answers_version   integer NOT NULL DEFAULT 0,
  -- Plain name for queue search only. Nulled by the retention job.
  surname           text,
  given_names       text,
  -- HMAC blind index of the passport number, for exact-match search. Never the number itself.
  passport_hmac     text,
  filing_id         uuid REFERENCES filings (id),
  -- Copy of the filing's reference, written by transition() at markSubmitted.
  gov_reference     text,
  decision_id       uuid,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, position) DEFERRABLE INITIALLY DEFERRED,
  -- Second line of defence behind transition(): the two dangerous states.
  CONSTRAINT applications_decision_required
    CHECK (status NOT IN ('approved', 'rejected') OR decision_id IS NOT NULL),
  CONSTRAINT applications_gov_reference_required
    CHECK (status NOT IN ('submitted', 'approved', 'rejected') OR (gov_reference IS NOT NULL AND btrim(gov_reference) <> ''))
);
CREATE INDEX applications_order_idx ON applications (order_id);
CREATE INDEX applications_status_idx ON applications (status);
CREATE INDEX applications_passport_hmac_idx ON applications (passport_hmac) WHERE passport_hmac IS NOT NULL;
CREATE INDEX applications_filing_idx ON applications (filing_id);

CREATE TABLE filing_steps (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filing_id        uuid NOT NULL REFERENCES filings (id),
  position         integer NOT NULL,
  step_key         text NOT NULL,
  label            text NOT NULL,
  kind             text NOT NULL,
  by_hand          boolean NOT NULL,
  done_at          timestamptz,
  done_by_kind     text CHECK (done_by_kind IN ('staff', 'system')),
  done_by_staff_id uuid REFERENCES staff (id),
  UNIQUE (filing_id, step_key),
  CHECK ((done_at IS NULL) = (done_by_kind IS NULL)),
  CHECK ((done_by_kind = 'staff') = (done_by_staff_id IS NOT NULL) OR done_by_kind IS NULL AND done_by_staff_id IS NULL),
  -- A by-hand step can only be ticked by a person in a staff session.
  CONSTRAINT filing_steps_by_hand_needs_staff
    CHECK (NOT by_hand OR done_at IS NULL OR (done_by_kind = 'staff' AND done_by_staff_id IS NOT NULL)),
  -- Kinds only a person may perform are always by-hand, whatever the caller says.
  CONSTRAINT filing_steps_hand_kinds
    CHECK (kind NOT IN ('captcha', 'terms', 'declaration', 'emailLink', 'otp', 'review', 'finalSubmit', 'payment') OR by_hand)
);

CREATE TABLE documents (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         uuid NOT NULL REFERENCES orders (id),
  application_id   uuid REFERENCES applications (id),
  filing_id        uuid REFERENCES filings (id),
  kind             text NOT NULL,
  source           text NOT NULL CHECK (source IN ('traveler', 'derived', 'government')),
  -- Null after the retention job deleted the file.
  storage_key      text,
  sha256           text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  mime             text NOT NULL,
  bytes            bigint NOT NULL CHECK (bytes >= 0),
  derived_from     uuid REFERENCES documents (id),
  uploaded_by_kind text NOT NULL CHECK (uploaded_by_kind IN ('traveler', 'staff', 'system')),
  uploaded_by_id   text NOT NULL,
  superseded_at    timestamptz,
  deleted_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  CHECK ((deleted_at IS NULL) = (storage_key IS NOT NULL))
);
CREATE INDEX documents_order_idx ON documents (order_id);
CREATE INDEX documents_application_idx ON documents (application_id);

CREATE TABLE decisions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL UNIQUE REFERENCES applications (id),
  outcome        text NOT NULL CHECK (outcome IN ('approved', 'rejected')),
  gov_reference  text NOT NULL CHECK (btrim(gov_reference) <> ''),
  decision_date  date NOT NULL,
  document_id    uuid NOT NULL REFERENCES documents (id),
  recorded_by    uuid NOT NULL REFERENCES staff (id),
  created_at     timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE applications
  ADD CONSTRAINT applications_decision_fk FOREIGN KEY (decision_id) REFERENCES decisions (id);

CREATE TABLE check_runs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Insertion order; "latest run" means highest seq (timestamps can tie).
  seq             bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  application_id  uuid NOT NULL REFERENCES applications (id),
  trigger         text NOT NULL CHECK (trigger IN ('payment', 'traveler_edit', 'info_resolved', 'staff')),
  answers_version integer NOT NULL,
  created_by_kind text NOT NULL CHECK (created_by_kind IN ('traveler', 'staff', 'system')),
  created_by_id   text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX check_runs_application_idx ON check_runs (application_id, created_at DESC);

CREATE TABLE check_results (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id          uuid NOT NULL REFERENCES check_runs (id),
  field_key       text,
  document_id     uuid REFERENCES documents (id),
  rule            text NOT NULL,
  result          text NOT NULL CHECK (result IN ('pass', 'fail', 'unverified')),
  detail          text NOT NULL DEFAULT '',
  override_by     uuid REFERENCES staff (id),
  override_reason text,
  override_at     timestamptz,
  CHECK ((field_key IS NULL) <> (document_id IS NULL)),
  CHECK ((override_by IS NULL) = (override_at IS NULL) AND (override_by IS NULL) = (override_reason IS NULL)),
  CHECK (override_reason IS NULL OR btrim(override_reason) <> '')
);
CREATE INDEX check_results_run_idx ON check_results (run_id);

CREATE TABLE info_requests (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES applications (id),
  from_status    text NOT NULL CHECK (from_status IN ('draft', 'ready_to_submit')),
  -- [{ "type": "field" | "document", "key": "...", "replacedAt": null | "<iso>" }]
  items          jsonb NOT NULL CHECK (jsonb_typeof(items) = 'array' AND jsonb_array_length(items) > 0),
  template_key   text,
  -- Free text from the agent; refused when it holds a passport number or date of birth. Nulled by the retention job.
  message        text,
  created_by     uuid NOT NULL REFERENCES staff (id),
  created_at     timestamptz NOT NULL DEFAULT now(),
  resolved_at    timestamptz
);
CREATE UNIQUE INDEX info_requests_one_open ON info_requests (application_id) WHERE resolved_at IS NULL;

CREATE TABLE price_snapshots (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id               uuid NOT NULL REFERENCES orders (id),
  config_version         integer NOT NULL,
  currency               text NOT NULL CHECK (currency = 'ILS'),
  government_total_minor bigint NOT NULL CHECK (government_total_minor >= 0),
  service_total_minor    bigint NOT NULL CHECK (service_total_minor >= 0),
  total_minor            bigint NOT NULL,
  -- Exchange rates used: [{ from, to, rate, source, asOf }]
  fx                     jsonb NOT NULL DEFAULT '[]',
  frozen_at              timestamptz NOT NULL DEFAULT now(),
  superseded_at          timestamptz,
  -- The two fee types are stored apart; the total is only ever their sum.
  CHECK (total_minor = government_total_minor + service_total_minor)
);
CREATE UNIQUE INDEX price_snapshots_one_active ON price_snapshots (order_id) WHERE superseded_at IS NULL;

CREATE TABLE order_lines (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id              uuid NOT NULL REFERENCES orders (id),
  price_snapshot_id     uuid NOT NULL REFERENCES price_snapshots (id),
  application_id        uuid NOT NULL REFERENCES applications (id),
  -- Government fee and service fee are always two separate rows. There is no third kind.
  kind                  text NOT NULL CONSTRAINT order_lines_kind_check CHECK (kind IN ('government_fee', 'service_fee')),
  amount_minor          bigint NOT NULL CHECK (amount_minor >= 0),
  currency              text NOT NULL CHECK (currency = 'ILS'),
  original_amount_minor bigint NOT NULL CHECK (original_amount_minor >= 0),
  original_currency     text NOT NULL CHECK (original_currency ~ '^[A-Z]{3}$'),
  created_at            timestamptz NOT NULL DEFAULT now(),
  UNIQUE (price_snapshot_id, application_id, kind)
);
CREATE INDEX order_lines_order_idx ON order_lines (order_id);

CREATE TABLE payments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     uuid NOT NULL REFERENCES orders (id),
  provider     text NOT NULL,
  -- Gateway reference. Unique, so a repeated webhook is a no-op. No card data is ever stored.
  provider_ref text NOT NULL UNIQUE,
  -- The gateway event's own id and time. Unique too: the same event delivered twice is a no-op.
  event_id     text NOT NULL UNIQUE,
  occurred_at  timestamptz,
  amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
  currency     text NOT NULL CHECK (currency = 'ILS'),
  status       text NOT NULL CHECK (status IN ('succeeded')),
  received_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE refunds (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      uuid NOT NULL REFERENCES orders (id),
  order_line_id uuid NOT NULL REFERENCES order_lines (id),
  amount_minor  bigint NOT NULL CHECK (amount_minor > 0),
  currency      text NOT NULL CHECK (currency = 'ILS'),
  reason_code   text NOT NULL,
  note          text,
  provider_ref  text,
  refunded_on   date,
  recorded_by   uuid NOT NULL REFERENCES staff (id),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE gov_fee_payments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filing_id    uuid NOT NULL REFERENCES filings (id),
  amount_minor bigint NOT NULL CHECK (amount_minor >= 0),
  currency     text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  paid_at      timestamptz NOT NULL,
  -- A label for the dedicated company card (e.g. "gov-card-1"). Never a card number.
  card_label   text NOT NULL CHECK (card_label !~ '[0-9]{7,}'),
  reference    text,
  receipt_document_id uuid REFERENCES documents (id),
  note         text,
  recorded_by  uuid NOT NULL REFERENCES staff (id),
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Log rows keep plain ids for application, filing and document (no foreign key), so a log entry can never
-- block or be changed by anything that happens to those rows later.
CREATE TABLE activity_log (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq            bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  at             timestamptz NOT NULL DEFAULT now(),
  actor_kind     text NOT NULL CHECK (actor_kind IN ('traveler', 'staff', 'system')),
  actor_id       text NOT NULL,
  action         text NOT NULL,
  order_id       uuid REFERENCES orders (id),
  application_id uuid,
  filing_id      uuid,
  from_status    text,
  to_status      text,
  -- Names of the fields that changed. Never their values.
  fields         text[] NOT NULL DEFAULT '{}',
  -- Small non-personal facts (ids, counts, reason codes).
  meta           jsonb NOT NULL DEFAULT '{}'
);
CREATE INDEX activity_log_order_idx ON activity_log (order_id, at);

CREATE TABLE access_log (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  at             timestamptz NOT NULL DEFAULT now(),
  actor_kind     text NOT NULL CHECK (actor_kind IN ('traveler', 'staff', 'system')),
  actor_id       text NOT NULL,
  -- Why the passport-grade data was read.
  purpose        text NOT NULL CHECK (purpose IN ('detail_view', 'assist_view', 'document_open', 'portal_upload', 'passport_search', 'decision_download')),
  order_id       uuid REFERENCES orders (id),
  application_id uuid,
  document_id    uuid
);
CREATE INDEX access_log_order_idx ON access_log (order_id, at);

CREATE TABLE consents (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id        uuid NOT NULL REFERENCES orders (id),
  user_id         uuid REFERENCES users (id),
  country_code    text NOT NULL,
  declaration_key text NOT NULL,
  version         integer NOT NULL,
  -- SHA-256 of the exact text shown.
  text_sha256     text NOT NULL CHECK (text_sha256 ~ '^[0-9a-f]{64}$'),
  locale          text NOT NULL DEFAULT 'en',
  accepted_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, declaration_key, version)
);

CREATE TABLE country_state (
  country_code text PRIMARY KEY CHECK (country_code ~ '^[A-Z]{2}$'),
  state        text NOT NULL CHECK (state IN ('draft', 'live')),
  updated_by   uuid REFERENCES staff (id),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE outbox (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seq          bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  topic        text NOT NULL,
  order_id     uuid REFERENCES orders (id),
  -- Ids and status names only. Workers load anything else they need.
  payload      jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  attempts     integer NOT NULL DEFAULT 0,
  last_error   text
);
CREATE INDEX outbox_pending_idx ON outbox (created_at) WHERE processed_at IS NULL;

CREATE TABLE email_log (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id            uuid REFERENCES orders (id),
  kind                text NOT NULL,
  to_email            text NOT NULL,
  outbox_id           uuid REFERENCES outbox (id),
  status              text NOT NULL CHECK (status IN ('sent', 'failed')),
  provider_message_id text,
  sent_at             timestamptz NOT NULL DEFAULT now()
);

-- Not in the original table list: added at the back office's request (agent reports that the official form changed).
CREATE TABLE form_reports (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code       text NOT NULL CHECK (country_code ~ '^[A-Z]{2}$'),
  filing_id          uuid REFERENCES filings (id),
  portal_page        text,
  change_kind        text NOT NULL CHECK (change_kind IN ('new_field', 'field_gone', 'field_renamed', 'options_or_format', 'new_step', 'other')),
  -- Describes the form, never the traveler; refused when it holds a passport number or date of birth.
  description        text NOT NULL,
  can_finish_by_hand boolean NOT NULL,
  reported_by        uuid NOT NULL REFERENCES staff (id),
  created_at         timestamptz NOT NULL DEFAULT now(),
  resolved_by        uuid REFERENCES staff (id),
  resolved_at        timestamptz,
  resolution_note    text,
  CHECK ((resolved_by IS NULL) = (resolved_at IS NULL))
);
CREATE INDEX form_reports_open_idx ON form_reports (country_code) WHERE resolved_at IS NULL;
