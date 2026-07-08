# Step 13 — GUI Tests via the Playwright Kit

Integration tests cover the Redis layer — favorites survive a restart, the API behaves
correctly. They don't tell you the UI is actually working: does the poster grid render?
Does the star toggle on click? Does the tooltip appear on hover?

This step introduces **kits**: declarative bundles that make sandbox setup reproducible.
You'll attach the Playwright kit to a fresh sandbox and have the agent write end-to-end
browser tests against the running app.

---

## What a kit is

A kit is a directory containing a `spec.yml` and an optional `files/` tree. The spec
declares what to install, which network domains to allow, and what environment variables
to set. `sbx` materializes it at sandbox creation time. You commit the directory to git
and anyone on your team runs one command to get the same configured environment.

The `playwright` kit from [`mdelapenya/sbx-kits`](https://github.com/mdelapenya/sbx-kits)
is a **mixin** — it adds capability to the built-in Claude agent without replacing it.
It installs Chromium headlessly, sets `PLAYWRIGHT_BROWSERS_PATH`, and allowlists the
CDN domains needed to download the browser binaries.

---

## 13.1 Get the kit

Clone the sbx-kits repository somewhere outside the workshop workspace:

```bash
git clone https://github.com/mdelapenya/sbx-kits ~/sbx-kits
```

Validate the kit before using it:

```bash
sbx kit validate ~/sbx-kits/playwright/
```

A clean validation exits 0. If anything is wrong with the spec, it surfaces here
before sandbox creation.

---

## 13.2 Apply the kit to the sandbox

Apply the Playwright kit to the running sandbox:

```bash
sbx kit add --name now-showing --kit ~/sbx-kits/playwright/ claude
```

The kit runs its install commands once: installs the Playwright CLI, downloads
Chromium into `/opt/ms-playwright`, and sets permissions so the non-root agent can
launch the browser. This takes about a minute on first run; subsequent applies are
instant (already-present browsers are skipped).

The kit's network allowlist (cdn.playwright.dev, registry.npmjs.org, Ubuntu apt
hosts) is applied automatically — no extra `sbx policy allow` commands needed.

Re-attach the agent to pick up the new environment:

```bash
sbx run now-showing
```

Verify Playwright is available by asking the agent:

```
Is Playwright installed? What version?
```

---

## 13.3 Make sure the dev server is running

The app needs to be serving on port 3000 for Playwright to hit it. If you stopped it,
ask the agent to restart it:

```
Start the dev server on port 3000.
```

Re-publish the port on the host if needed:

```bash
sbx ports now-showing --publish 3001:3000
```

---

## 13.4 Take a screenshot to confirm Playwright can reach the app

Before writing tests, verify Playwright can actually see the app:

```
Take a screenshot of http://localhost:3000 and describe what you see.
```

Chromium runs headlessly — no display server needed. If it can reach the app, you'll
get a description of the poster grid. If it can't, the agent will report the error
and you can diagnose before writing tests.

---

## 13.5 Ask the agent to write Playwright tests

```
The dev server is running on port 3000. Write Playwright tests that cover the UI:

1. The poster grid renders at least one movie card on load.
2. Clicking the star icon on a card toggles the favorite state (check a class or
   aria-label change).
3. Hovering over a poster shows the "Did you know?" tooltip.
4. The search input filters the grid when a query is typed.

Use @playwright/test. Add an npm test:e2e script. Run the tests and report results.
```

The agent installs `@playwright/test` if needed (reuses the pre-downloaded Chromium —
`PLAYWRIGHT_BROWSERS_PATH` is already set, so no re-download), writes the tests, and
runs them against `http://localhost:3000`.

---

## What the kit did

Without the kit, you'd install Playwright by hand, set the browser path, and sort out
permission issues — and repeat it every time the sandbox is recreated. The kit packages
all of that declaratively: one `sbx kit add` command and it's done.

The `files/workspace/` tree in a kit can also inject agent skills, config files, and
credentials alongside install commands. The Playwright kit only uses install commands
and network rules, but the same mechanism handles anything you'd set up by hand.

---

## Checkpoint

- [ ] Agent confirms Playwright is installed and reports a version.
- [ ] Agent reports all Playwright tests passing — at minimum the grid render and favorite toggle tests.
- [ ] The agent produced at least one screenshot artefact during the run.

---

Prev ← [Step 12 — Integration Tests with Testcontainers](step-12-integration-tests-testcontainers.md) ·
Next → [Step 14 — Ship](step-14-ship.md)
