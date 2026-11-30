/** Pure start-up checks, kept free of 'server-only' so instrumentation.ts and the unit tests can import them. */
import { ssoEnvProblems } from './sso.config';

/** Production settings that must be present before the server takes traffic. Empty outside production. */
export function productionEnvProblems(env: NodeJS.ProcessEnv = process.env): string[] {
  if (env.NODE_ENV !== 'production') return [];
  const problems: string[] = [];
  if (!env.SITE_URL || !env.SITE_URL.startsWith('https://')) problems.push('SITE_URL must be set to the https origin of the site');
  if (!env.DATABASE_URL) problems.push('DATABASE_URL must be set (the application role, a member of evisa_app)');
  if (!env.SITE_AUTH_SECRET && !env.BETTER_AUTH_SECRET) problems.push('SITE_AUTH_SECRET is required');
  const hops = env.TRUSTED_PROXY_HOPS;
  if (hops !== undefined && !/^\d+$/.test(hops)) problems.push('TRUSTED_PROXY_HOPS must be a whole number');
  // "Continue with Google / Apple": a half-configured provider, or the e2e mock provider (Tal's decision 6).
  problems.push(...ssoEnvProblems(env));
  return problems;
}
