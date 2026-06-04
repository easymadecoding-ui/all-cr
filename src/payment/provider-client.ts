import {
  paymentProviderConfig,
  type PaymentProviderConfig,
} from "../config/payment-provider.js";
import type { ChargeRequest, PaymentProviderResponse } from "./types.js";

export type ProviderCallFn = (
  request: ChargeRequest,
  signal: AbortSignal
) => Promise<PaymentProviderResponse>;

/**
 * Charges an order via the payment provider with configurable retries.
 * Each retry waits for the full request timeout when the provider is slow or degraded.
 */
export async function chargeWithRetries(
  request: ChargeRequest,
  options: {
    config?: PaymentProviderConfig;
    callProvider?: ProviderCallFn;
  } = {}
): Promise<PaymentProviderResponse> {
  const config = options.config ?? paymentProviderConfig;
  const callProvider = options.callProvider ?? defaultProviderCall;

  let lastResponse: PaymentProviderResponse = {
    ok: false,
    retryable: true,
    errorCode: "PROVIDER_UNAVAILABLE",
  };

  for (let attempt = 0; attempt < config.maxRetries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      config.requestTimeoutMs
    );

    try {
      lastResponse = await callProvider(request, controller.signal);
    } catch (err) {
      const aborted =
        err instanceof Error && err.name === "AbortError";
      lastResponse = {
        ok: false,
        retryable: aborted,
        errorCode: aborted ? "PROVIDER_TIMEOUT" : "PROVIDER_ERROR",
      };
    } finally {
      clearTimeout(timeout);
    }

    if (lastResponse.ok || !lastResponse.retryable) {
      return lastResponse;
    }

    if (attempt < config.maxRetries - 1) {
      await sleep(config.retryDelayMs);
    }
  }

  return lastResponse;
}

async function defaultProviderCall(
  _request: ChargeRequest,
  signal: AbortSignal
): Promise<PaymentProviderResponse> {
  // Production implementation uses HTTP to paymentProviderConfig.baseUrl.
  if (signal.aborted) {
    throw Object.assign(new Error("aborted"), { name: "AbortError" });
  }
  return { ok: true, transactionId: "txn_live_stub" };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
