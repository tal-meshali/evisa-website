/**
 * Documents: register, list, signed links, traveler download of the decision file.
 */
import { randomUUID } from 'node:crypto';
import { and, eq, isNull } from 'drizzle-orm';
import { FileNotFoundError, POLICY, TRAVELER_EDITABLE, type Actor } from '@evisa/core';
import { sha256Hex } from '@evisa/core/server';
import type { Db } from '../client';
import { refuse } from '../errors';
import { FileIntegrityError } from '../localFileStore';
import { applications, decisions, documents, filings, govFeePayments, type AccessPurpose } from '../schema';
import { runChecksIn } from './checks';
import { configFor, inTx, loadApplication, loadOrder, logAccess, logActivity, needUuid, isFiler, requireOwner, requireStaff, staffPaidGate, type Ctx, type OrderRow, type PaidOnlyOption } from './internal';
import { markInfoItems, requireRequested } from './orders';

export type DocumentSource = 'traveler' | 'derived' | 'government';
export interface RegisterDocumentInput {
  orderId?: string;
  /** The traveler the document belongs to. Required for traveler uploads. */
  applicationId?: string;
  filingId?: string;
  /** A config document kind (`photo`, `passportPage`, `supportingPdf`) for traveler uploads; one of `STAFF_DOCUMENT_KINDS` for staff. */
  kind: string;
  /** Defaults to `traveler` for a traveler actor and `government` for staff. */
  source?: DocumentSource;
  mime: string;
  /** The file itself; stored unchanged. */
  content: Uint8Array;
  derivedFrom?: string;
  /** Staff only: `true` refuses an unpaid order with `not_found` (default: the Db's `staffReadsPaidOnly`). */
  paidOnly?: boolean;
}

/** Kinds a staff member can store. (Traveler kinds come from the country config.) */
export const STAFF_DOCUMENT_KINDS = ['decision', 'govFeeReceipt', 'portalConfirmation', 'other'] as const;
export type StaffDocumentKind = (typeof STAFF_DOCUMENT_KINDS)[number];
const STAFF_MAX_BYTES = 20 * 1024 * 1024;

/** The file type its first bytes say it is (PDF, JPEG, PNG, HEIC, WebP), or null. The caller's `mime` is only a claim. */
export function sniffMime(bytes: Uint8Array): 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/heic' | 'image/webp' | null {
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, Math.min(bytes.length, 16));
  const ascii = b.toString('latin1');
  if (ascii.startsWith('%PDF-')) return 'application/pdf';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (ascii.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png';
  if (ascii.slice(4, 8) === 'ftyp' && /^(heic|heix|hevc|heim|heis|mif1|msf1|heif)$/.test(ascii.slice(8, 12))) return 'image/heic';
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return 'image/webp';
  return null;
}
/** The decision file and other staff files: a PDF or an image, by content. */
const STAFF_TYPES: ReadonlyArray<string | null> = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic', 'image/webp'];
export const isPdfOrImage = (bytes: Uint8Array): boolean => STAFF_TYPES.includes(sniffMime(bytes));

/** Re-hash the stored bytes and refuse when they are not what was uploaded. */
export async function verifiedBytes(ctx: Ctx, doc: { id: string; storageKey: string | null; deletedAt: Date | null; sha256: string }): Promise<Uint8Array> {
  if (!doc.storageKey || doc.deletedAt) return refuse('file_deleted');
  let bytes: Uint8Array;
  try {
    bytes = await ctx.deps.fileStore.get(doc.storageKey);
  } catch (e) {
    if (e instanceof FileNotFoundError) return refuse('file_deleted');
    if (e instanceof FileIntegrityError) return refuse('file_integrity_failed', { documentId: doc.id });
    throw e;
  }
  if (sha256Hex(bytes) !== doc.sha256) return refuse('file_integrity_failed', { documentId: doc.id });
  return bytes;
}

