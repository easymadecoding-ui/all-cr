import { worstCaseChargeDurationMs } from "../config/payment-provider.js";
import { chargeWithRetries } from "../payment/provider-client.js";
import type { ChargeRequest } from "../payment/types.js";

export interface CheckoutResult {
  orderId: string;
  success: boolean;
  transactionId?: string;
  errorCode?: string;
}

/**
 * Completes checkout by charging the payment provider.
 * Latency-sensitive: holds the HTTP connection until charge finishes or times out.
 */
export async function completeCheckout(
  request: ChargeRequest
): Promise<CheckoutResult> {
  const response = await chargeWithRetries(request);

  if (response.ok) {
    return {
      orderId: request.orderId,
      success: true,
      transactionId: response.transactionId,
    };
  }

  return {
    orderId: request.orderId,
    success: false,
    errorCode: response.errorCode,
  };
}

/** Exposed for metrics / SLO dashboards (p95 checkout duration). */
export function estimatedWorstCaseCheckoutMs(): number {
  return worstCaseChargeDurationMs();
}
