'use server';

/**
 * Server Actions of the apply and fix flows: they change data on a screen and never redirect (DESIGN 1.3).
 * Next.js checks the Origin of every action call. Each action resolves the actor from the session; the
 * service layer then checks that the order belongs to that actor. Answer values are never logged.
 */
import { headers } from 'next/headers';
import type { Answers } from '@evisa/core';
import { attempt, listMyInfoRequests, recordPassportScan, resumeOrder, saveAnswers, saveTripAnswers, updateTrip } from '@evisa/db';
import type { SaveOutcome, ScanOutcome } from '@/components/FormRenderer';
import { db } from '@/lib/data';
import { absoluteUrl } from '@/lib/env';
import { sendEmail } from '@/lib/mail';
import { fixAnswers, requestedFixFields } from '@/lib/fixAnswers';
import { isUuid, loadMyOrder } from '@/lib/order';
import { allowResumeEmail } from '@/lib/ratelimit';
import { sessionFromHeaders } from '@/lib/session';
import { getMessages } from '@/messages/server';
import { POLICY } from '@evisa/core';
import { offeredCountry } from '@/lib/data';


const MAX_KEYS = 80;

function cleanAnswers(input: unknown): Answers | null {
  if (typeof input !== 'object' || input === null) return null;
  const entries = Object.entries(input as Record<string, unknown>);
  if (entries.length === 0 || entries.length > MAX_KEYS) return null;
  const out: Answers = {};
  for (const [key, value] of entries) {
    if (value !== null && typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') return null;
    if (typeof value === 'string' && value.length > 2000) return null;
    out[key] = value;
  }
  return out;
}

/** Saves answers of one traveler (applicationId) or of the trip (applicationId null). */
export async function saveAnswersAction(orderId: string, applicationId: string | null, changes: Answers, expectedVersion: number): Promise<SaveOutcome> {
  const session = await sessionFromHeaders(await headers());
  if (!session) return { ok: false, code: 'signed_out' };
  const answers = cleanAnswers(changes);
  if (!answers || !isUuid(orderId) || (applicationId !== null && !isUuid(applicationId)) || !Number.isInteger(expectedVersion)) return { ok: false, code: 'failed' };
  const result = await attempt(() =>
    applicationId ? saveAnswers(db(), session.actor, { applicationId, answers, expectedVersion }) : saveTripAnswers(db(), session.actor, { orderId, answers, expectedVersion }),
  ).catch(() => null);
  if (!result) return { ok: false, code: 'failed' };
  if (result.ok) return { ok: true, version: result.value.version, issues: result.value.issues, savedAt: Date.now() };
  if (result.code === 'version_conflict') return { ok: false, code: 'version_conflict', currentVersion: Number(result.details.currentVersion ?? 0) };
  if (result.code === 'not_found') return { ok: false, code: 'not_found' };
  if (result.code === 'not_editable' || result.code === 'order_paid' || result.code === 'order_purged' || result.code === 'special_category_consent_missing') return { ok: false, code: 'not_editable' };
  return { ok: false, code: 'failed' };
}

/**
 * Records the two MRZ lines the browser read from this traveler's passport photo (the photo itself never leaves the
 * device). The server checks the lines again (format and every check digit) and keeps them with the answers, where
 * the checks compare them with the typed fields. The form fills its fields from the same lines.
 */
export async function scanPassportAction(orderId: string, applicationId: string, lines: string[], expectedVersion: number): Promise<ScanOutcome> {
  const session = await sessionFromHeaders(await headers());
  if (!session) return { ok: false, code: 'signed_out' };
  if (!isUuid(orderId) || !isUuid(applicationId) || !Number.isInteger(expectedVersion)) return { ok: false, code: 'failed' };
  if (!Array.isArray(lines) || lines.length !== 2 || !lines.every((l) => typeof l === 'string' && /^[A-Z0-9<]{44}$/.test(l))) return { ok: false, code: 'unreadable' };
  const result = await attempt(() => recordPassportScan(db(), session.actor, { applicationId, mrz: lines, expectedVersion })).catch(() => null);
  if (!result) return { ok: false, code: 'failed' };
  if (result.ok) return result.value.outcome === 'read' ? { ok: true, version: result.value.version } : { ok: false, code: 'unreadable' };
  if (result.code === 'version_conflict') return { ok: false, code: 'version_conflict' };
  if (result.code === 'not_editable' || result.code === 'order_purged') return { ok: false, code: 'not_editable' };
  return { ok: false, code: 'failed' };
}

/** The server's current answers and version, for conflict handling (DESIGN 4.7). */
export async function loadAnswersAction(orderId: string, applicationId: string | null): Promise<{ answers: Answers; version: number } | null> {
  const session = await sessionFromHeaders(await headers());
  if (!session || !isUuid(orderId)) return null;
  const result = await attempt(() => resumeOrder(db(), session.actor, { orderId }));
  if (!result.ok) return null;
  if (applicationId === null) return { answers: result.value.tripAnswers, version: result.value.tripAnswersVersion };
  const app = result.value.applications.find((a) => a.applicationId === applicationId);
  return app ? { answers: app.answers, version: app.answersVersion } : null;
}

export async function updateProductAction(orderId: string, productCode: string): Promise<boolean> {
  const session = await sessionFromHeaders(await headers());
  if (!session || !isUuid(orderId) || !/^[a-z0-9-]{1,60}$/.test(productCode)) return false;
  const result = await attempt(() => updateTrip(db(), session.actor, { orderId, productCode }));
  return result.ok;
}

/** "Email me a link to continue": a sign-in link that comes back to this order. The link does not authenticate. */
export async function sendResumeLinkAction(orderId: string): Promise<'sent' | 'tooSoon' | 'failed'> {
  const session = await sessionFromHeaders(await headers());
  if (!session || !isUuid(orderId)) return 'failed';
  const result = await attempt(() => resumeOrder(db(), session.actor, { orderId }));
  if (!result.ok) return 'failed';
  if (!allowResumeEmail(orderId)) return 'tooSoon';
  try {
    const { loc, locale } = await getMessages();
    const destinationName = loc(offeredCountry(result.value.countryCode)?.content.name);
    await sendEmail(
      locale,
      'resume_link',
      { resumeUrl: absoluteUrl(`/sign-in?next=${encodeURIComponent(`/apply/${orderId}/trip`)}`), destinationName, expiresInHours: Math.min(POLICY.retention.unpaidDraftDays * 24, 720) },
      result.value.email,
    );
    return 'sent';
  } catch (error) {
    console.error('resume link not sent', error instanceof Error ? error.name : 'error');
    return 'failed';
  }
}

/**
 * The fix page's conflict reload (review S3): like loadAnswersAction, but only the answers that page may hold
 * (lib/fixAnswers.ts), recomputed on the server from the info request, never from the caller's arguments.
 */
export async function loadFixAnswersAction(orderNo: string, requestId: string): Promise<{ answers: Answers; version: number } | null> {
  const session = await sessionFromHeaders(await headers());
  if (!session || !isUuid(requestId) || typeof orderNo !== 'string' || !/^DV-\d{5,}$/.test(orderNo)) return null;
  const loaded = await loadMyOrder(session.actor, { publicNo: orderNo });
  if (!loaded) return null;
  const requests = await attempt(() => listMyInfoRequests(db(), session.actor, { orderId: loaded.order.orderId }));
  const request = requests.ok ? requests.value.find((r) => r.infoRequestId === requestId) : undefined;
  const app = request ? loaded.order.applications.find((a) => a.applicationId === request.applicationId) : undefined;
  if (!request || !app) return null;
  return { answers: fixAnswers(app.answers, requestedFixFields(loaded.config, request.items)), version: app.answersVersion };
}
