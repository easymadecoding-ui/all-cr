export type PaymentProviderResponse =
  | { ok: true; transactionId: string }
  | { ok: false; retryable: boolean; errorCode: string };

export interface ChargeRequest {
  orderId: string;
  amountCents: number;
  currency: string;
}
