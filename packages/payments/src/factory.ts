import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GatewayNotConfiguredError, type PaymentGateway } from './gateway';
import { FileChargeStore, StubGateway, type ChargeStore } from './stub';

export const PENDING_GATEWAYS = ['tranzila', 'cardcom', 'payplus', 'hyp'] as const;
export type PendingGatewayId = (typeof PENDING_GATEWAYS)[number];

/** The environment variables `createGateway` reads. Pass `process.env`. */
export interface GatewayEnv {
  PAYMENT_GATEWAY?: string;
  PAYMENT_WEBHOOK_SECRET?: string;
  /** Route that serves the stub checkout page. Default: `${SITE_URL}/stub-gateway/checkout`. */
  PAYMENT_STUB_CHECKOUT_URL?: string;
  /** Stub charges are kept as JSON files here. Default `<os temp dir>/evisa-stub-charges`. */
  PAYMENT_STUB_STORE_DIR?: string;
  /** Must be "1" to run the stub when NODE_ENV is anything but `development` or `test` (a staging demo). Never on the live site. */
  PAYMENT_STUB_ALLOW_IN_PRODUCTION?: string;
  SITE_URL?: string;
  NODE_ENV?: string;
  [key: string]: string | undefined;
}

export interface CreateGatewayOverrides {
  store?: ChargeStore;
  now?: () => Date;
}

/**
 * Builds the gateway named by `PAYMENT_GATEWAY`. Only `stub` exists: the real gateway is not chosen
 * (plan decision 2), so the four candidates throw `GatewayNotConfiguredError`.
 */
export function createGateway(env: GatewayEnv, overrides: CreateGatewayOverrides = {}): PaymentGateway {
  const id = (env.PAYMENT_GATEWAY ?? '').trim().toLowerCase();
  if (!id) {
    throw new GatewayNotConfiguredError('', 'PAYMENT_GATEWAY is not set. Use "stub" for development.');
  }
  if ((PENDING_GATEWAYS as readonly string[]).includes(id)) {
    throw new GatewayNotConfiguredError(
      id,
      `Payment gateway "${id}" is not configured: pending gateway decision (plan decision 2). ` +
        'No adapter exists yet; see packages/payments/ADAPTER-NOTES.md. Use PAYMENT_GATEWAY=stub for development.',
    );
  }
  if (id !== 'stub') {
    throw new GatewayNotConfiguredError(id, `Unknown payment gateway "${id}". Known values: stub, ${PENDING_GATEWAYS.join(', ')}.`);
  }
  return createStubGateway(env, overrides);
}

/**
 * Same as `createGateway` for `stub`, typed as `StubGateway` so apps can mount the fake checkout page.
 *
 * Fails closed: the stub is built only when `NODE_ENV` is exactly `development` or `test`, or when
 * `PAYMENT_STUB_ALLOW_IN_PRODUCTION=1` (then the secret must be 32+ characters).
 *
 * Charges are kept in files, never in the instance: in `PAYMENT_STUB_STORE_DIR`, or by default in
 * `<os temp dir>/evisa-stub-charges`. Every instance built from the same environment sees the same charges.
 */
export function createStubGateway(env: GatewayEnv, overrides: CreateGatewayOverrides = {}): StubGateway {
  if (!env.PAYMENT_WEBHOOK_SECRET) {
    throw new GatewayNotConfiguredError('stub', 'PAYMENT_WEBHOOK_SECRET is not set (any dev-only value of 8 or more characters).');
  }
  const site = (env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  return new StubGateway({
    webhookSecret: env.PAYMENT_WEBHOOK_SECRET,
    checkoutUrl: env.PAYMENT_STUB_CHECKOUT_URL ?? `${site}/stub-gateway/checkout`,
    store: overrides.store ?? new FileChargeStore(env.PAYMENT_STUB_STORE_DIR || join(tmpdir(), 'evisa-stub-charges')),
    now: overrides.now,
    nodeEnv: env.NODE_ENV,
    allowOutsideDevelopment: env.PAYMENT_STUB_ALLOW_IN_PRODUCTION === '1',
  });
}
