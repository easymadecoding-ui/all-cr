# Agent instructions

This repository simulates a **checkout latency incident** after a small payment-provider config change.

## When investigating timeouts after deploy

1. Read `docs/incidents/2026-06-04-checkout-slow.md` and `docs/checkout-payment-flow.md`.
2. Compare current `src/config/payment-provider.ts` to the **pre–PR #142 safe defaults** in the doc table.
3. Compute `worstCaseChargeDurationMs()` vs `CHECKOUT_CHARGE_MAX_MS` in the same config file.
4. Correlate with Sentry issue `CHECKOUT-PROVIDER-TIMEOUT` and deploy marker `checkout-2026-06-04`.

Do **not** open a PR until asked. Explain the most likely cause first.

## When opening a fix PR

- **Scope:** Only `src/config/payment-provider.ts` unless explicitly asked otherwise.
- Restore: `maxRetries: 2`, `retryDelayMs: 500`, `requestTimeoutMs: 10000`.
- Ensure `npm test` passes, especially `worst-case charge duration stays within checkout SLO`.
- PR description sections: Root cause, Fix, Verification.

## When reviewing a PR

Call out: staging/prod config parity, other callers sharing retry settings, tests under load/degraded provider, deploy-time guard for worst-case duration.

## When summarizing in Slack

Include: root cause (retry config + degraded provider), PR link, `npm test` + p95/Sentry verification, follow-ups from the incident doc.
