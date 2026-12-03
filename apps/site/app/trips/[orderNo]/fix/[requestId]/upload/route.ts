import { forbidden, sameOrigin, seeOther } from '@/lib/env';
import { isUuid, loadMyOrder } from '@/lib/order';
import { sessionFromHeaders, signInPath } from '@/lib/session';
import { handleUpload, readUploadForm } from '@/lib/upload';

/** Upload of a document the agent asked for again (fix flow). Same handler as the Documents step. */
export async function POST(request: Request, { params }: { params: Promise<{ orderNo: string; requestId: string }> }) {
  const { orderNo, requestId } = await params;
  const back = `/trips/${orderNo}/fix/${requestId}`;
  const scripted = request.headers.get('x-requested-with') === 'fetch';
  const refuse = (status: number, response: Response) => (scripted ? Response.json({ ok: false, error: 'failed' }, { status }) : response);
  if (!sameOrigin(request)) return refuse(403, forbidden());
  const session = await sessionFromHeaders(request.headers);
  if (!session) return refuse(401, seeOther(signInPath(back)));
  const loaded = isUuid(requestId) ? await loadMyOrder(session.actor, { publicNo: orderNo }) : null;
  if (!loaded) return refuse(404, seeOther(back));
  // Only the traveler the open request is about.
  const app = loaded.order.applications.find((a) => a.infoRequest?.id === requestId);
  if (!app) return refuse(404, seeOther(back));
  const form = await readUploadForm(request, loaded.config);
  if (form instanceof FormData && form.get('applicationId') !== app.applicationId) return refuse(404, seeOther(back));
  const result = form instanceof FormData ? await handleUpload(session.actor, loaded.order, loaded.config, form) : form;
  if (scripted) return Response.json(result, { status: result.ok ? 200 : 422, headers: { 'Cache-Control': 'no-store' } });
  return seeOther(result.ok ? back : `${back}?upload=${result.error}`);
}
