/** Node-only start-up checks for production (review S8); called from instrumentation.ts. */
export async function checkProductionStart(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') return;
  const { productionEnvProblems } = await import('./src/lib/env.check');
  const problems = productionEnvProblems(process.env);
  if (problems.length === 0) problems.push(...(await databaseRoleProblems(process.env.DATABASE_URL!)));
  if (problems.length > 0) throw new Error(`The site cannot start in production:\n- ${problems.join('\n- ')}`);
  if (!process.env.TRUSTED_PROXY_HOPS) console.warn('TRUSTED_PROXY_HOPS is not set: the per-IP limit on code emails is off; per-address limits and the per-process ceiling apply.');
}

/** The auth tables and the service layer must be reached as the application role, never the owner or a superuser. */
async function databaseRoleProblems(url: string): Promise<string[]> {
  const pg = (await import('pg')).default;
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
    const { rows } = await client.query<{ superuser: boolean; member: boolean; owner: boolean }>(
      `SELECT r.rolsuper AS superuser,
              pg_has_role(current_user, 'evisa_app', 'MEMBER') AS member,
              EXISTS (SELECT 1 FROM pg_class c WHERE c.oid = to_regclass('public.orders') AND pg_get_userbyid(c.relowner) = current_user) AS owner
         FROM pg_roles r WHERE r.rolname = current_user`,
    );
    const row = rows[0];
    const out: string[] = [];
    if (!row || row.superuser) out.push('DATABASE_URL must not be a superuser');
    if (row && !row.member) out.push('DATABASE_URL must be a member of evisa_app');
    if (row?.owner) out.push('DATABASE_URL must not be the owner of the tables');
    return out;
  } catch (error) {
    return [`DATABASE_URL could not be checked (${error instanceof Error ? error.name : 'error'})`];
  } finally {
    await client.end().catch(() => undefined);
  }
}
