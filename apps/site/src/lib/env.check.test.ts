import { describe, expect, it } from 'vitest';
import { productionEnvProblems } from './env.check';

const env = (values: Record<string, string>) => values as unknown as NodeJS.ProcessEnv;

describe('production start-up checks (review S8)', () => {
  it('asks nothing outside production', () => {
    expect(productionEnvProblems(env({ NODE_ENV: 'development' }))).toEqual([]);
  });
  it('fails closed in production without an https SITE_URL, a DATABASE_URL or an auth secret', () => {
    const problems = productionEnvProblems(env({ NODE_ENV: 'production', SITE_URL: 'http://example.test' }));
    expect(problems.join('\n')).toMatch(/SITE_URL/);
    expect(problems.join('\n')).toMatch(/DATABASE_URL/);
    expect(problems.join('\n')).toMatch(/SITE_AUTH_SECRET/);
  });
  it('passes a complete production setting', () => {
    expect(productionEnvProblems(env({ NODE_ENV: 'production', SITE_URL: 'https://visas.example.test', DATABASE_URL: 'postgres://app@db/evisa', SITE_AUTH_SECRET: 'x', TRUSTED_PROXY_HOPS: '1' }))).toEqual([]);
  });
});
