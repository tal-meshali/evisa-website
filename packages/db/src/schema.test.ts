import { randomUUID } from 'node:crypto';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { TABLES } from './schema';
import { createTestDatabase, type TestDatabase } from './testing';

let t: TestDatabase;
// Everything here runs as the application role (as the apps do); `oq` is the owner, used only where noted.
const q = (text: string, params: unknown[] = []) => t.db.pool.query(text, params);
const oq = (text: string, params: unknown[] = []) => t.owner.query(text, params);
beforeAll(async () => { t = await createTestDatabase(); });
afterAll(async () => { await t.drop(); });

const CONTRACT_TABLES = ['users', 'staff', 'orders', 'applications', 'filings', 'filing_steps', 'documents', 'check_runs', 'check_results', 'info_requests',
  'decisions', 'order_lines', 'price_snapshots', 'payments', 'refunds', 'gov_fee_payments', 'activity_log', 'access_log', 'consents', 'country_state', 'outbox', 'email_log'];

describe('schema', () => {
  it('has every table named in CONTRACTS.md (plus form_reports, rate_limits, decision_reasons and schema_migrations)', async () => {
    // Owner view: the application role cannot even see schema_migrations.
    const { rows } = await oq(`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`);
    const names = rows.map((r) => r.table_name).sort();
    expect(names).toEqual([...CONTRACT_TABLES, 'form_reports', 'rate_limits', 'decision_reasons', 'schema_migrations', 'service_price_rules', 'order_price_options'].sort());
  });

  it('Drizzle tables and the migrated database have the same columns', async () => {
    const { rows } = await q(`SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name <> 'schema_migrations'`);
    const inDb = new Set(rows.map((r) => `${r.table_name}.${r.column_name}`));
    const inCode = new Set(Object.values(TABLES).flatMap((tbl) => { const c = getTableConfig(tbl); return c.columns.map((col) => `${c.name}.${col.name}`); }));
    expect([...inCode].filter((c) => !inDb.has(c))).toEqual([]);
    expect([...inDb].filter((c) => !inCode.has(c))).toEqual([]);
  });
});

