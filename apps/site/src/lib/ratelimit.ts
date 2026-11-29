/**
 * In-process sliding-window limiter for code emails and order starts (DESIGN 1.4): 5 per address per hour
 * and 10 per IP per hour. One process only; a shared store is needed once the site runs on several instances
 * (ASSUMPTIONS). Limits can be raised with RATE_LIMIT_EMAIL / RATE_LIMIT_IP outside production (tests).
 */
import 'server-only';
import { IS_PRODUCTION } from './env';

const HOUR = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function limitFor(name: 'RATE_LIMIT_EMAIL' | 'RATE_LIMIT_IP', fallback: number): number {
  const raw = IS_PRODUCTION ? undefined : process.env[name];
  const n = raw ? Number(raw) : NaN;
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function take(key: string, max: number, windowMs: number, now: number): boolean {
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown';
}

/** True when a code email may be sent to this address from this connection now. */
export function allowCodeEmail(email: string, ip: string, now = Date.now()): boolean {
  const byIp = take(`ip:${ip}`, limitFor('RATE_LIMIT_IP', 10), HOUR, now);
  const byEmail = take(`email:${email.toLowerCase()}`, limitFor('RATE_LIMIT_EMAIL', 5), HOUR, now);
  return byIp && byEmail;
}

/** One resume-link email per order per minute. */
export function allowResumeEmail(orderId: string, now = Date.now()): boolean {
  return take(`resume:${orderId}`, 1, 60 * 1000, now);
}
