/**
 * Payment provider client settings for checkout.
 *
 * Tuned for production checkout latency. Worst-case hold time per charge is roughly:
 *   maxRetries * (requestTimeoutMs + retryDelayMs)
 *
 * See docs/checkout-payment-flow.md for rationale and safe bounds.
 */
export interface PaymentProviderConfig {
  /** Max attempts including the initial request */
  maxRetries: number;
  /** Backoff between retries when the provider returns retryable errors */
  retryDelayMs: number;
  /** Per-attempt timeout waiting on the provider */
  requestTimeoutMs: number;
  /** Provider base URL (sandbox vs prod set via env) */
  baseUrl: string;
}

export const paymentProviderConfig: PaymentProviderConfig = {
  baseUrl: process.env.PAYMENT_PROVIDER_URL ?? "https://api.payments.example.com",
  // Restored to bounded defaults after the 2026-06-04 checkout timeout incident.
  maxRetries: 2,
  retryDelayMs: 500,
  requestTimeoutMs: 5500,
};

/** Upper bound we accept for a single checkout charge (used in tests and SLO checks). */
export const CHECKOUT_CHARGE_MAX_MS = 12_000;

export function worstCaseChargeDurationMs(
  config: PaymentProviderConfig = paymentProviderConfig
): number {
  return config.maxRetries * (config.requestTimeoutMs + config.retryDelayMs);
}