/** Rows inserted with plain SQL, bypassing the service layer on purpose. */
async function rawOrder(paid = true) {
  const staffId = randomUUID(), orderId = randomUUID(), appId = randomUUID(), filingId = randomUUID();
  await q(`INSERT INTO staff (id, email, display_name, role) VALUES ($1, $2, 'Raw', 'agent')`, [staffId, `${staffId}@staff.test`]);
  await q(`INSERT INTO orders (id, email, country_code, product_code, nationality, config_version, paid_at) VALUES ($1, 'raw@example.test', 'MA', 'p', 'ISR', 1, $2)`, [orderId, paid ? new Date() : null]);
  await q(`INSERT INTO filings (id, order_id, position, unit) VALUES ($1, $2, 0, 'family')`, [filingId, orderId]);
  await q(`INSERT INTO applications (id, order_id, position, filing_id) VALUES ($1, $2, 0, $3)`, [appId, orderId, filingId]);
  // A check run for the current answers (version 0): the trigger wants one before ready_to_submit.
  await q(`INSERT INTO check_runs (application_id, trigger, answers_version, trip_answers_version, created_by_kind, created_by_id) VALUES ($1, 'staff', 0, 0, 'staff', $2)`, [appId, staffId]);
  return { staffId, orderId, appId, filingId };
}
/** Give the filing its government reference (what setGovernmentReference does), so `submitted` can match it. */
const filingRef = (o: { filingId: string }, ref: string) => q(`UPDATE filings SET gov_reference = $2 WHERE id = $1`, [o.filingId, ref]);
/** Move a status the way transition() does: with the transaction-local token. */
async function withToken(appId: string, status: string, set = 'status = $2') {
  const c = await t.db.pool.connect();
  try {
    await c.query('BEGIN');
    await c.query(`SELECT set_config('evisa.transition', $1, true)`, [`${appId}:${status}`]);
    await c.query(`UPDATE applications SET ${set} WHERE id = $1`, [appId, status]);
    await c.query('COMMIT');
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}
async function rawDecision(o: { orderId: string; appId: string; staffId: string }, outcome = 'approved') {
  const docId = randomUUID(), decId = randomUUID();
  await q(`INSERT INTO documents (id, order_id, application_id, kind, source, storage_key, sha256, mime, bytes, uploaded_by_kind, uploaded_by_id)
           VALUES ($1, $2, $3, 'decision', 'government', 'k', $4, 'application/pdf', 3, 'staff', 'x')`, [docId, o.orderId, o.appId, 'a'.repeat(64)]);
  await q(`INSERT INTO decisions (id, application_id, outcome, gov_reference, decision_date, document_id, recorded_by) VALUES ($1, $2, $3, 'REF', '2026-12-01', $4, $5)`, [decId, o.appId, outcome, docId, o.staffId]);
  return { docId, decId };
}

describe('status guard: direct writes are refused', () => {
  it('refuses a plain UPDATE of applications.status, for every target status', async () => {
    const o = await rawOrder();
    for (const s of ['needs_info', 'ready_to_submit', 'submitted', 'approved', 'rejected'])
      await expect(q(`UPDATE applications SET status = $2 WHERE id = $1`, [o.appId, s]), s).rejects.toThrow(/only be changed by transition\(\)/);
    expect((await q(`SELECT status FROM applications WHERE id = $1`, [o.appId])).rows[0].status).toBe('draft');
  });

  it('a token for another application or another status does not work', async () => {
    const o = await rawOrder(), other = await rawOrder();
    const c = await t.db.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query(`SELECT set_config('evisa.transition', $1, true)`, [`${other.appId}:ready_to_submit`]);
      await expect(c.query(`UPDATE applications SET status = 'ready_to_submit' WHERE id = $1`, [o.appId])).rejects.toThrow(/transition\(\)/);
      await c.query('ROLLBACK');
      await c.query('BEGIN');
      await c.query(`SELECT set_config('evisa.transition', $1, true)`, [`${o.appId}:needs_info`]);
      await expect(c.query(`UPDATE applications SET status = 'ready_to_submit' WHERE id = $1`, [o.appId])).rejects.toThrow(/transition\(\)/);
      await c.query('ROLLBACK');
    } finally { c.release(); }
  });

  it('the token does not outlive its transaction', async () => {
    const o = await rawOrder();
    await withToken(o.appId, 'ready_to_submit');
    await expect(q(`UPDATE applications SET status = 'needs_info' WHERE id = $1`, [o.appId])).rejects.toThrow(/transition\(\)/);
  });

  it('even with a token, illegal pairs are refused', async () => {
    const o = await rawOrder();
    for (const s of ['submitted', 'approved', 'rejected']) await expect(withToken(o.appId, s), s).rejects.toThrow(/illegal status change|needs|gov_reference|decision/);
    await withToken(o.appId, 'ready_to_submit');
    await expect(withToken(o.appId, 'rejected')).rejects.toThrow(/illegal status change/);
    // ready_to_submit -> draft is legal since review B2 (an edit after "ready" sends the application back).
    await withToken(o.appId, 'draft');
    await expect(withToken(o.appId, 'submitted')).rejects.toThrow(/illegal status change/);
    await expect(withToken(o.appId, 'approved')).rejects.toThrow(/illegal status change|decision/);
  });

  it('submitted needs a government reference', async () => {
    const o = await rawOrder();
    await withToken(o.appId, 'ready_to_submit');
    await expect(withToken(o.appId, 'submitted')).rejects.toThrow(/applications_gov_reference_required|government reference of the filing/);
    await expect(withToken(o.appId, 'submitted', `status = $2, gov_reference = '  '`)).rejects.toThrow(/applications_gov_reference_required|government reference of the filing/);
    await filingRef(o, 'REF-1');
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'REF-1'`);
    await expect(q(`UPDATE applications SET gov_reference = 'OTHER' WHERE id = $1`, [o.appId])).rejects.toThrow(/cannot change after submission/);
  });

  it('approved and rejected need a decision row for this application with that outcome', async () => {
    const o = await rawOrder();
    await withToken(o.appId, 'ready_to_submit');
    await filingRef(o, 'REF-1');
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'REF-1'`);
    await expect(withToken(o.appId, 'approved')).rejects.toThrow(/applications_decision_required|recorded decision/);
    await expect(withToken(o.appId, 'rejected')).rejects.toThrow(/applications_decision_required|recorded decision/);
    // A decision that belongs to another application is refused.
    const other = await rawOrder();
    await withToken(other.appId, 'ready_to_submit');
    await filingRef(other, 'REF-2');
    await withToken(other.appId, 'submitted', `status = $2, gov_reference = 'REF-2'`);
    const foreign = await rawDecision(other, 'approved');
    await expect(withToken(o.appId, 'approved', `status = $2, decision_id = '${foreign.decId}'`)).rejects.toThrow(/does not belong/);
    // The outcome must match the status.
    const d = await rawDecision(o, 'rejected');
    await expect(withToken(o.appId, 'approved', `status = $2, decision_id = '${d.decId}'`)).rejects.toThrow(/recorded decision with that outcome/);
    await withToken(o.appId, 'rejected', `status = $2, decision_id = '${d.decId}'`);
    await expect(q(`UPDATE applications SET decision_id = NULL WHERE id = $1`, [o.appId])).rejects.toThrow(/cannot change once set/);
  });

  it('a decision cannot be inserted for an application that is not submitted, or with a non-government file', async () => {
    const o = await rawOrder();
    await expect(rawDecision(o)).rejects.toThrow(/submitted application/);
    await withToken(o.appId, 'ready_to_submit');
    await filingRef(o, 'R');
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'R'`);
    const docId = randomUUID();
    await q(`INSERT INTO documents (id, order_id, kind, source, storage_key, sha256, mime, bytes, uploaded_by_kind, uploaded_by_id) VALUES ($1, $2, 'photo', 'traveler', 'k', $3, 'image/jpeg', 3, 'traveler', 'x')`, [docId, o.orderId, 'b'.repeat(64)]);
    await expect(q(`INSERT INTO decisions (application_id, outcome, gov_reference, decision_date, document_id, recorded_by) VALUES ($1, 'approved', 'R', '2026-12-01', $2, $3)`, [o.appId, docId, o.staffId])).rejects.toThrow(/government document/);
  });

  it('applications cannot be inserted in any status but draft, and status cannot change on an unpaid order', async () => {
    const o = await rawOrder(false);
    await expect(q(`INSERT INTO applications (order_id, position, status) VALUES ($1, 5, 'submitted')`, [o.orderId])).rejects.toThrow(/created as draft|gov_reference/);
    await expect(q(`INSERT INTO applications (order_id, position, status) VALUES ($1, 5, 'ready_to_submit')`, [o.orderId])).rejects.toThrow(/created as draft/);
    await expect(withToken(o.appId, 'ready_to_submit')).rejects.toThrow(/unpaid order/);
  });
});

describe('other constraints', () => {
  it('order lines are government_fee or service_fee, nothing else', async () => {
    const o = await rawOrder();
    const snap = randomUUID();
    await q(`INSERT INTO price_snapshots (id, order_id, config_version, currency, government_total_minor, service_total_minor, total_minor) VALUES ($1, $2, 1, 'ILS', 100, 200, 300)`, [snap, o.orderId]);
    const ins = (kind: string) => q(`INSERT INTO order_lines (order_id, price_snapshot_id, application_id, kind, amount_minor, currency, original_amount_minor, original_currency) VALUES ($1, $2, $3, $4, 100, 'ILS', 100, 'ILS')`, [o.orderId, snap, o.appId, kind]);
    for (const bad of ['total', 'fee', 'combined', '']) await expect(ins(bad), bad).rejects.toThrow(/order_lines_kind_check/);
    await ins('government_fee');
    await ins('service_fee');
    await expect(ins('service_fee')).rejects.toThrow(/duplicate key/);
    await expect(q(`INSERT INTO price_snapshots (order_id, config_version, currency, government_total_minor, service_total_minor, total_minor, superseded_at) VALUES ($1, 1, 'ILS', 100, 200, 301, now())`, [o.orderId])).rejects.toThrow(/check/);
  });

  it('a by-hand step cannot be ticked without a staff member, and hand kinds are always by-hand', async () => {
    const o = await rawOrder();
    await q(`INSERT INTO filing_steps (filing_id, position, step_key, label, kind, by_hand) VALUES ($1, 0, 'captcha', 'c', 'captcha', true)`, [o.filingId]);
    await expect(q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'system' WHERE filing_id = $1`, [o.filingId])).rejects.toThrow(/filing_steps_by_hand_needs_staff/);
    await expect(q(`UPDATE filing_steps SET done_at = now() WHERE filing_id = $1`, [o.filingId])).rejects.toThrow(/check/);
    await q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'staff', done_by_staff_id = $2 WHERE filing_id = $1`, [o.filingId, o.staffId]);
    // 0010: only the CAPTCHA and the payment are always by hand (Tal 2026-12-03).
    for (const kind of ['captcha', 'payment'])
      await expect(q(`INSERT INTO filing_steps (filing_id, position, step_key, label, kind, by_hand) VALUES ($1, 1, $2, 'x', $2, false)`, [o.filingId, kind]), kind).rejects.toThrow(/filing_steps_hand_kinds/);
  });

  it('0010: a portal-action step the system completes needs a basis; one mailbox message completes one step', async () => {
    const o = await rawOrder();
    let pos = 10;
    for (const kind of ['terms', 'declaration', 'emailLink', 'otp', 'review', 'finalSubmit']) {
      await q(`INSERT INTO filing_steps (filing_id, position, step_key, label, kind, by_hand) VALUES ($1, $2, $3, 'x', $3, false)`, [o.filingId, pos++, kind]);
      await expect(q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'system' WHERE filing_id = $1 AND step_key = $2`, [o.filingId, kind]), kind).rejects.toThrow(/filing_steps_system_needs_basis/);
    }
    await expect(q(`UPDATE filing_steps SET done_basis = 'x' WHERE filing_id = $1 AND step_key = 'terms'`, [o.filingId])).rejects.toThrow(/filing_steps_basis_when_done/);
    await q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'system', done_basis = 'consent:submitToGovernment@2' WHERE filing_id = $1 AND step_key = 'terms'`, [o.filingId]);
    await q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'system', done_basis = 'mailbox:<m1@x>' WHERE filing_id = $1 AND step_key = 'emailLink'`, [o.filingId]);
    await expect(q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'system', done_basis = 'mailbox:<m1@x>' WHERE filing_id = $1 AND step_key = 'otp'`, [o.filingId])).rejects.toThrow(/filing_steps_mailbox_message_once/);
  });

  it('paid_at and the order number never change once set; a filing cannot be submitted without a reference', async () => {
    const o = await rawOrder();
    await expect(q(`UPDATE orders SET paid_at = NULL WHERE id = $1`, [o.orderId])).rejects.toThrow(/paid_at cannot change/);
    await expect(q(`UPDATE orders SET paid_at = now() + interval '1 day' WHERE id = $1`, [o.orderId])).rejects.toThrow(/paid_at cannot change/);
    await expect(q(`UPDATE orders SET public_no = 'DV-99999' WHERE id = $1`, [o.orderId])).rejects.toThrow(/public_no cannot change/);
    await expect(q(`UPDATE filings SET submitted_at = now() WHERE id = $1`, [o.filingId])).rejects.toThrow(/check/);
    expect((await q(`SELECT public_no FROM orders WHERE id = $1`, [o.orderId])).rows[0].public_no).toMatch(/^DV-\d{5,}$/);
  });

  it('a stored document hash cannot be rewritten', async () => {
    const o = await rawOrder();
    const id = randomUUID();
    await q(`INSERT INTO documents (id, order_id, kind, source, storage_key, sha256, mime, bytes, uploaded_by_kind, uploaded_by_id) VALUES ($1, $2, 'decision', 'government', 'k', $3, 'application/pdf', 3, 'staff', 'x')`, [id, o.orderId, 'c'.repeat(64)]);
    await expect(q(`UPDATE documents SET sha256 = $2 WHERE id = $1`, [id, 'd'.repeat(64)])).rejects.toThrow(/cannot change/);
  });
});

describe('insert-only tables', () => {
  const tables = ['activity_log', 'access_log', 'decisions'] as const;
  beforeAll(async () => {
    const o = await rawOrder();
    await withToken(o.appId, 'ready_to_submit');
    await filingRef(o, 'R');
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'R'`);
    await rawDecision(o);
    await q(`INSERT INTO activity_log (actor_kind, actor_id, action) VALUES ('system', 't', 'test')`);
    await q(`INSERT INTO access_log (actor_kind, actor_id, purpose) VALUES ('staff', 't', 'detail_view')`);
  });

  it.each(tables)('%s: UPDATE, DELETE and TRUNCATE are refused by trigger, even for the owner', async (table) => {
    const col = table === 'decisions' ? `gov_reference = 'X'` : `actor_id = 'someone-else'`;
    await expect(oq(`UPDATE ${table} SET ${col}`)).rejects.toThrow(/insert-only \(UPDATE refused\)/);
    await expect(oq(`DELETE FROM ${table}`)).rejects.toThrow(/insert-only \(DELETE refused\)/);
    await expect(oq(`TRUNCATE ${table} CASCADE`)).rejects.toThrow(/insert-only \(TRUNCATE refused\)/);
    // The application role does not even get as far as the trigger.
    await expect(q(`UPDATE ${table} SET ${col}`)).rejects.toThrow(/permission denied/);
    await expect(q(`DELETE FROM ${table}`)).rejects.toThrow(/permission denied/);
    expect(Number((await q(`SELECT count(*) AS n FROM ${table}`)).rows[0].n)).toBeGreaterThan(0);
  });

  it.each(tables)('%s: the application role has INSERT and SELECT but no UPDATE, DELETE or TRUNCATE', async (table) => {
    const { rows } = await q(`SELECT privilege_type FROM information_schema.role_table_grants WHERE grantee = 'evisa_app' AND table_name = $1`, [table]);
    expect(rows.map((r) => r.privilege_type).sort()).toEqual(['INSERT', 'SELECT']);
    const c = await t.db.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query('SET LOCAL ROLE evisa_app');
      await expect(c.query(`DELETE FROM ${table}`)).rejects.toThrow(/permission denied/);
    } finally { await c.query('ROLLBACK'); c.release(); }
  });

  it('access_log refuses an unknown purpose', async () => {
    await expect(q(`INSERT INTO access_log (actor_kind, actor_id, purpose) VALUES ('staff', 't', 'curiosity')`)).rejects.toThrow(/check/);
  });
});

