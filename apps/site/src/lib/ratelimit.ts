/**
 * In-process sliding-window limiters (DESIGN 1.4, review S1 and S2):
 *
 * - code emails (sign-in and /apply/start): 5 per address and 10 per client IP per hour, plus a ceiling per
 *   process (300 per hour) that bounds a spray when the client IP cannot be known;
 * - failed codes: 10 per address per 24 hours, after which sending and checking codes for that address stop
 *   until the window passes (a known address can no longer be guessed at 25 codes an hour);
 * - resume-link emails: one per order per minute.
 *
 * The client IP is read from X-Forwarded-For only behind trusted proxies: TRUSTED_PROXY_HOPS (default 0) is
 * the number of proxies in front of the site that append to the header. With 0 nothing a client sends is
 * believed (Next.js keeps a client-supplied header as it is), so the per-IP limit is skipped and the
 * per-address limits and the process ceiling apply.
 *
 * The store is a Map per process, pruned on every write and swept when it grows; it is not shared between
 * instances (ASSUMPTIONS, Q7). Limits can be changed with RATE_LIMIT_* outside production (tests).
 */
import 'server-only';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Above this many keys every expired entry is swept; above it after the sweep the oldest keys go. */
const MAX_KEYS = 20_000;

interface Bucket {
  windowMs: number;
  at: number[];
}
const store = new Map<string, Bucket>();
/** Expired keys are also swept at most every ten minutes, so a quiet process does not keep them. */
const SWEEP_EVERY_MS = 10 * MINUTE;
let lastSweep = 0;

type LimitName = 'RATE_LIMIT_EMAIL' | 'RATE_LIMIT_IP' | 'RATE_LIMIT_GLOBAL' | 'RATE_LIMIT_CODE_FAILURES';

function limitFor(name: LimitName, fallback: number): number {
  const raw = process.env.NODE_ENV === 'production' ? undefined : process.env[name];
  const n = raw ? Number(raw) : NaN;
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function recent(key: string, now: number): number[] {
  const bucket = store.get(key);
  if (!bucket) return [];
  const kept = bucket.at.filter((at) => now - at < bucket.windowMs);
  if (kept.length === 0) store.delete(key);
  else bucket.at = kept;
  return kept;
}

function sweep(now: number): void {
  lastSweep = now;
  for (const key of [...store.keys()]) recent(key, now);
  // Still too many live keys (a spray inside one window): drop the oldest, down to 90% so the next inserts
  // do not sweep again at once. A Map iterates in insertion order.
  for (const key of store.keys()) {
    if (store.size <= MAX_KEYS * 0.9) break;
    store.delete(key);
  }
}

function record(key: string, windowMs: number, now: number): void {
  if (now - lastSweep > SWEEP_EVERY_MS) sweep(now);
  const bucket = store.get(key);
  if (bucket) bucket.at.push(now);
  else {
    store.set(key, { windowMs, at: [now] });
    if (store.size > MAX_KEYS) sweep(now);
  }
}

/** Takes one slot from every rule, or from none when any of them is full. */
function takeAll(rules: { key: string; max: number; windowMs: number }[], now: number): boolean {
  if (rules.some((r) => recent(r.key, now).length >= r.max)) return false;
  for (const r of rules) record(r.key, r.windowMs, now);
  return true;
}

export function trustedProxyHops(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.TRUSTED_PROXY_HOPS ?? '0');
  return Number.isInteger(n) && n > 0 ? Math.min(n, 10) : 0;
}

/**
 * The client address as the outermost trusted proxy saw it, or null when it cannot be known: no trusted proxy
 * (hops 0), or a header shorter than the proxy chain (the request did not come through it).
 */
export function clientIp(headers: Headers, hops = trustedProxyHops()): string | null {
  if (hops <= 0) return null;
  const parts = (headers.get('x-forwarded-for') ?? '').split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length < hops) return null;
  const ip = parts[parts.length - hops]!;
  return ip.length <= 64 ? ip : null;
}

/** True when a code email may be sent to this address from this client now (and counts it). */
export function allowCodeEmail(email: string, ip: string | null, now = Date.now()): boolean {
  const address = email.toLowerCase();
  if (codeFailuresExceeded(address, now)) return false;
  const rules = [
    { key: `email:${address}`, max: limitFor('RATE_LIMIT_EMAIL', 5), windowMs: HOUR },
    { key: 'global:code', max: limitFor('RATE_LIMIT_GLOBAL', 300), windowMs: HOUR },
  ];
  if (ip) rules.push({ key: `ip:${ip}`, max: limitFor('RATE_LIMIT_IP', 10), windowMs: HOUR });
  return takeAll(rules, now);
}

/** Wrong or locked codes for this address in the last 24 hours reached the limit (review S2). */
export function codeFailuresExceeded(email: string, now = Date.now()): boolean {
  return recent(`fail:${email.toLowerCase()}`, now).length >= limitFor('RATE_LIMIT_CODE_FAILURES', 10);
}

export function recordCodeFailure(email: string, now = Date.now()): void {
  record(`fail:${email.toLowerCase()}`, DAY, now);
}

/** One resume-link email per order per minute. */
export function allowResumeEmail(orderId: string, now = Date.now()): boolean {
  return takeAll([{ key: `resume:${orderId}`, max: 1, windowMs: MINUTE }], now);
}

/** For tests: the number of keys held, and a reset. */
export function limiterSize(): number {
  return store.size;
}
export function resetLimiter(): void {
  store.clear();
  lastSweep = 0;
}
