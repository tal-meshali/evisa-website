/**
 * The mock-only HTTP client refuses, before any socket is opened, every endpoint a person owns on the
 * mocks (review S7) and every host that is not loopback. No mock needs to run for these tests: each call
 * must throw before it connects.
 */
import { describe, expect, it } from 'vitest';
import { mockRequest } from './loopback-http';

const BASE = 'http://127.0.0.1:9'; // discard port: nothing listens there; a refused call never gets that far

describe('mockRequest denylist', () => {
  it.each([
    ['LK confirm (declaration + final submit)', `${BASE}/api/v1/applications/abc/confirm`, 'POST'],
    ['LK payments', `${BASE}/api/v1/applications/abc/payments`, 'POST'],
    ['LK payment callback', `${BASE}/api/v1/payments/callback`, 'POST'],
    ['MA submit', `${BASE}/api/v1/applications/abc/submit`, 'POST'],
    ['MA payments', `${BASE}/api/v1/applications/abc/payments`, 'POST'],
    ['VN payment', `${BASE}/api/v1/applications/ABC123/payment`, 'POST'],
    ['mock decision helper', `${BASE}/_mock/decide/LK123`, 'POST'],
    ['encoded segment', `${BASE}/api/v1/applications/abc/%73ubmit`, 'POST'],
    ['upper case', `${BASE}/api/v1/applications/abc/SUBMIT`, 'POST'],
    ['generic pay', `${BASE}/pay`, 'GET'],
  ] as const)('refuses %s', async (_name, url, method) => {
    await expect(mockRequest(url, { method })).rejects.toThrow(/Refusing: .*person's step/);
  });

  it('refuses a body that ticks a declaration, at any depth (the Vietnam mock files on that call)', async () => {
    for (const json of [{ declaration: true }, { form: { declaration: 'yes' } }, { declarationAccepted: 1 }, [{ declaration: true }]])
      await expect(mockRequest(`${BASE}/api/v1/applications`, { method: 'POST', json }), JSON.stringify(json)).rejects.toThrow(/ticks a declaration/);
  });

  it('refuses hosts that are not loopback before the denylist is even read', async () => {
    for (const url of ['http://evil.test/api', 'https://127.0.0.1/', 'http://127.0.0.1.nip.io/', 'http://user@127.0.0.1/'])
      await expect(mockRequest(url), url).rejects.toThrow(/Refusing/);
  });

  it('lets an ordinary draft call through to the socket (it fails only because nothing listens)', async () => {
    await expect(mockRequest(`${BASE}/api/v1/applications`, { method: 'POST', json: { declaration: false } })).rejects.toThrow(/ECONNREFUSED|connect/);
  });
});
