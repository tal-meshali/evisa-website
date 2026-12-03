import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allowCodeEmail, allowResumeEmail, clientIp, codeFailuresExceeded, limiterSize, recordCodeFailure, resetLimiter, trustedProxyHops } from './ratelimit';

const HOUR = 60 * 60 * 1000;
const xff = (value: string) => new Headers({ 'x-forwarded-for': value });

beforeEach(() => {
  resetLimiter();
  vi.stubEnv('NODE_ENV', 'test');
  for (const name of ['RATE_LIMIT_EMAIL', 'RATE_LIMIT_IP', 'RATE_LIMIT_GLOBAL', 'RATE_LIMIT_CODE_FAILURES']) vi.stubEnv(name, '');
});
afterEach(() => vi.unstubAllEnvs());

describe('clientIp (review S1)', () => {
  it('believes nothing a client sends when no proxy is trusted (default)', () => {
    vi.stubEnv('TRUSTED_PROXY_HOPS', '');
    expect(trustedProxyHops()).toBe(0);
    expect(clientIp(xff('203.0.113.9'))).toBeNull();
    expect(clientIp(new Headers({ 'x-real-ip': '203.0.113.9' }))).toBeNull();
  });
  it('takes the address the outermost trusted proxy appended', () => {
    expect(clientIp(xff('6.6.6.6, 203.0.113.9'), 1)).toBe('203.0.113.9');
    expect(clientIp(xff('6.6.6.6, 203.0.113.9, 10.0.0.2'), 2)).toBe('203.0.113.9');
  });
  it('knows no address when the header is shorter than the proxy chain', () => {
    expect(clientIp(xff('203.0.113.9'), 2)).toBeNull();
    expect(clientIp(new Headers(), 1)).toBeNull();
  });
  it('reads the hop count from TRUSTED_PROXY_HOPS and ignores nonsense', () => {
    expect(trustedProxyHops({ TRUSTED_PROXY_HOPS: '2' } as unknown as NodeJS.ProcessEnv)).toBe(2);
    expect(trustedProxyHops({ TRUSTED_PROXY_HOPS: 'x' } as unknown as NodeJS.ProcessEnv)).toBe(0);
    expect(trustedProxyHops({ TRUSTED_PROXY_HOPS: '-1' } as unknown as NodeJS.ProcessEnv)).toBe(0);
  });
});

describe('code email limits', () => {
  it('allows 5 per address per hour, then again after the window', () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) expect(allowCodeEmail('A@example.test', `10.0.0.${i}`, now + i)).toBe(true);
    expect(allowCodeEmail('a@example.test', '10.0.1.1', now + 10)).toBe(false);
    expect(allowCodeEmail('a@example.test', '10.0.1.1', now + HOUR + 10)).toBe(true);
  });
  it('allows 10 per client IP per hour; a spoofed first entry does not open a new bucket behind one proxy', () => {
    const now = 2_000_000;
    let sent = 0;
    for (let i = 0; i < 12; i++) if (allowCodeEmail(`u${i}@example.test`, clientIp(xff(`spoof-${i}, 198.51.100.7`), 1), now + i)) sent++;
    expect(sent).toBe(10);
  });
  it('without a known IP, the per-process ceiling bounds a spray over many addresses', () => {
    vi.stubEnv('RATE_LIMIT_GLOBAL', '20');
    const now = 3_000_000;
    let sent = 0;
    for (let i = 0; i < 30; i++) if (allowCodeEmail(`spray${i}@example.test`, null, now + i)) sent++;
    expect(sent).toBe(20);
  });
  it('a refused request takes no slot from the other rules', () => {
    const now = 4_000_000;
    for (let i = 0; i < 5; i++) allowCodeEmail('full@example.test', '192.0.2.1', now);
    for (let i = 0; i < 10; i++) expect(allowCodeEmail('full@example.test', '192.0.2.1', now)).toBe(false);
    // The IP used 5 of its 10 slots; the refusals above took none.
    for (let i = 0; i < 5; i++) expect(allowCodeEmail(`other${i}@example.test`, '192.0.2.1', now)).toBe(true);
  });
  it('one resume link per order per minute', () => {
    expect(allowResumeEmail('o1', 0)).toBe(true);
    expect(allowResumeEmail('o1', 30_000)).toBe(false);
    expect(allowResumeEmail('o1', 61_000)).toBe(true);
  });
});

describe('failed codes per address (review S2)', () => {
  it('stops after 10 failures in 24 hours and stops sending codes too', () => {
    const now = 5_000_000;
    for (let i = 0; i < 9; i++) recordCodeFailure('Victim@example.test', now + i);
    expect(codeFailuresExceeded('victim@example.test', now + 10)).toBe(false);
    recordCodeFailure('victim@example.test', now + 11);
    expect(codeFailuresExceeded('victim@example.test', now + 12)).toBe(true);
    expect(allowCodeEmail('victim@example.test', '192.0.2.50', now + 13)).toBe(false);
    expect(codeFailuresExceeded('victim@example.test', now + 24 * HOUR + 20)).toBe(false);
  });
});

describe('store bound (review S1)', () => {
  it('drops expired keys instead of keeping one entry per key forever', () => {
    vi.stubEnv('RATE_LIMIT_GLOBAL', '1000000');
    const now = 6_000_000;
    for (let i = 0; i < 1000; i++) allowCodeEmail(`k${i}@example.test`, `10.1.${i >> 8}.${i & 255}`, now);
    const before = limiterSize();
    expect(before).toBeGreaterThan(1000);
    // The next write after the windows have passed sweeps every expired key.
    allowCodeEmail('later@example.test', null, now + 2 * HOUR);
    expect(limiterSize()).toBe(2);
  });
  it('stays under its key ceiling during a spray inside one window', () => {
    vi.stubEnv('RATE_LIMIT_GLOBAL', '1000000');
    const now = 7_000_000;
    for (let i = 0; i < 30_000; i++) allowCodeEmail(`s${i}@example.test`, null, now);
    expect(limiterSize()).toBeLessThanOrEqual(20_001);
  });
});
