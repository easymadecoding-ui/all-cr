# Checkout payment provider flow

Checkout completes an order by calling the external payment provider from `src/payment/provider-client.ts`. The HTTP handler in `src/checkout/checkout-service.ts` waits for that charge to finish before responding to the client.

## Retry behavior

When the provider returns retryable errors or times out, we retry with fixed delay (`retryDelayMs`) up to `maxRetries` times. Each attempt can wait up to `requestTimeoutMs`.

**Worst-case hold time (approximate):**

```
maxRetries × (requestTimeoutMs + retryDelayMs)
```

That value must stay below `CHECKOUT_CHARGE_MAX_MS` (12s) so checkout p95 latency and connection pool usage remain healthy.

## Production-safe defaults (pre–PR #142)

These values were used in production until 2026-06-04:

| Setting            | Safe value | Notes                                      |
|--------------------|------------|--------------------------------------------|
| `maxRetries`       | `2`        | Initial attempt + one retry                |
| `retryDelayMs`     | `500`      | Short backoff                              |
| `requestTimeoutMs` | `10000`    | Fail fast when provider is degraded        |

Worst case: **~21s** theoretical upper bound with 2×(10s+0.5s) — still bounded; in practice failures release connections after the first timeout more often.

## Change in PR #142 (2026-06-04 deploy)

PR #142 increased retries and per-attempt timeout to improve success rate on flaky provider responses:

| Setting            | After PR #142 | Risk                                              |
|--------------------|---------------|---------------------------------------------------|
| `maxRetries`       | `5`           | More sequential waits on slow provider            |
| `retryDelayMs`     | `2000`        | Longer gaps between attempts                      |
| `requestTimeoutMs` | `30000`       | Each attempt holds the checkout request longer    |

Worst case: **~160s** — far above the checkout SLO and a likely contributor to timeout errors and rising p95 after deploy.

## Staging vs production

Staging uses the same config module; override via env only for `PAYMENT_PROVIDER_URL`. Do not tune retries differently per environment without updating `docs/checkout-payment-flow.md` and SLO tests.

## Monitoring

- **Sentry:** issue `CHECKOUT-PROVIDER-TIMEOUT` — spikes after 2026-06-04 deploy
- **Dashboard:** checkout p95 latency, marker `deploy/checkout-2026-06-04`
