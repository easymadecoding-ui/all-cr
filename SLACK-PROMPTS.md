# CodeRabbit Slack prompts (demo script)

Use these in a thread connected to this repo after pushing to GitHub.

**Prompt 1 — investigate (no PR):**

> @CodeRabbit investigate why checkout started timing out after the latest deployment. Look at the recent code changes, related errors, and linked project context. Do not open a PR yet. First explain the most likely cause.

**Prompt 2 — scoped fix:**

> Open a PR that restores the safer retry behavior for checkout. Keep the change limited to the payment provider configuration, and add a regression test that covers the timeout case.

**Prompt 3 — pre-review:**

> Review this PR before I request human review. Point out any risks, missing tests, or edge cases related to checkout timeouts.

**Prompt 4 — thread summary:**

> Post a short update in this thread explaining the root cause, the PR change, the verification steps, and the recommended follow-up.
