import type { ChargeRequest, PaymentEvent } from './types.ts';

export type WebhookHeaders = Headers | Record<string, string | string[] | undefined>;

export interface CreateChargeResult {
  /** The gateway's reference for this charge. Store it on the payment row. */
  providerRef: string;
  /** Send the payer's browser here. The card is typed on the gateway's page, never on ours. */
  redirectUrl: string;
}

export interface GatewayDescription {
  id: string;
  displayName: string;
  /** False for the stub: no money moves. */
  live: boolean;
  model: 'redirect';
  pciScope: 'SAQ A';
  currencies: readonly ['ILS'];
  /** False at launch: refunds are made in the gateway dashboard and recorded by the admin. */
  supportsRefundApi: boolean;
  notes: string[];
}

export interface PaymentGateway {
  /** Validates the request (two separate fee lines per traveler, ILS, integer amounts) and opens a charge. */
  createCharge(req: ChargeRequest): Promise<CreateChargeResult>;
  /**
   * Verifies a webhook from the raw request body (exact bytes, before any JSON parsing) and its headers.
   * Throws `WebhookVerificationError` on a missing or bad signature, a stale timestamp, a replay or a
   * malformed payload. Returns a typed event on success.
   */
  verifyWebhook(rawBody: string | Uint8Array, headers: WebhookHeaders): Promise<PaymentEvent>;
  describe(): GatewayDescription;
}

export type WebhookErrorCode =
  | 'missing_signature'
  | 'malformed_signature'
  | 'stale_timestamp'
  | 'bad_signature'
  | 'malformed_payload'
  | 'replayed';

export class WebhookVerificationError extends Error {
  readonly code: WebhookErrorCode;
  constructor(code: WebhookErrorCode, message: string) {
    super(message);
    this.name = 'WebhookVerificationError';
    this.code = code;
  }
}

export class GatewayNotConfiguredError extends Error {
  readonly gateway: string;
  constructor(gateway: string, message: string) {
    super(message);
    this.name = 'GatewayNotConfiguredError';
    this.gateway = gateway;
  }
}

export function readHeader(headers: WebhookHeaders, name: string): string | undefined {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) return headers.get(name) ?? undefined;
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(headers as Record<string, string | string[] | undefined>)) {
    if (key.toLowerCase() === wanted) return Array.isArray(value) ? value[0] : value;
  }
  return undefined;
}
