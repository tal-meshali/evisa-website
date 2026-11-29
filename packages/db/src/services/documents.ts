/**
 * Documents: register, list, signed links, traveler download of the decision file.
 */
import { randomUUID } from 'node:crypto';
import { and, eq, isNull } from 'drizzle-orm';
import { FileNotFoundError, POLICY, TRAVELER_EDITABLE, type Actor } from '@evisa/core';
import { sha256Hex } from '@evisa/core/server';
import type { Db } from '../client';
import { refuse } from '../errors';
import { applications, decisions, documents, type AccessPurpose } from '../schema';
import { runChecksIn } from './checks';
import { configFor, inTx, loadApplication, loadOrder, logAccess, logActivity, needUuid, requireOwner, requireStaff, type Ctx, type OrderRow } from './internal';
import { markInfoItems } from './orders';

export type DocumentSource = 'traveler' | 'derived' | 'government';
export interface RegisterDocumentInput {
  orderId?: string;
  /** The traveler the document belongs to. Required for traveler uploads. */
  applicationId?: string;
  filingId?: string;
  /** A config document kind (`photo`, `passportPage`, `supportingPdf`) for traveler uploads; free for staff (`decision`, `govFeeReceipt`, ...). */
  kind: string;
  /** Defaults to `traveler` for a traveler actor and `government` for staff. */
  source?: DocumentSource;
  mime: string;
  /** The file itself; stored unchanged. */
  content: Uint8Array;
  derivedFrom?: string;
}

export const storageKeyFor = (orderId: string, documentId: string): string => `orders/${orderId}/${documentId}`;

/** Store bytes and insert the documents row inside the caller's transaction. */
export async function storeDocument(ctx: Ctx, actor: Actor, order: OrderRow, input: Omit<RegisterDocumentInput, 'orderId'> & { source: DocumentSource }): Promise<{ documentId: string; sha256: string; bytes: number; storageKey: string }> {
  const documentId = randomUUID();
  const storageKey = storageKeyFor(order.id, documentId);
  const bytes = Buffer.from(input.content);
  const sha256 = sha256Hex(bytes);
  await ctx.deps.fileStore.put(storageKey, bytes, { contentType: input.mime });
  try {
    await ctx.tx.insert(documents).values({
      id: documentId, orderId: order.id, applicationId: input.applicationId ?? null, filingId: input.filingId ?? null, kind: input.kind, source: input.source,
      storageKey, sha256, mime: input.mime, bytes: bytes.length, derivedFrom: input.derivedFrom ?? null, uploadedByKind: actor.kind, uploadedById: actor.id, createdAt: ctx.now,
    });
  } catch (e) {
    await ctx.deps.fileStore.delete(storageKey).catch(() => undefined);
    throw e;
  }
  return { documentId, sha256, bytes: bytes.length, storageKey };
}

/**
 * Store a file exactly as given and register it, returning its id and SHA-256.
 *  - Traveler (owner): `source: 'traveler'`, a kind from the country config, checked against the config's
 *    accepted types and size; only while the application is draft or needs_info. Replaces (supersedes) the
 *    earlier upload of the same kind, marks a matching info-request item as replaced, and re-runs the checks
 *    when the order is paid.
 *  - Staff: `government` or `derived` documents (decision file, fee receipt, a converted photo).
 *  - System: `derived` documents.
 * `state` is always `accepted` in release 1: type and size are checked here, the content (photo quality,
 * legibility) is reviewed by the agent, so there is no `processing` or `rejected` state yet.
 * Refusals: not_found, forbidden, not_editable, order_purged, unknown_document_kind,
 * document_type_not_accepted, document_too_large, invalid_input.
 */
