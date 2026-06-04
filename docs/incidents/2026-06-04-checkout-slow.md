# Incident: Checkout p95 latency after deploy (2026-06-04)

## Summary

After deploy `checkout-2026-06-04`, checkout p95 latency increased. Customers report slow checkout; alerts fired on elevated p95. Not a full outage — requests eventually complete or fail with provider timeouts.

## Timeline

| Time (UTC) | Event |
|------------|--------|
| 14:00 | Deploy `checkout-2026-06-04` includes PR #142 (payment retry tuning) |
| 17:30 | Sentry `CHECKOUT-PROVIDER-TIMEOUT` rate increases |
| 18:00 | Slack #incidents: "checkout p95 is up after the latest deploy" |

## Symptoms

- Sentry: `PROVIDER_TIMEOUT` / `CHECKOUT-PROVIDER-TIMEOUT`
- Latency graph: p95 climb correlates with deploy marker
- Provider status: degraded (slow responses, not hard down)

## Hypothesis (for investigation)

Recent change to `src/config/payment-provider.ts` in PR #142 increased worst-case wait per charge. Under degraded provider, checkout holds connections across more/longer retries → higher latency and timeout errors.

## Verification after fix

1. Restore safe retry values per `docs/checkout-payment-flow.md`
2. `npm test` — payment retry SLO tests pass
3. Deploy and watch checkout p95 and Sentry timeout rate for 30–60 minutes

## Follow-up

- Add alert when `worstCaseChargeDurationMs()` exceeds `CHECKOUT_CHARGE_MAX_MS` at deploy time
- Review whether retry increases belong in checkout vs async payment capture
