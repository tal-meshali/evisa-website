import { stubGateway } from '@/lib/gateway';

/** The payments package's fake payment page. 404 unless the stub is the configured gateway and it is not live. */
export async function GET(request: Request) {
  const stub = stubGateway();
  if (!stub) return new Response('Not found', { status: 404 });
  const ref = new URL(request.url).searchParams.get('ref') ?? '';
  try {
    const html = await stub.renderCheckoutPage(ref, { actionUrl: '/stub-gateway/complete', nonce: request.headers.get('x-nonce') ?? undefined });
    return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
