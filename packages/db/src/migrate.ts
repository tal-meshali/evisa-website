/**
 * Minimal migration runner: applies migrations/*.sql in name order, each in its own transaction,
 * and records them in schema_migrations. No prompts.
 * CLI: `pnpm --filter @evisa/db migrate` connects as the owner (MIGRATE_DATABASE_URL, else DATABASE_ADMIN_URL,
 * else DATABASE_URL) and, outside production, creates the application login role named in DATABASE_URL.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';

export const MIGRATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

export async function migrate(connectionString: string): Promise<{ applied: string[] }> {
  const client = new pg.Client({ connectionString });
  await client.connect();
  const applied: string[] = [];
  try {
    await client.query('SELECT pg_advisory_lock(771001)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
    const done = new Set((await client.query<{ name: string }>('SELECT name FROM schema_migrations')).rows.map((r) => r.name));
    for (const name of readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql')).sort()) {
      if (done.has(name)) continue;
      const sql = readFileSync(join(MIGRATIONS_DIR, name), 'utf8');
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        throw new Error(`Migration ${name} failed: ${(e as Error).message}`);
      }
      applied.push(name);
    }
    await client.query('SELECT pg_advisory_unlock(771001)');
  } finally {
    await client.end();
  }
  return { applied };
}

const ident = (s: string): string => {
  if (!/^[a-z_][a-z0-9_]{0,62}$/.test(s)) throw new Error('Role names must be lower-case letters, digits and underscores');
  return `"${s}"`;
};

/**
 * Development and tests only: make sure the login role the application connects as exists, is not a
 * superuser, and is a member of `evisa_app` (which holds the table rights). Idempotent. Run as the owner.
 * Production creates its own login role by hand (GRANT evisa_app TO <role>); this function refuses there.
 */
export async function ensureRuntimeRole(adminUrl: string, role: { name: string; password: string }, env: Record<string, string | undefined> = process.env): Promise<void> {
  if (env.NODE_ENV === 'production') throw new Error('ensureRuntimeRole() is for development and tests; create the production login role by hand');
  const name = ident(role.name);
  const client = new pg.Client({ connectionString: adminUrl });
  await client.connect();
  try {
    // Roles are shared by every database of the server, so two migrations may race: take one lock.
    await client.query('SELECT pg_advisory_lock(771002)');
    const { rows } = await client.query<{ rolsuper: boolean }>('SELECT rolsuper FROM pg_roles WHERE rolname = $1', [role.name]);
    if (rows[0]?.rolsuper) throw new Error(`Role ${role.name} is a superuser; the application must not connect as it`);
    const password = (await client.query<{ p: string }>('SELECT quote_literal($1) AS p', [role.password])).rows[0]!.p;
    const attrs = `LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS PASSWORD ${password}`;
    await client.query(rows[0] ? `ALTER ROLE ${name} ${attrs}` : `CREATE ROLE ${name} ${attrs}`);
    await client.query(`GRANT evisa_app TO ${name}`);
    await client.query('SELECT pg_advisory_unlock(771002)');
  } finally {
    await client.end();
  }
}

/** The role and password inside a connection string. */
export function credentialsOf(url: string): { name: string; password: string } {
  const u = new URL(url);
  return { name: decodeURIComponent(u.username), password: decodeURIComponent(u.password) };
}

/** Owner connection for migrations and the seed: MIGRATE_DATABASE_URL, else DATABASE_ADMIN_URL, else DATABASE_URL. */
export function adminUrlFromEnv(env: Record<string, string | undefined> = process.env): string {
  return env.MIGRATE_DATABASE_URL ?? env.DATABASE_ADMIN_URL ?? env.DATABASE_URL ?? 'postgres://evisa:evisa@127.0.0.1:5432/evisa_dev';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const adminUrl = adminUrlFromEnv();
  const runtimeUrl = process.env.DATABASE_URL;
  (async () => {
    const r = await migrate(adminUrl);
    console.log(r.applied.length ? `Applied: ${r.applied.join(', ')}` : 'Nothing to apply');
    // When DATABASE_URL names a different role than the owner, that is the role the apps connect as.
    if (runtimeUrl && credentialsOf(runtimeUrl).name !== credentialsOf(adminUrl).name) {
      if (process.env.NODE_ENV === 'production') console.log('Production: create the login role by hand and GRANT evisa_app TO it.');
      else {
        await ensureRuntimeRole(adminUrl, credentialsOf(runtimeUrl));
        console.log(`Application role ${credentialsOf(runtimeUrl).name} is ready (member of evisa_app, not a superuser).`);
      }
    } else console.log('Note: DATABASE_URL uses the owner role. Set DATABASE_ADMIN_URL to the owner and DATABASE_URL to an application role.');
  })().catch((e) => { console.error((e as Error).message); process.exit(1); });
}
