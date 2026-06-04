# Checkout service

Small Node/TypeScript service that completes checkout by charging an external payment provider. Built as a **demo repo** for CodeRabbit Agent workflows (Slack investigation → scoped PR → review → thread summary).

## Layout

```
src/
  config/payment-provider.ts   # Retry / timeout settings (incident focus)
  payment/provider-client.ts # Retry loop against provider
  checkout/checkout-service.ts
tests/
  payment-retry-timeout.test.ts
docs/
  checkout-payment-flow.md     # Safe defaults vs PR #142
  incidents/2026-06-04-checkout-slow.md
```

## Demo narrative (matches CodeRabbit video script)

1. **Investigate (Slack, no PR):** Recent deploy changed payment retry config; Sentry timeouts and p95 correlate with PR #142.
2. **Fix PR:** Restore safe values in `payment-provider.ts` only; add/adjust regression test in `tests/payment-retry-timeout.test.ts`.
3. **Review PR:** Staging/prod parity, shared config with other payment methods, load edge cases.
4. **Slack summary:** Root cause, PR link, verification, follow-ups from incident doc.

## Commands

```bash
npm install
npm test
npm run build
```

## Current state (intentional regression)

Production config reflects **post–PR #142** values (higher retries/timeouts). One test fails until those values are restored:

- `worst-case charge duration stays within checkout SLO` — expects worst-case ≤ 12s

Safe values are documented in [docs/checkout-payment-flow.md](docs/checkout-payment-flow.md).

## Git history for “recent PR” (two commits)

Commit **1** must use the **safe** retry values (`maxRetries: 2`, `retryDelayMs: 500`, `requestTimeoutMs: 10000`). Commit **2** introduces the regression. If you already pushed a single commit that included the regressed config, rewrite history:

```bash
# From repo root — safe values must be in payment-provider.ts first (see file or docs/checkout-payment-flow.md)
git update-ref -d HEAD
git add -A && git commit -m "chore: initial checkout service"

# Set regressed values: maxRetries 5, retryDelayMs 2000, requestTimeoutMs 30000 (+ PR #142 comment)
git add src/config/payment-provider.ts && git commit -m "feat(checkout): increase payment provider retries (#142)"

git push --force-with-lease origin main
```

Fresh repo (no commits yet): run the two `git commit` steps above in order, then `git push -u origin main`.

Push to your remote and connect the repo to CodeRabbit + Slack.

## Linked context (for agents)

- Sentry issue: `CHECKOUT-PROVIDER-TIMEOUT`
- Incident: [docs/incidents/2026-06-04-checkout-slow.md](docs/incidents/2026-06-04-checkout-slow.md)
- PR #142: payment provider retry tuning in `src/config/payment-provider.ts`