// Review B1: the service layer runs as a login role that is a member of evisa_app, never as owner or superuser.
describe('application role (review B1)', () => {
  it('the test handle connects as a non-superuser member of evisa_app, not as the owner', async () => {
    const { rows } = await q(`SELECT current_user AS u, r.rolsuper, r.rolcreaterole, r.rolbypassrls, pg_has_role(current_user, 'evisa_app', 'member') AS member
                              FROM pg_roles r WHERE r.rolname = current_user`);
    expect(rows[0]).toEqual({ u: t.appRole, rolsuper: false, rolcreaterole: false, rolbypassrls: false, member: true });
    const owner = (await q(`SELECT tableowner FROM pg_tables WHERE tablename = 'applications'`)).rows[0].tableowner;
    expect(owner).not.toBe(t.appRole);
  });

  it('cannot switch the guard triggers off, nor replicate around them (the reviewer\'s two statements)', async () => {
    const o = await rawOrder();
    await expect(q(`ALTER TABLE activity_log DISABLE TRIGGER activity_log_insert_only`)).rejects.toThrow(/must be owner|permission denied/);
    const c = await t.db.pool.connect();
    try {
      await c.query('BEGIN');
      await expect(c.query(`SET LOCAL session_replication_role = replica`)).rejects.toThrow(/permission denied/);
    } finally { await c.query('ROLLBACK'); c.release(); }
    await expect(q(`UPDATE applications SET status = 'rejected' WHERE id = $1`, [o.appId])).rejects.toThrow(/transition\(\)/);
  });

  it('order lines can be deleted only while the order is unpaid; never truncated', async () => {
    const paid = await rawOrder(true), unpaid = await rawOrder(false);
    for (const o of [paid, unpaid]) {
      const snap = randomUUID();
      await q(`INSERT INTO price_snapshots (id, order_id, config_version, currency, government_total_minor, service_total_minor, total_minor) VALUES ($1, $2, 1, 'ILS', 0, 100, 100)`, [snap, o.orderId]);
      await q(`INSERT INTO order_lines (order_id, price_snapshot_id, application_id, kind, amount_minor, currency, original_amount_minor, original_currency) VALUES ($1, $2, $3, 'service_fee', 100, 'ILS', 100, 'ILS')`, [o.orderId, snap, o.appId]);
    }
    await expect(q(`DELETE FROM order_lines WHERE order_id = $1`, [paid.orderId])).rejects.toThrow(/paid order cannot be deleted/);
    expect((await q(`DELETE FROM order_lines WHERE order_id = $1`, [unpaid.orderId])).rowCount).toBe(1);
    await expect(q(`TRUNCATE order_lines`)).rejects.toThrow(/permission denied|refused/);
  });

  it('tables added by a later migration get the app role\'s rights by default', async () => {
    await oq(`CREATE TABLE later_table (id int)`);
    try {
      await q(`INSERT INTO later_table VALUES (1)`);
      expect((await q(`SELECT count(*)::int AS n FROM later_table`)).rows[0].n).toBe(1);
    } finally { await oq(`DROP TABLE later_table`); }
  });
});

