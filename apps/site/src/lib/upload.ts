/** The upload handler shared by the Documents step and the fix flow. */
import 'server-only';
import type { Actor } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import { attempt, registerDocument, type OrderView } from '@evisa/db';
import { db } from './data';

export type UploadResult = { ok: true } | { ok: false; error: 'type' | 'size' | 'refused' | 'failed' };

const EXTENSION_MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic', pdf: 'application/pdf' };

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
