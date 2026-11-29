/** The upload handler shared by the Documents step and the fix flow. */
import 'server-only';
import type { Actor } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { attempt, registerDocument, type OrderView } from '@evisa/db';
import { db } from './data';

export type UploadResult = { ok: true } | { ok: false; error: 'type' | 'size' | 'refused' | 'failed' };

const EXTENSION_MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', pdf: 'application/pdf' };

/** Multipart overhead allowed on top of the largest document the country accepts. */
const FORM_OVERHEAD = 256 * 1024;

/**
 * Reads an upload's form, or answers with the same `size` refusal as the in-code check (review S6): a body
 * over the country's largest document is refused from Content-Length before it is read, and a body the
 * server cannot parse (the proxy stops buffering at 16 MB) is refused instead of failing with a 500.
 */
export async function readUploadForm(request: Request, config: OfferedCountry): Promise<FormData | { ok: false; error: 'size' | 'refused' }> {
  const limit = Math.max(0, ...config.documents.map((d) => d.maxBytes)) + FORM_OVERHEAD;
  const declared = Number(request.headers.get('content-length') ?? NaN);
  if (Number.isFinite(declared) && declared > limit) return { ok: false, error: 'size' };
  try {
    return await request.formData();
  } catch {
    return { ok: false, error: Number.isFinite(declared) && declared <= limit ? 'refused' : 'size' };
  }
}

export async function handleUpload(actor: Actor, order: OrderView, config: OfferedCountry, form: FormData): Promise<UploadResult> {
  const applicationId = String(form.get('applicationId') ?? '');
  const kind = String(form.get('kind') ?? '');
  const file = form.get('file');
  const spec = config.documents.find((d) => d.kind === kind);
  // Only a traveler of this order, and only a document kind the country config lists.
  if (!spec || !order.applications.some((a) => a.applicationId === applicationId) || !(file instanceof File) || file.size === 0) return { ok: false, error: 'refused' };
  const mime = file.type || EXTENSION_MIME[file.name.split('.').pop()?.toLowerCase() ?? ''] || '';
  if (!spec.accept.includes(mime)) return { ok: false, error: 'type' };
  if (file.size > spec.maxBytes) return { ok: false, error: 'size' };
  const content = new Uint8Array(await file.arrayBuffer());
  const result = await attempt(() => registerDocument(db(), actor, { applicationId, kind: spec.kind, mime, content })).catch(() => null);
  if (!result) return { ok: false, error: 'failed' };
  if (result.ok) return { ok: true };
  if (result.code === 'document_type_not_accepted') return { ok: false, error: 'type' };
  if (result.code === 'document_too_large') return { ok: false, error: 'size' };
  return { ok: false, error: 'refused' };
}
