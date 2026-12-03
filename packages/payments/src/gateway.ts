import type { ChargeRequest, PaymentEvent } from './types';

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
   * Throws `WebhookVerificationError` on a missing or bad signature, a stale timestamp, a malformed
   * payload, or an event that does not match the charge it names. Returns a typed event on success.
   *
   * It does not detect duplicates: a gateway may deliver the same event again, and must be able to after
   * a failed delivery. The service layer is idempotent on `providerRef` + event `id`.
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
  | 'unknown_charge'
  | 'charge_mismatch';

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

/**
 * Reads one header, case-insensitively. Returns `undefined` when it is absent and `'multiple'` when it was
 * sent more than once (an array with several values, or two keys differing in case).
 */
export function readSingleHeader(headers: WebhookHeaders, name: string): string | undefined | 'multiple' {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) {
    // `Headers` joins repeated headers with ", ". The joined value is returned as it is and fails the
    // caller's strict format check.
    return headers.get(name) ?? undefined;
  }
  const wanted = name.toLowerCase();
  const found: string[] = [];
  for (const [key, value] of Object.entries(headers as Record<string, string | string[] | undefined>)) {
    if (key.toLowerCase() !== wanted || value === undefined) continue;
    if (Array.isArray(value)) found.push(...value);
    else found.push(value);
  }
  if (found.length === 0) return undefined;
  if (found.length > 1) return 'multiple';
  return found[0];
}
