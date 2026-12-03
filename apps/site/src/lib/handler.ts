/** Shared start of every POST route handler of the apply and trips flows: Origin, session, owned order. */
import 'server-only';
import type { Actor } from '@evisa/core';
import type { OfferedCountry } from '@evisa/countries';
import type { OrderView } from '@evisa/db';
import { forbidden, sameOrigin, seeOther } from './env';
import { loadOwnedOrder } from './order';
import { sessionFromHeaders, signInPath, type SiteSession } from './session';

export type Owned = { session: SiteSession; actor: Actor; order: OrderView; config: OfferedCountry };

/**
 * Resolves the caller of a POST. Returns a Response to send back (403, a redirect to sign-in, or a redirect
 * to the page that shows the "cannot open" state), or the session and the order it owns.
 */
export async function ownedOrderForPost(request: Request, orderId: string, back: string): Promise<Response | Owned> {
  if (!sameOrigin(request)) return forbidden();
  const session = await sessionFromHeaders(request.headers);
  if (!session) return seeOther(signInPath(back));
  const loaded = await loadOwnedOrder(session.actor, orderId);
  if (!loaded) return seeOther(back);
  return { session, actor: session.actor, ...loaded };
}
