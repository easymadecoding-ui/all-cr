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
  // Increased in PR #142 (deploy 2026-06-04) to "improve success rate" on flaky provider responses.
  maxRetries: 5,
  retryDelayMs: 2000,
  requestTimeoutMs: 30000,
};

/** Upper bound we accept for a single checkout charge (used in tests and SLO checks). */
export const CHECKOUT_CHARGE_MAX_MS = 12_000;

export function worstCaseChargeDurationMs(
  config: PaymentProviderConfig = paymentProviderConfig
): number {
  return config.maxRetries * (config.requestTimeoutMs + config.retryDelayMs);
}
