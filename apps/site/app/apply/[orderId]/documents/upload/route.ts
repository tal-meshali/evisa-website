import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';
import { handleUpload, readUploadForm } from '@/lib/upload';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/documents`;
  const scripted = request.headers.get('x-requested-with') === 'fetch';
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return scripted ? Response.json({ ok: false, error: 'failed' }, { status: owned.status === 403 ? 403 : 401 }) : owned;
  const form = await readUploadForm(request, owned.config);
  const result = form instanceof FormData ? await handleUpload(owned.actor, owned.order, owned.config, form) : form;
  if (scripted) return Response.json(result, { status: result.ok ? 200 : 422, headers: { 'Cache-Control': 'no-store' } });
  return seeOther(result.ok ? back : `${back}?upload=${result.error}`);
}
