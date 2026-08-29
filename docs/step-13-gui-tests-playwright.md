# Step 13 — GUI Tests via the Playwright Kit

Integration tests cover the Redis layer — favorites survive a restart, the API behaves
correctly. They don't tell you the UI is actually working: does the poster grid render?
Does the star toggle on click? Does the tooltip appear on hover?

This step introduces **kits**: declarative bundles that make sandbox setup reproducible.
You'll add the Playwright kit to the sandbox you've been building in, and have the agent
write end-to-end browser tests against the running app.

---

## What a kit is

A kit is a directory containing a spec file (`spec.yml` or `spec.yaml`) and an optional
`files/` tree. The spec
declares what to install, which network domains to allow, and what environment variables
to set. You can hand a kit to a brand-new sandbox at creation time (`sbx create --kit`),
or add one to a sandbox that already exists — which is what we'll do here, since
`now-showing` is already carrying an app. Push the directory to a registry as an OCI
artifact and anyone on your team runs one command to get the same configured environment.

The `playwright` kit from
[`docker/sbx-kits-contrib`](https://github.com/docker/sbx-kits-contrib) is a **mixin** —
it adds capability to the built-in Claude agent without replacing it. It installs the
Playwright CLI and `@playwright/test` with Chromium into a shared system browsers path
(so the non-root agent can launch them), sets `PLAYWRIGHT_BROWSERS_PATH`, and allowlists
the CDN and apt domains needed to download the browser and its OS libraries.

---

## 13.1 Read the kit before you run it

Every kit in `sbx-kits-contrib` is published as an OCI artifact on Docker Hub under
`docker.io/sbx/<kit>-kit`, so there's nothing to clone. Look at what this one declares:

```bash
sbx --app-name workshop kit inspect docker.io/sbx/playwright-kit:latest
```

`inspect` pulls the artifact and prints what the spec declares — install commands,
network allowlist, environment variables, the instructions it hands the agent — without
applying any of it. Worth doing with any kit you didn't write.

The artifacts are signed in CI, so you can also check that this one came from the
repository it claims to:

```bash
sbx --app-name workshop kit verify docker.io/sbx/playwright-kit:latest \
  --certificate-identity "https://github.com/docker/sbx-kits-contrib/.github/workflows/publish-artifact.yml@refs/heads/main" \
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"
```

> **`:latest` tracks `main`.** For anything you want reproducible, pin by digest
> (`docker.io/sbx/playwright-kit@sha256:…`) and re-pin deliberately. `latest` is fine for
> a workshop.

> **Other ways to name the same kit.** `--kit` and `sbx kit add` also accept a git URL
> (`git+https://github.com/docker/sbx-kits-contrib.git#dir=playwright`, with an optional
> `&ref=` to pin a tag or SHA), a local directory, or a `.zip`. Reach for the local
> directory when you're *editing* a kit — that's also where
> `sbx --app-name workshop kit validate ./playwright` comes in, the author-time schema
> check. It takes a local path or a git URL, not an OCI
> reference: a published artifact was already validated in CI.

---

## 13.2 Apply the kit to the sandbox

Add the Playwright kit to the existing sandbox — sandbox name first, then the kit:

```bash
sbx --app-name workshop kit add now-showing docker.io/sbx/playwright-kit:latest
```

> **If you point at a local directory instead, no trailing slash.** Shell tab-completion
> adds one, and `sbx` rejects it — a local kit reference has to be a canonical absolute
> path:
>
> ```
> ERROR: recreate sandbox: request failed: 400 Bad Request: kit_refs:
> kit_refs[0] "/Users/you/sbx-kits-contrib/playwright/": absolute path is not
> canonical (expected "/Users/you/sbx-kits-contrib/playwright")
> ```
>
> Drop the `/` and run it again. OCI references don't have this problem.

> **This recreates the sandbox's container**, appending the kit to its original kit
> list — and that's fine, because your work comes with it. Everything the agent has
> built is preserved: installed packages, Docker images (including the Redis from
> [Step 11](step-11-add-favorites-redis.md)), volumes, and the agent's own session
> history. Your workspace is untouched either way, since it's bind-mounted from your
> host. What does *not* survive is **running processes** — so the dev server stops,
> which is why 13.3 restarts it.

The kit runs its install commands once: installs the Playwright CLI, downloads
Chromium into `/opt/ms-playwright`, and sets permissions so the non-root agent can
launch the browser. This takes about a minute on first run; subsequent applies are
instant (already-present browsers are skipped).

The kit's network allowlist (cdn.playwright.dev, registry.npmjs.org, Ubuntu apt
hosts) is applied automatically — no extra `sbx policy allow` commands needed.

Re-attach the agent to pick up the new environment:

```bash
sbx --app-name workshop run --name now-showing
```

Verify Playwright is available by asking the agent:

```
Is Playwright installed? What version?
```

---

## 13.3 Restart the dev server

Adding the kit recreated the container, so the dev server is no longer running — the
app needs to be serving on port 3000 for Playwright to hit it. Ask the agent to start
it again:

```
Start the dev server on port 3000.
```

Re-publish the port on the host if needed:

```bash
sbx --app-name workshop ports now-showing --publish 3001:3000
```

---

## 13.4 Allow the poster host — the browser is *inside* the sandbox now

If you already allowed `image.tmdb.org` back in [Step 8](step-8-open-the-network.md),
skip ahead — you're covered. If you didn't, this is where it catches up with you, and
the reason is worth understanding.

It depends on **who fetches the posters**, which is the same fork Step 8 flagged:

- If the agent rendered posters as plain `<img src="https://image.tmdb.org/…">`, the
  fetch happens in whatever browser loads the page. At <http://localhost:3001> that's
  **your host** browser, so the request never touches the sandbox's network and no rule
  was needed.
- If instead the app fetches images **server-side** — Next.js's `<Image>` component
  proxies them through `/_next/image`, for instance — the request comes from inside the
  sandbox and the policy governs it, so you'd have hit this at Step 8 already.

Playwright changes the first case. Its Chromium runs **inside** the sandbox, so those
`<img>` requests become sandbox egress. Allow the poster host on your **host**:

```bash
sbx --app-name workshop policy allow network image.tmdb.org
```

Skip it and the app still looks like it works — cards, titles, years, and rating badges
all render — but every poster is an empty box showing its `alt` text, and
`policy log` shows the denials piling up against `image.tmdb.org`. That's the point
worth taking away: *where* a request originates decides whether the policy governs it,
and moving the browser inside the sandbox moves the boundary.

## 13.5 Take a screenshot to confirm Playwright can reach the app

Before writing tests, verify Playwright can actually see the app:

```
Take a screenshot of http://localhost:3000 and describe what you see.
```

Chromium runs headlessly — no display server needed. If it can reach the app, you'll
get a description of the poster grid, **posters included**. If the posters are blank,
revisit 13.4. If it can't reach the app at all, the agent will report the error and you
can diagnose before writing tests.

---

## 13.6 Ask the agent to write Playwright tests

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
Next → [Step 14 — Drive the Sandbox from Claude Desktop](step-14-claude-desktop.md)
