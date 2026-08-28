# Step 15 — Ship & Wrap-Up

**Goal:** ship the work, learn how the sandbox persists between sessions, and
name what made the whole workflow tick.

## You push from your machine

The workspace is bind-mounted, so every change the agent made is **already on
your host**. You review the diff and commit from your own machine — you're the
driver; the agent proposes, you dispose.

```bash
git status          # check what you're about to stage
git add -A
git commit -m "feat(cards): color-code rating badge by score"
git push
```

That `git status` first is worth the second it costs: `git add -A` stages everything
untracked, and a scaffolded Next.js app brings a large `node_modules` with it. The agent
should have written a `.gitignore` that excludes it — confirm it did before committing,
rather than after.

Keep commits small and scoped, with conventional messages. CI runs on push; a
platform like Vercel deploys. The sandbox's job for this task is done.

## Pause and resume

```bash
# done for the day
sbx stop now-showing

# tomorrow — installed packages, config, and network policy survive
# (re-publish ports if needed)
sbx run --name now-showing

# resume the SAME agent conversation
# (everything after -- goes to the agent; -c continues it)
sbx run --name now-showing -- -c
```

The sandbox is your persistent dev environment: pause it, resume it.

## Checkpoint

- Your change is shipped: on your host, `git log --oneline -1` shows your commit,
  and it's on the remote.
- Persistence held: after `sbx stop now-showing` then `sbx run --name now-showing`,
  check something that lives in the **VM** rather than your workspace — `node_modules`
  would survive regardless, since it sits in the bind-mounted project. Ask the agent
  whether Playwright is still installed and whether the Redis container is still there,
  with its favorites intact. Both are, and neither is on your host.

## What made this work

- **Isolation** made it safe to let the agent run — a microVM with no host
  access (Steps 3–4).
- **The role** made it effective — product context and acceptance criteria
  (Step 5).
- **Port forwarding** made it verifiable — you saw every change live (Step 7).
- **The network policy and custom secret** made it safe *and* functional — access
  granted domain by domain, with the token never entering the VM (Steps 2, 8).
- **MCP** made the agent a more capable collaborator — a host-side fetch tool
  that reached past the sandbox's network policy (Step 10).
- **The sandbox's own Docker daemon** made it complete — a real Redis, real
  Testcontainers integration tests, and a headless Playwright browser, all inside
  the sandbox (Steps 11–13).

## What to carry to your next project

- **Set secrets before you create the sandbox** — custom secrets are injected at
  creation.
- **Allow network domains as you hit them** — the policy is live-editable, and a
  blocked request is a feature, not a bug.
- **Put anything bigger than a small edit on a branch** — in direct mode the agent's
  branch is a real branch in your repo. Reach for clone mode (`sbx create --clone`) when
  you want the sandbox fully decoupled from your working tree; it's a create-time choice.

You built and shipped a real app without the agent ever touching your host. Now
do it again with your own idea — the app was just the vehicle. The workflow is
the point.

## Going further

Want the agent to run against a **local** model instead of a hosted API? Docker
Desktop's **Model Runner** serves models on your machine, and the
[`claude-model-runner` kit](https://github.com/docker/sbx-kits-contrib/tree/main/claude-model-runner)
wires Claude in the sandbox up to it — same one-command apply as Step 13:

```bash
sbx kit add now-showing docker.io/sbx/claude-model-runner-kit:latest
```

It's a natural next experiment — and a good first excuse to write your own
[kit](appendix-concepts.md).

---

Prev ← [Step 14 — Drive the Sandbox from Claude Desktop](step-14-claude-desktop.md) ·
[Back to the README](../README.md)
