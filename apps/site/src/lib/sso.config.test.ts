import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { messagesFor } from '@/messages';
import { appleClientSecret, APPLE_SECRET_SECONDS } from './appleSecret';
import { productionEnvProblems } from './env.check';
import { ssoAccountLinking, ssoEnvProblems, ssoErrorKind, ssoFormActionOrigins, ssoProvider, ssoProviders, ssoUserProblem, testIssuer } from './sso.config';
import { ssoNames } from './ssoText';

const GOOGLE = { GOOGLE_CLIENT_ID: 'fake-id.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'fake-secret' };
const APPLE = { APPLE_CLIENT_ID: 'test.example.signin', APPLE_TEAM_ID: 'TEAM000000', APPLE_KEY_ID: 'KEY0000000', APPLE_PRIVATE_KEY: 'fake' };
const TEST = { SSO_TEST_ISSUER: 'http://127.0.0.1:3990', SSO_TEST_CLIENT_ID: 'site-e2e' };

describe('which providers are on', () => {
  it('none without their variables: no buttons, no extra form-action origin', () => {
    expect(ssoProviders({})).toEqual([]);
    expect(ssoFormActionOrigins({})).toEqual([]);
    expect(ssoNames(messagesFor('en'), {})).toBe('');
  });

  it('Google needs both its variables; Apple needs all four', () => {
    expect(ssoProviders({ GOOGLE_CLIENT_ID: 'x' })).toEqual([]);
    expect(ssoProviders({ ...GOOGLE, GOOGLE_CLIENT_SECRET: '  ' })).toEqual([]);
    expect(ssoProviders(GOOGLE).map((p) => p.id)).toEqual(['google']);
    expect(ssoProviders({ ...APPLE, APPLE_KEY_ID: '' })).toEqual([]);
    expect(ssoProviders({ ...GOOGLE, ...APPLE }).map((p) => p.id)).toEqual(['google', 'apple']);
    expect(ssoNames(messagesFor('en'), { ...GOOGLE, ...APPLE })).toBe('Google or Apple');
  });

  it('form-action allows exactly the providers that are on', () => {
    expect(ssoFormActionOrigins(GOOGLE)).toEqual(['https://accounts.google.com']);
    expect(ssoFormActionOrigins({ ...GOOGLE, ...APPLE })).toEqual(['https://accounts.google.com', 'https://appleid.apple.com']);
    expect(ssoFormActionOrigins(TEST)).toEqual(['http://127.0.0.1:3990']);
  });

  it('the test provider only on a loopback address and never in production', () => {
    expect(ssoProviders(TEST).map((p) => p.id)).toEqual(['test-oidc']);
    expect(testIssuer({ ...TEST, SSO_TEST_ISSUER: 'https://accounts.google.com' })).toBeNull();
    expect(testIssuer({ ...TEST, SSO_TEST_ISSUER: 'http://10.0.0.5:3990' })).toBeNull();
    expect(testIssuer({ ...TEST, SSO_TEST_ISSUER: 'not a url' })).toBeNull();
    expect(testIssuer({ ...TEST, SSO_TEST_CLIENT_ID: '' })).toBeNull();
    expect(ssoProviders({ ...TEST, NODE_ENV: 'production' })).toEqual([]);
  });

  it('a provider id from a form is looked up, never trusted', () => {
    expect(ssoProvider('google', GOOGLE)?.origin).toBe('https://accounts.google.com');
    expect(ssoProvider('apple', GOOGLE)).toBeNull();
    expect(ssoProvider('github', GOOGLE)).toBeNull();
    expect(ssoProvider(null, GOOGLE)).toBeNull();
  });

  it('production refuses to start half-configured, or with the test provider', () => {
    expect(ssoEnvProblems({ GOOGLE_CLIENT_ID: 'x' })).toHaveLength(1);
    expect(ssoEnvProblems({ APPLE_CLIENT_ID: 'x', APPLE_TEAM_ID: 'y' })).toHaveLength(1);
    expect(ssoEnvProblems({ ...GOOGLE, ...APPLE })).toEqual([]);
    expect(ssoEnvProblems({ ...TEST, NODE_ENV: 'production' })).toHaveLength(1);
    const base = { NODE_ENV: 'production' as const, SITE_URL: 'https://site.example.test', DATABASE_URL: 'postgres://x', SITE_AUTH_SECRET: 's' };
    expect(productionEnvProblems(base)).toEqual([]);
    expect(productionEnvProblems({ ...base, GOOGLE_CLIENT_SECRET: 'x' })).toHaveLength(1);
  });
});

describe('who may sign in with a provider', () => {
  const oauth = (action: string) => ({ method: 'oauth', action });
  it('only a provider-verified email, on create, link and every later sign-in', () => {
    for (const action of ['create-user', 'link-account', 'sign-in']) {
      expect(ssoUserProblem({ user: { email: 'noa@example.test', emailVerified: true }, source: oauth(action) })).toBeNull();
      expect(ssoUserProblem({ user: { email: 'noa@example.test', emailVerified: 'true' }, source: oauth(action) })).toBeNull();
      expect(ssoUserProblem({ user: { email: 'noa@example.test', emailVerified: false }, source: oauth(action) })?.error).toBe('email_not_verified');
      expect(ssoUserProblem({ user: { email: 'noa@example.test' }, source: oauth(action) })?.error).toBe('email_not_verified');
      expect(ssoUserProblem({ user: { email: 'noa@example.test', emailVerified: 'false' }, source: oauth(action) })?.error).toBe('email_not_verified');
      expect(ssoUserProblem({ user: { emailVerified: true }, source: oauth(action) })?.error).toBe('email_missing');
    }
  });

  it('the email code is not judged here (it proves the address itself)', () => {
    expect(ssoUserProblem({ user: { email: 'noa@example.test', emailVerified: false }, source: { method: 'email-otp', action: 'create-user' } })).toBeNull();
  });

  it('links only to a verified account with the same address, and only for providers that are on', () => {
    const linking = ssoAccountLinking({ ...GOOGLE, ...APPLE });
    expect(linking).toEqual({ enabled: true, trustedProviders: ['google', 'apple'], allowDifferentEmails: false, requireLocalEmailVerified: true });
    expect(ssoAccountLinking({}).trustedProviders).toEqual([]);
  });

  it('sign-in page messages for provider errors', () => {
    expect(ssoErrorKind('email_not_verified')).toBe('unverified');
    expect(ssoErrorKind('email_missing')).toBe('unverified');
    expect(ssoErrorKind('state_mismatch')).toBe('failed');
    expect(ssoErrorKind(undefined)).toBeNull();
  });
});

describe("Apple's client secret", () => {
  it('is an ES256 JWT for the Services ID, signed with the key, under six months', () => {
    const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString().replace(/\n/g, '\\n');
    const now = Date.UTC(2026, 10, 30);
    const jwt = appleClientSecret({ teamId: 'TEAM000000', keyId: 'KEY0000000', clientId: 'test.example.signin', privateKey: pem }, now);
    const [h, c, sig] = jwt.split('.');
    expect(JSON.parse(Buffer.from(h!, 'base64url').toString())).toEqual({ alg: 'ES256', kid: 'KEY0000000', typ: 'JWT' });
    const claims = JSON.parse(Buffer.from(c!, 'base64url').toString());
    expect(claims).toMatchObject({ iss: 'TEAM000000', sub: 'test.example.signin', aud: 'https://appleid.apple.com', iat: now / 1000 });
    expect(claims.exp - claims.iat).toBe(APPLE_SECRET_SECONDS);
    expect(APPLE_SECRET_SECONDS).toBeLessThan(183 * 86400);
    const ok = verify('sha256', Buffer.from(`${h}.${c}`), { key: createPublicKey(publicKey.export({ type: 'spki', format: 'pem' })), dsaEncoding: 'ieee-p1363' }, Buffer.from(sig!, 'base64url'));
    expect(ok).toBe(true);
  });
});