/** File extension for a stored type (site review N11): pdf, jpg, png, heic (also for image/heif), webp; anything else `bin`. */
export function fileExtensionFor(mime: string | null | undefined): 'pdf' | 'jpg' | 'png' | 'heic' | 'webp' | 'bin' {
  switch ((mime ?? '').toLowerCase()) {
    case 'application/pdf': return 'pdf';
    case 'image/jpeg': return 'jpg';
    case 'image/png': return 'png';
    case 'image/heic': case 'image/heif': return 'heic';
    case 'image/webp': return 'webp';
    default: return 'bin';
  }
}

/**
 * `orders/<orderId>/<documentId>.<ext>`, the extension from the stored type. Files stored before this change
 * have no extension; their key is kept in `documents.storage_key`, so they are still found.
 */
export const storageKeyFor = (orderId: string, documentId: string, mime?: string): string =>
  mime ? `orders/${orderId}/${documentId}.${fileExtensionFor(mime)}` : `orders/${orderId}/${documentId}`;

/**
 * Id of the key the store seals new files with (`documents.enc_key_id`), when the store encrypts itself.
 * Null for a store that does not (a bucket with storage-side encryption only).
 */
const storeKeyId = (store: unknown): string | null => {
  const id = (store as { currentKeyId?: unknown } | null)?.currentKeyId;
  return typeof id === 'string' ? id : null;
};