export function registerDocument(db: Db, actor: Actor, input: RegisterDocumentInput): Promise<{ documentId: string; sha256: string; bytes: number; state: 'accepted' }> {
  let storedKey: string | null = null;
  return inTx(db, async (ctx) => {
    if (!(input.content instanceof Uint8Array) || input.content.length === 0 || !input.mime || !input.kind) refuse('invalid_input', { field: 'content' });
    const loaded = input.applicationId ? await loadApplication(ctx, input.applicationId) : null;
    const order = loaded?.order ?? (await loadOrder(ctx, { orderId: input.orderId }));
    if (input.orderId && input.orderId !== order.id) refuse('invalid_input', { field: 'orderId' });
    if (order.purgedAt) refuse('order_purged');
    const source: DocumentSource = input.source ?? (actor.kind === 'traveler' ? 'traveler' : actor.kind === 'staff' ? 'government' : 'derived');

    if (actor.kind === 'traveler') {
      requireOwner(actor, order);
      if (source !== 'traveler' || !loaded) refuse('forbidden');
      if (!TRAVELER_EDITABLE.includes(loaded!.app.status)) refuse('not_editable', { status: loaded!.app.status });
      const spec = configFor(ctx, order.countryCode).documents.find((d) => d.kind === input.kind) ?? refuse('unknown_document_kind', { kind: input.kind });
      if (!spec.accept.includes(input.mime)) refuse('document_type_not_accepted', { accept: spec.accept });
      if (input.content.length > spec.maxBytes) refuse('document_too_large', { maxBytes: spec.maxBytes });
    } else if (actor.kind === 'staff') {
      await requireStaff(ctx, actor);
      if (source === 'traveler') refuse('forbidden');
    } else if (source !== 'derived') refuse('forbidden');

    if (source === 'traveler') {
      await ctx.tx.update(documents).set({ supersededAt: ctx.now })
        .where(and(eq(documents.applicationId, loaded!.app.id), eq(documents.kind, input.kind), eq(documents.source, 'traveler'), isNull(documents.supersededAt)));
    }
    const stored = await storeDocument(ctx, actor, order, { ...input, source });
    storedKey = stored.storageKey;
    await logActivity(ctx, actor, { action: 'document.registered', orderId: order.id, applicationId: input.applicationId, filingId: input.filingId, fields: [`document.${input.kind}`], meta: { documentId: stored.documentId, source, bytes: stored.bytes } });
    if (source === 'traveler' && loaded) {
      await markInfoItems(ctx, loaded.app.id, 'document', [input.kind]);
      if (order.paidAt) await runChecksIn(ctx, actor, order, loaded.app, 'traveler_edit');
    }
    return { documentId: stored.documentId, sha256: stored.sha256, bytes: stored.bytes, state: 'accepted' as const };
  }).catch(async (e) => {
    if (storedKey) await db.deps.fileStore.delete(storedKey).catch(() => undefined);
    throw e;
  });
}

export interface DocumentView {
  documentId: string; applicationId: string | null; filingId: string | null; kind: string; source: DocumentSource; mime: string; bytes: number;
  sha256: string; uploadedAt: Date; uploadedByKind: string; superseded: boolean; deleted: boolean; derivedFrom: string | null;
}
export const toDocumentView = (d: typeof documents.$inferSelect): DocumentView => ({
  documentId: d.id, applicationId: d.applicationId, filingId: d.filingId, kind: d.kind, source: d.source, mime: d.mime, bytes: d.bytes, sha256: d.sha256,
  uploadedAt: d.createdAt, uploadedByKind: d.uploadedByKind, superseded: d.supersededAt !== null, deleted: d.deletedAt !== null, derivedFrom: d.derivedFrom,
});

/**
 * Documents of one application (metadata only; open one with `issueDocumentLink`). Staff, or the owner.
 * Refusals: not_found, staff_required, mfa_required.
 */
export function listDocuments(db: Db, actor: Actor, input: { applicationId: string; includeSuperseded?: boolean }): Promise<DocumentView[]> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else await requireStaff(ctx, actor);
    const rows = await ctx.tx.select().from(documents).where(eq(documents.applicationId, app.id)).orderBy(documents.createdAt);
    return rows.filter((d) => input.includeSuperseded || !d.supersededAt).map(toDocumentView);
  });
}

/**
 * Issue a link to one document, valid for POLICY.fileLinkSeconds (60 s).
 * Staff: every issue is written to `access_log` with the given `purpose` (default `document_open`).
 * Traveler: own order only; also logged.
 * Refusals: not_found, staff_required, mfa_required, file_deleted.
 */
export function issueDocumentLink(db: Db, actor: Actor, input: { documentId: string; purpose?: Extract<AccessPurpose, 'document_open' | 'portal_upload' | 'assist_view'> }): Promise<{ url: string; expiresAt: Date; mime: string; sha256: string }> {
  return inTx(db, async (ctx) => {
    const [doc] = await ctx.tx.select().from(documents).where(eq(documents.id, input.documentId));
    if (!doc) return refuse('not_found', { what: 'document' });
    const order = await loadOrder(ctx, { orderId: doc.orderId }, false);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else await requireStaff(ctx, actor);
    if (!doc.storageKey || doc.deletedAt) return refuse('file_deleted');
    const url = await ctx.deps.fileStore.signedUrl(doc.storageKey, { expiresInSeconds: POLICY.fileLinkSeconds, contentType: doc.mime });
    await logAccess(ctx, actor, actor.kind === 'traveler' ? 'document_open' : (input.purpose ?? 'document_open'), { orderId: order.id, applicationId: doc.applicationId, documentId: doc.id });
    return { url, expiresAt: new Date(ctx.now.getTime() + POLICY.fileLinkSeconds * 1000), mime: doc.mime, sha256: doc.sha256 };
  });
}

