import { seeOther } from '@/lib/env';
import { ownedOrderForPost } from '@/lib/handler';
import { handleUpload } from '@/lib/upload';

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const back = `/apply/${orderId}/documents`;
  const scripted = request.headers.get('x-requested-with') === 'fetch';
  const owned = await ownedOrderForPost(request, orderId, back);
  if (owned instanceof Response) return scripted ? Response.json({ ok: false, error: 'failed' }, { status: owned.status === 403 ? 403 : 401 }) : owned;
  const result = await handleUpload(owned.actor, owned.order, owned.config, await request.formData());
  if (scripted) return Response.json(result, { status: result.ok ? 200 : 422, headers: { 'Cache-Control': 'no-store' } });
  return seeOther(result.ok ? back : `${back}?upload=${result.error}`);
}
