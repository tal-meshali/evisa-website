import { SITE_URL, forbidden, sameOrigin, seeOther } from '@/lib/env';
import { stubGateway } from '@/lib/gateway';

/** Finishes the fake charge: delivers the signed webhook to our own webhook route, then sends the browser back. */
export async function POST(request: Request) {
  const stub = stubGateway();
  if (!stub) return new Response('Not found', { status: 404 });
  if (!sameOrigin(request)) return forbidden();
  const form = await request.formData();
  const outcome = String(form.get('outcome') ?? '');
  if (outcome !== 'pay' && outcome !== 'decline' && outcome !== 'cancel') return new Response('Bad request', { status: 400 });
  let delivery;
  try {
    delivery = await stub.completeStubCharge(String(form.get('ref') ?? ''), outcome);
  } catch {
    return new Response('Not found', { status: 404 });
  }
  // The stub only ever talks to this site: refuse any other webhook or return address.
  if (!delivery.url.startsWith(`${SITE_URL}/`) || !delivery.redirectTo.startsWith(`${SITE_URL}/`)) return new Response('Bad request', { status: 400 });
  await fetch(delivery.url, { method: 'POST', headers: delivery.headers, body: delivery.rawBody }).catch(() => undefined);
  return seeOther(delivery.redirectTo);
}
