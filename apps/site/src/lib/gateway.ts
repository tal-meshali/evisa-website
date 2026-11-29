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
 * The stub gateway, only when it is the configured gateway and it says it is not live. The
 * /stub-gateway/* routes answer 404 whenever this returns null.
 */
export function stubGateway(): StubGateway | null {
  if (process.env.PAYMENT_GATEWAY !== 'stub') return null;
  try {
    const stub = createStubGateway(process.env);
    return stub.describe().live === false ? stub : null;
  } catch {
    return null;
  }
}