// Review S9: a forged token alone is no longer enough for ready_to_submit or submitted.
describe('status guard repeats the service rules (review S9)', () => {
  it('ready_to_submit needs a check run made for the current answers version', async () => {
    const o = await rawOrder();
    await oq(`UPDATE applications SET answers_version = 3 WHERE id = $1`, [o.appId]);
    await expect(withToken(o.appId, 'ready_to_submit')).rejects.toThrow(/check run for the current answers/);
  });

  it('submitted needs the filing\'s own reference and every by-hand step ticked by staff', async () => {
    const o = await rawOrder();
    await q(`INSERT INTO filing_steps (filing_id, position, step_key, label, kind, by_hand) VALUES ($1, 0, 'captcha', 'c', 'captcha', true)`, [o.filingId]);
    await withToken(o.appId, 'ready_to_submit');
    await filingRef(o, 'REF-OK');
    await expect(withToken(o.appId, 'submitted', `status = $2, gov_reference = 'INVENTED'`)).rejects.toThrow(/government reference of the filing/);
    await expect(withToken(o.appId, 'submitted', `status = $2, gov_reference = 'REF-OK'`)).rejects.toThrow(/by-hand step ticked by staff/);
    await q(`UPDATE filing_steps SET done_at = now(), done_by_kind = 'staff', done_by_staff_id = $2 WHERE filing_id = $1`, [o.filingId, o.staffId]);
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'REF-OK'`);
  });

  it('answers cannot be rewritten by SQL once submitted (only nulled by the purge)', async () => {
    const o = await rawOrder();
    await withToken(o.appId, 'ready_to_submit');
    await filingRef(o, 'R9');
    await withToken(o.appId, 'submitted', `status = $2, gov_reference = 'R9'`);
    await expect(q(`UPDATE applications SET answers_enc = '\\x01' WHERE id = $1`, [o.appId])).rejects.toThrow(/answers cannot change after submission/);
    await q(`UPDATE applications SET answers_enc = NULL WHERE id = $1`, [o.appId]);
  });
});
