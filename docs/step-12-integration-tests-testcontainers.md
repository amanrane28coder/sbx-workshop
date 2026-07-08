# Step 12 — Reliable Integration Tests with Testcontainers

**Goal:** test the favorites feature against a **real Redis** — not a mock —
using [Testcontainers](https://testcontainers.com/) to spin up a throwaway
database for the test run and tear it down after.

## Why Testcontainers, and why it fits a sandbox

A mock of Redis tests your mock, not your code. Testcontainers starts a **real**
Redis in a container, runs your tests against it, and removes it — so the tests
are *reliable* (they exercise the real thing) and *isolated* (fresh state every
run, nothing left behind). It uses the **sandbox's own Docker daemon** — the same
one you used for Redis in Step 11 — so it works here with no extra setup. (This is
the pattern the [Testcontainers workshop](https://github.com/testcontainers/workshop-go)
is built around.)

## Prompt the tests

```
Add integration tests for the favorites feature using Testcontainers: spin up a
real, throwaway Redis, run the favorites logic against it, and tear it down after.
Cover the essentials — it starts empty, toggling a movie adds then removes it, and
it keeps several favorites at once. Wire up a test script so `npm test` runs them,
then run the tests.
```

Testcontainers hands the test its own Redis URL, so the favorites logic has to
accept a connection instead of hard-wiring one. If that takes a small refactor,
that's testable design paying off — let the agent make the change.

## Run them

The prompt ends with "run the tests," so the agent runs them. The first run pulls
the `redis` image (via Docker Hub — allowed by Balanced), starts a container, runs
the tests against it, and removes it. Subsequent runs reuse the cached image and
are quick.

## What you'll see

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

Real Redis, real assertions, no leftovers. You can run this anywhere Docker
runs — your laptop, CI, or this sandbox — and get the same result.

## Checkpoint

The agent's test run shows `Tests  3 passed (3)` against a real, throwaway Redis,
with that Redis torn down afterward — Testcontainers cleans up its own containers
(you may briefly see its `ryuk` reaper, which then exits too). Ask the agent to
run the tests again anytime to re-check.

---

Prev ← [Step 11 — Add Favorites with Redis](step-11-add-favorites-redis.md) ·
Next → [Step 13 — GUI Tests via Playwright Kit](step-13-gui-tests-playwright.md)
