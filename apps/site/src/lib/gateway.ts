/** The payment gateway of this process. The stub fails closed outside development and test. */
import 'server-only';
import { createGateway, createStubGateway, type PaymentGateway, type StubGateway } from '@evisa/payments';

export function gateway(): PaymentGateway | null {
  try {
    return createGateway(process.env);
  } catch {
    return null;
  }
}

/**
 * The stub gateway, only when it is the configured gateway, it says it is not live, and NODE_ENV is exactly
 * development or test. The /stub-gateway/* routes answer 404 whenever this returns null. (The payments
 * package lets PAYMENT_STUB_ALLOW_IN_PRODUCTION open it elsewhere; the site's fake payment page does not
 * follow that flag: anyone who opens it could mark an order paid.)
 */
export function stubGateway(): StubGateway | null {
  if (process.env.PAYMENT_GATEWAY !== 'stub') return null;
  if (process.env.NODE_ENV !== 'development' && process.env.NODE_ENV !== 'test') return null;
  try {
    const stub = createStubGateway(process.env);
    return stub.describe().live === false ? stub : null;
  } catch {
    return null;
  }
}
