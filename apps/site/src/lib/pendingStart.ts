/**
 * The Trip step's answers between "Continue" and a verified code (review B1, DESIGN 2.6 as changed).
 *
 * Nothing is written to the database for an address that has not proved it can read its mail: no users row,
 * no order. The answers wait in a sealed cookie (AES-256-GCM, key derived from the auth secret), HttpOnly,
 * scoped to /sign-in, 15 minutes. The browser cannot read or change it; a tampered or expired cookie is
 * ignored. The Trip step holds trip-level answers only (dates, purpose, the address in the destination):
 * passport-grade values are traveler-level and are never in it (`tripOnly` drops anything else).
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import type { Answers } from '@evisa/core';

export const PENDING_START_COOKIE = 'dv_site_pending_start';
export const PENDING_START_PATH = '/sign-in';
export const PENDING_START_SECONDS = 15 * 60;
/** Browsers keep cookies up to about 4 KB; a sealed start larger than this is refused instead of truncated. */
export const PENDING_START_MAX_CHARS = 3500;

export interface PendingStart {
  email: string;
  country: string;
  product: string;
  travelers: number;
  answers: Answers;
  /** Expiry, epoch milliseconds. */
  exp: number;
}

function keyFrom(secret: string): Buffer {
  return createHash('sha256').update(`dv-site-pending-start\u0000${secret}`).digest();
}

export function sealPendingStart(start: PendingStart, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFrom(secret), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(start), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
}

export function openPendingStart(value: string | null | undefined, secret: string, now = Date.now()): PendingStart | null {
  if (!value || value.length > PENDING_START_MAX_CHARS * 2) return null;
  try {
    const raw = Buffer.from(value, 'base64url');
    if (raw.length < 29) return null;
    const decipher = createDecipheriv('aes-256-gcm', keyFrom(secret), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    const json = Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
    const start = JSON.parse(json) as PendingStart;
    if (typeof start.exp !== 'number' || start.exp <= now) return null;
    if (typeof start.email !== 'string' || typeof start.country !== 'string' || typeof start.product !== 'string') return null;
    if (!Number.isInteger(start.travelers) || typeof start.answers !== 'object' || start.answers === null) return null;
    return start;
  } catch {
    return null;
  }
}

/** Keeps only the given trip-level keys. */
export function tripOnly(answers: Answers, tripKeys: Iterable<string>): Answers {
  const allowed = new Set(tripKeys);
  return Object.fromEntries(Object.entries(answers).filter(([key]) => allowed.has(key)));
}

export function pendingStartCookie(sealed: string, secure: boolean): string {
  return `${PENDING_START_COOKIE}=${sealed}; Path=${PENDING_START_PATH}; HttpOnly; SameSite=Lax; Max-Age=${PENDING_START_SECONDS}${secure ? '; Secure' : ''}`;
}
export function clearPendingStartCookie(): string {
  return `${PENDING_START_COOKIE}=; Path=${PENDING_START_PATH}; HttpOnly; SameSite=Lax; Max-Age=0`;
}
export function pendingStartFrom(request: Request): string | null {
  const m = /(?:^|;\s*)dv_site_pending_start=([^;]+)/.exec(request.headers.get('cookie') ?? '');
  return m ? m[1]! : null;
}
