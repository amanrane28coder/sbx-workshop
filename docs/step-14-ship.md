# Step 14 — Ship & Wrap-Up

**Goal:** ship the work, learn how the sandbox persists between sessions, and
name what made the whole workflow tick.

## You push from your machine

The workspace is bind-mounted, so every change the agent made is **already on
your host**. You review the diff and commit from your own machine — you're the
driver; the agent proposes, you dispose.

```bash
git add -A
git commit -m "feat(cards): color-code rating badge by score"
git push
```

Keep commits small and scoped, with conventional messages. CI runs on push; a
platform like Vercel deploys. The sandbox's job for this task is done.

## Pause and resume

```bash
sbx stop now-showing        # done for the day
sbx run now-showing         # tomorrow — installed packages, config, and network policy survive (re-publish ports if needed)
sbx run now-showing -- -c   # resume the SAME agent conversation (everything after -- goes to the agent; -c continues it)
```

The sandbox is your persistent dev environment: pause it, resume it.

## Checkpoint

- Your change is shipped: on your host, `git log --oneline -1` shows your commit,
  and it's on the remote.
- Persistence held: after `sbx stop now-showing` then `sbx run now-showing`, ask
  the agent whether the project's dependencies are still installed — they are, no
  reinstall needed.

## What made this work

- **Isolation** made it safe to let the agent run — a microVM with no host
  access (Steps 3–4).
- **The role** made it effective — product context and acceptance criteria
  (Step 5).
- **Port forwarding** made it verifiable — you saw every change live (Step 7).
- **The network policy and custom secret** made it safe *and* functional — access
  granted domain by domain, with the token never entering the VM (Steps 2, 8).
- **MCP** made the agent a more capable collaborator — typed TMDB tools with no
  URL construction (Step 10).
- **The sandbox's own Docker daemon** made it complete — a real Redis, real
  Testcontainers integration tests, and a headless Playwright browser, all inside
  the sandbox (Steps 11–13).

## What to carry to your next project

- **Set secrets before you create the sandbox** — custom secrets are injected at
  creation.
- **Allow network domains as you hit them** — the policy is live-editable, and a
  blocked request is a feature, not a bug.
- **Use branch mode early** for anything bigger than a small edit.

You built and shipped a real app without the agent ever touching your host. Now
do it again with your own idea — the app was just the vehicle. The workflow is
the point.

## Going further

Want the agent to run against a **local** model instead of a hosted API? Docker
Desktop's **Model Runner** serves models on your machine, and the
[`claude-model-runner` kit](https://github.com/docker/sbx-kits-contrib/tree/main/claude-model-runner)
wires Claude in the sandbox up to it. It's a natural next experiment — and a good
first excuse to write your own [kit](appendix-concepts.md).

---

Prev ← [Step 13 — GUI Tests via Playwright Kit](step-13-gui-tests-playwright.md) ·
[Back to the README](../README.md)
