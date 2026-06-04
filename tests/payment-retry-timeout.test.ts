import { describe, it, expect, vi } from "vitest";
import {
  CHECKOUT_CHARGE_MAX_MS,
  paymentProviderConfig,
  worstCaseChargeDurationMs,
} from "../src/config/payment-provider.js";
import { chargeWithRetries } from "../src/payment/provider-client.js";
import type { ChargeRequest, PaymentProviderResponse } from "../src/payment/types.js";

const sampleRequest: ChargeRequest = {
  orderId: "ord_demo_001",
  amountCents: 4999,
  currency: "USD",
};

describe("payment provider retry behavior", () => {
  it("worst-case charge duration stays within checkout SLO", () => {
    const worstCase = worstCaseChargeDurationMs(paymentProviderConfig);
    expect(worstCase).toBeLessThanOrEqual(CHECKOUT_CHARGE_MAX_MS);
  });

  it("does not hold the request open across all retries when provider times out each attempt", async () => {
    vi.useFakeTimers();

    const slowTimeout: PaymentProviderResponse = {
      ok: false,
      retryable: true,
      errorCode: "PROVIDER_TIMEOUT",
    };

    const callProvider = vi.fn(
      async (_req: ChargeRequest, signal: AbortSignal) => {
        await new Promise<void>((resolve, reject) => {
          const onAbort = () => {
            signal.removeEventListener("abort", onAbort);
            reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
          };
          signal.addEventListener("abort", onAbort);
        });
        return slowTimeout;
      }
    );

    const safeConfig = {
      ...paymentProviderConfig,
      maxRetries: 2,
      retryDelayMs: 100,
      requestTimeoutMs: 500,
    };

    const chargePromise = chargeWithRetries(sampleRequest, {
      config: safeConfig,
      callProvider,
    });

    // Advance through 2 attempts: timeout + delay + timeout
    await vi.advanceTimersByTimeAsync(500 + 100 + 500);

    const result = await chargePromise;
    expect(result.ok).toBe(false);
    expect(result.errorCode).toBe("PROVIDER_TIMEOUT");
    expect(callProvider).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });
});