/** Store bytes and insert the documents row inside the caller's transaction. */
export async function storeDocument(ctx: Ctx, actor: Actor, order: OrderRow, input: Omit<RegisterDocumentInput, 'orderId'> & { source: DocumentSource }): Promise<{ documentId: string; sha256: string; bytes: number; storageKey: string }> {
  const documentId = randomUUID();
  const storageKey = storageKeyFor(order.id, documentId, input.mime);
  const bytes = Buffer.from(input.content);
  const sha256 = sha256Hex(bytes);
  await ctx.deps.fileStore.put(storageKey, bytes, { contentType: input.mime });
  try {
    await ctx.tx.insert(documents).values({
      id: documentId, orderId: order.id, applicationId: input.applicationId ?? null, filingId: input.filingId ?? null, kind: input.kind, source: input.source,
      storageKey, sha256, mime: input.mime, bytes: bytes.length, derivedFrom: input.derivedFrom ?? null, uploadedByKind: actor.kind, uploadedById: actor.id, createdAt: ctx.now,
      encKeyId: storeKeyId(ctx.deps.fileStore),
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
 *    accepted types and size; only while the application is draft or needs_fixes. Replaces (supersedes) the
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
    if (typeof input.mime !== 'string' || !/^[a-z]+\/[a-z0-9.+-]{1,60}$/.test(input.mime) || typeof input.kind !== 'string') refuse('invalid_input', { field: 'mime' });
    let mime = input.mime;
    const source: DocumentSource = input.source ?? (actor.kind === 'traveler' ? 'traveler' : actor.kind === 'staff' ? 'government' : 'derived');

    if (actor.kind === 'traveler') {
      requireOwner(actor, order);
      if (source !== 'traveler' || !loaded) refuse('forbidden');
      if (!TRAVELER_EDITABLE.includes(loaded!.app.status)) refuse('not_editable', { status: loaded!.app.status });
      const spec = configFor(ctx, order).documents.find((d) => d.kind === input.kind) ?? refuse('unknown_document_kind', { kind: input.kind });
      // After payment only the info-request path is open: needs_fixes, and only a document that was asked for.
      if (order.paidAt) {
        if (loaded!.app.status !== 'needs_fixes') refuse('not_editable', { status: loaded!.app.status, reason: 'paid' });
        await requireRequested(ctx, order.id, loaded!.app.id, [input.kind], 'document');
      }
      // The type is what the bytes say, and it must be both what the caller claimed and what the country accepts.
      const actual = sniffMime(input.content);
      if (!spec.accept.includes(input.mime) || actual === null || actual !== (input.mime === 'image/heif' ? 'image/heic' : input.mime)) refuse('document_type_not_accepted', { accept: spec.accept });
      if (input.content.length > spec.maxBytes) refuse('document_too_large', { maxBytes: spec.maxBytes });
      if (input.derivedFrom || input.filingId) refuse('forbidden');
    } else if (actor.kind === 'staff') {
      await requireStaff(ctx, actor);
      staffPaidGate(ctx, actor, order, input.paidOnly);
      if (source === 'traveler') refuse('forbidden');
      if (!(STAFF_DOCUMENT_KINDS as readonly string[]).includes(input.kind)) refuse('unknown_document_kind', { kinds: STAFF_DOCUMENT_KINDS });
      const actual = sniffMime(input.content);
      if (!STAFF_TYPES.includes(actual)) refuse('document_type_not_accepted', { accept: STAFF_TYPES });
      if (input.content.length > STAFF_MAX_BYTES) refuse('document_too_large', { maxBytes: STAFF_MAX_BYTES });
      mime = actual!;
    } else {
      if (source !== 'derived') refuse('forbidden');
      if (!/^[A-Za-z][A-Za-z0-9]{0,39}$/.test(input.kind)) refuse('unknown_document_kind');
    }
    // A document can only point at a filing or a source document of the same order (review N5).
    if (input.filingId) {
      const [f] = await ctx.tx.select({ id: filings.id }).from(filings).where(and(eq(filings.id, needUuid(input.filingId, 'filingId')), eq(filings.orderId, order.id)));
      if (!f) refuse('not_found', { what: 'filing' });
    }
    if (input.derivedFrom) {
      const [d] = await ctx.tx.select({ id: documents.id }).from(documents).where(and(eq(documents.id, needUuid(input.derivedFrom, 'derivedFrom')), eq(documents.orderId, order.id)));
      if (!d) refuse('not_found', { what: 'document' });
    }

    if (source === 'traveler') {
      await ctx.tx.update(documents).set({ supersededAt: ctx.now })
        .where(and(eq(documents.applicationId, loaded!.app.id), eq(documents.kind, input.kind), eq(documents.source, 'traveler'), isNull(documents.supersededAt)));
    }
    const stored = await storeDocument(ctx, actor, order, { ...input, mime, source });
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
export function listDocuments(db: Db, actor: Actor, input: { applicationId: string; includeSuperseded?: boolean } & PaidOnlyOption): Promise<DocumentView[]> {
  return inTx(db, async (ctx) => {
    const { app, order } = await loadApplication(ctx, input.applicationId);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else await requireStaff(ctx, actor);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    const rows = await ctx.tx.select().from(documents).where(eq(documents.applicationId, app.id)).orderBy(documents.createdAt);
    return rows.filter((d) => (input.includeSuperseded || !d.supersededAt) && (actor.kind !== 'traveler' || d.source === 'traveler')).map(toDocumentView);
  });
}

/**
 * Issue a link to one document, valid for POLICY.fileLinkSeconds (60 s).
 * Staff: every issue is written to `access_log` with the given `purpose` (default `document_open`).
 * Traveler: own uploads of their own order only (anything else is `not_found`); also logged.
 * The stored bytes are re-hashed before every link.
 * Refusals: not_found, staff_required, mfa_required, file_deleted, file_integrity_failed.
 */
export function issueDocumentLink(db: Db, actor: Actor, input: { documentId: string; purpose?: Extract<AccessPurpose, 'document_open' | 'portal_upload' | 'assist_view'> } & PaidOnlyOption): Promise<{ url: string; expiresAt: Date; mime: string; sha256: string }> {
  return inTx(db, async (ctx) => {
    const [doc] = await ctx.tx.select().from(documents).where(eq(documents.id, needUuid(input.documentId, 'documentId')));
    if (!doc) return refuse('not_found', { what: 'document' });
    const order = await loadOrder(ctx, { orderId: doc.orderId }, false);
    if (actor.kind === 'traveler') {
      requireOwner(actor, order);
      // The owner gets links to their own uploads only. Staff-side files (receipts, converted copies) do not
      // exist for them, and the decision file goes through `issueDecisionLink`.
      if (doc.source !== 'traveler') return refuse('not_found', { what: 'document' });
    } else if (isFiler(actor)) {
      // The automatic filer reads a traveler's upload only to put it on the portal, for a paid order.
      if (input.purpose !== 'portal_upload' || doc.source !== 'traveler' || !order.paidAt) return refuse('not_found', { what: 'document' });
    } else await requireStaff(ctx, actor);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    if (!doc.storageKey || doc.deletedAt) return refuse('file_deleted');
    // Never link to bytes that are not the bytes that were uploaded.
    await verifiedBytes(ctx, doc);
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
    if (e instanceof FileIntegrityError) return refuse('file_integrity_failed', { documentId: row.doc.id });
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
export function listOrderDocuments(db: Db, actor: Actor, input: { orderId: string } & PaidOnlyOption): Promise<DocumentView[]> {
  return inTx(db, async (ctx) => {
    const order = await loadOrder(ctx, { orderId: input.orderId }, false);
    if (actor.kind === 'traveler') requireOwner(actor, order);
    else await requireStaff(ctx, actor);
    staffPaidGate(ctx, actor, order, input.paidOnly);
    const rows = await ctx.tx.select().from(documents).where(and(eq(documents.orderId, order.id), isNull(documents.supersededAt))).orderBy(documents.createdAt);
    // The owner sees their own uploads; staff-side files are not listed for them.
    return rows.filter((d) => actor.kind !== 'traveler' || d.source === 'traveler').map(toDocumentView);
  });
}

/**
 * Discard a decision file that was stored but never used (the agent uploaded it, then rejected it in the
 * confirm step). Only a `decision` document from the government that no decision row (or other document)
 * points at. The file is deleted from the store and the row is kept as deleted (`deleted_at`), like the purge.
 * The staff member who uploaded it, or an admin. Logged as `document.discarded`.
 * Refusals: staff_required, mfa_required, not_found (unknown, not a decision file, or an unpaid order),
 * forbidden (someone else's upload, not an admin), document_in_use (a decision was recorded with it), file_deleted.
 */
export function discardDecisionDocument(db: Db, actor: Actor, input: { documentId: string }): Promise<{ documentId: string; discarded: true }> {
  return inTx(db, async (ctx) => {
    const me = await requireStaff(ctx, actor);
    const [peek] = await ctx.tx.select({ orderId: documents.orderId }).from(documents).where(eq(documents.id, needUuid(input.documentId, 'documentId')));
    if (!peek) return refuse('not_found', { what: 'document' });
    const order = await loadOrder(ctx, { orderId: peek.orderId });
    staffPaidGate(ctx, actor, order, true);
    const [doc] = await ctx.tx.select().from(documents).where(eq(documents.id, input.documentId)).for('update');
    if (!doc || doc.kind !== 'decision' || doc.source !== 'government') return refuse('not_found', { what: 'document' });
    if (me.role !== 'admin' && !(doc.uploadedByKind === 'staff' && doc.uploadedById === me.id)) refuse('forbidden');
    const [used] = await ctx.tx.select({ id: decisions.id }).from(decisions).where(eq(decisions.documentId, doc.id)).limit(1);
    if (used) refuse('document_in_use', { decisionId: used.id });
    const [child] = await ctx.tx.select({ id: documents.id }).from(documents).where(eq(documents.derivedFrom, doc.id)).limit(1);
    if (child) refuse('document_in_use', { documentId: child.id });
    const [receipt] = await ctx.tx.select({ id: govFeePayments.id }).from(govFeePayments).where(eq(govFeePayments.receiptDocumentId, doc.id)).limit(1);
    if (receipt) refuse('document_in_use', { govFeePaymentId: receipt.id });
    if (!doc.storageKey || doc.deletedAt) return refuse('file_deleted');
    await ctx.tx.update(documents).set({ storageKey: null, deletedAt: ctx.now }).where(eq(documents.id, doc.id));
    await logActivity(ctx, actor, { action: 'document.discarded', orderId: order.id, applicationId: doc.applicationId, filingId: doc.filingId, fields: [`document.${doc.kind}`], meta: { documentId: doc.id } });
    // Last step inside the transaction: if the commit then fails, the row still says "present" and a second
    // call deletes again (deleting a missing file is not an error).
    await ctx.deps.fileStore.delete(doc.storageKey);
    return { documentId: doc.id, discarded: true as const };
  });
}
