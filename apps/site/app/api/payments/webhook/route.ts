import { SYSTEM_ACTOR } from '@evisa/core';
import { isServiceError, markPaidFromPaymentEvent } from '@evisa/db';
import { db } from '@/lib/data';
import { gateway } from '@/lib/gateway';
import { drainOutbox } from '@/lib/outbox';

/**
 * Gateway event -> service layer. 400 when the delivery does not verify; 5xx when the service layer did not
 * take the event (the sender retries, and the retry verifies again); 200 only after the service layer
 * accepted the event or recognised a duplicate it had already handled. Nothing personal is logged.
 */
export async function POST(request: Request) {
  const gw = gateway();
  if (!gw) return new Response('payments are not configured', { status: 503 });
  const raw = await request.text();
  let event;
  try {
    event = await gw.verifyWebhook(raw, request.headers);
  } catch (error) {
    console.warn('webhook refused', (error as { code?: string })?.code ?? 'unverified');
    return new Response('bad webhook', { status: 400 });
  }
  if (event.type !== 'payment.succeeded') return new Response('ok', { status: 200 });
  try {
    const result = await markPaidFromPaymentEvent(db(), SYSTEM_ACTOR('payments-webhook'), { ...event, provider: gw.describe().id });
    if (!result.alreadyProcessed) void drainOutbox().catch(() => undefined);
    return new Response('ok', { status: 200 });
  } catch (error) {
    // A verified charge the service refused (already paid, mismatch, ...) is recorded as an unmatched payment
    // for an admin to refund. A retry changes nothing, so the gateway is told to stop.
    if (isServiceError(error) && error.details?.recorded === true) {
      console.warn('payment event recorded as unmatched', error.code);
      return new Response('ok', { status: 200 });
    }
    console.error('payment event not accepted', isServiceError(error) ? error.code : error instanceof Error ? error.name : 'error');
    return new Response('try again', { status: 500 });
  }
}