/**
 * The government's decision file for the traveler who owns the order, byte for byte as the agent uploaded it.
 * The stored SHA-256 is re-checked on every download; a mismatch is refused, never served.
 * Each download is logged (access_log `decision_download` and the activity log).
 * Give the application id or the decision id.
 * Refusals: traveler_required, not_found (no decision yet, or not the owner), file_deleted, file_integrity_failed.
 */
export function getDecisionFileForTraveler(db: Db, actor: Actor, input: { applicationId: string } | { decisionId: string }): Promise<{ bytes: Uint8Array; mime: string; sha256: string; outcome: 'approved' | 'rejected'; decisionDate: string }> {
  return inTx(db, async (ctx) => {
    const v = await verifiedDecisionFile(ctx, actor, input);
    return { bytes: v.bytes, mime: v.doc.mime, sha256: v.doc.sha256, outcome: v.d.outcome, decisionDate: v.d.decisionDate };
  });
}

async function verifiedDecisionFile(ctx: Ctx, actor: Actor, input: { applicationId: string } | { decisionId: string }) {
  if (actor.kind !== 'traveler') refuse('traveler_required');
  const [row] = await ctx.tx.select({ app: applications, d: decisions, doc: documents }).from(applications)
    .innerJoin(decisions, eq(decisions.id, applications.decisionId)).innerJoin(documents, eq(documents.id, decisions.documentId))
    .where('decisionId' in input ? eq(decisions.id, needUuid(input.decisionId, 'decisionId')) : eq(applications.id, needUuid(input.applicationId, 'applicationId')));
  if (!row) return refuse('not_found', { what: 'decision' });
  const order = await loadOrder(ctx, { orderId: row.app.orderId }, false);
  requireOwner(actor, order);
  if (!row.doc.storageKey || row.doc.deletedAt) return refuse('file_deleted');
  let bytes: Uint8Array;
  try {
    bytes = await ctx.deps.fileStore.get(row.doc.storageKey);
  } catch (e) {
    if (e instanceof FileNotFoundError) return refuse('file_deleted');
    throw e;
  }
  if (sha256Hex(bytes) !== row.doc.sha256 || bytes.length !== row.doc.bytes) return refuse('file_integrity_failed', { documentId: row.doc.id });
  await logAccess(ctx, actor, 'decision_download', { orderId: order.id, applicationId: row.app.id, documentId: row.doc.id });
  await logActivity(ctx, actor, { action: 'decision.downloaded', orderId: order.id, applicationId: row.app.id, meta: { documentId: row.doc.id } });
  return { ...row, bytes, storageKey: row.doc.storageKey };
}

/**
 * A 60-second link to the decision file for the traveler who owns the order. The stored file is read and its
 * SHA-256 re-checked before the link is issued; each issue is logged like a download.
 * Refusals: as `getDecisionFileForTraveler`.
 */
export function issueDecisionLink(db: Db, actor: Actor, input: { decisionId: string } | { applicationId: string }): Promise<{ url: string; expiresAt: Date; mime: string; sha256: string; outcome: 'approved' | 'rejected' }> {
  return inTx(db, async (ctx) => {
    const v = await verifiedDecisionFile(ctx, actor, input);
    const url = await ctx.deps.fileStore.signedUrl(v.storageKey, { expiresInSeconds: POLICY.fileLinkSeconds, contentType: v.doc.mime });
    return { url, expiresAt: new Date(ctx.now.getTime() + POLICY.fileLinkSeconds * 1000), mime: v.doc.mime, sha256: v.doc.sha256, outcome: v.d.outcome };
  });
}

/**
 * Current documents of every traveler in an order (metadata only). The owner, or staff.
 * Refusals: not_found, staff_required, mfa_required.
 */
export function listOrderDocuments(db: Db, actor: Actor, input: { orderId: string }): Promise<DocumentView[]> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else await requireStaff(ctx, actor);
    const rows = await ctx.tx.select().from(documents).where(and(eq(documents.orderId, order.id), isNull(documents.supersededAt))).orderBy(documents.createdAt);
    return rows.filter((d) => actor.kind !== 'traveler' || d.source !== 'derived').map(toDocumentView);
  });
}
