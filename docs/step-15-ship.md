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
sbx --app-name workshop stop now-showing

# tomorrow — installed packages, config, and network policy survive
# (re-publish ports if needed)
sbx --app-name workshop run --name now-showing

# resume the SAME agent conversation
# (everything after -- goes to the agent; -c continues it)
sbx --app-name workshop run --name now-showing -- -c
```

The sandbox is your persistent dev environment: pause it, resume it.

Note where `--app-name workshop` sits in that last command: **before** `--`.
Everything after `--` is handed to the agent verbatim, so a flag placed there would
be passed to Claude, not to `sbx`.

## Tear the workshop down

The `workshop` daemon has been carrying everything you built: the sandbox and its
disk, the TMDB secret, the network rules you opened for TMDB and Wikipedia, the
`fetch-tool` MCP registration. One command retires all of it:

```bash
sbx --app-name workshop reset --force
```

This is the payoff for the flag you've been typing since
[Step 1](step-1-install-and-log-in.md). Without the isolation, cleaning up would
mean picking through a shared daemon — remembering which policy rules were the
workshop's and which were yours, which secrets to keep — and getting it wrong
either leaves the holes open or breaks your real setup. With it, the blast radius
of `reset --force` is exactly the workshop, and your everyday sandboxes keep
running throughout, on a daemon this command never touches.

Do it when you're done, not before: your **commits and the app itself are on your
host**, in the bind-mounted workspace, so they survive the reset — but anything
that lived only in the VM (the Redis container and its favorites, the installed
Playwright browsers) goes with it. Skip the reset and nothing breaks either; the
workshop's state just sits there, inert, costing you a stopped daemon.

If you'd rather keep the environment around to come back to, stop the sandbox
instead — `sbx --app-name workshop stop now-showing` — and reset later.

If you did the optional [Step 14](step-14-claude-desktop.md), `reset` also drops the
managed block it added to `~/.ssh/config`. Worth a glance afterwards: that file is
yours, shared by every `sbx` instance, and a leftover stanza would point its
`ProxyCommand` at a socket that no longer exists.

> **`reset` also signs you out — of the workshop only.** Returning the app to a
> freshly-installed state includes revoking its sign-in, and because credentials are
> app-scoped ([Step 1](step-1-install-and-log-in.md)), the credential it revokes is
> the workshop's own. Your everyday `sbx` stays signed in, and you'd only need
> `sbx --app-name workshop login` again if you came back for another run.

## Checkpoint

- Your change is shipped: on your host, `git log --oneline -1` shows your commit,
  and it's on the remote.
- Persistence held: after `sbx --app-name workshop stop now-showing` then
  `sbx --app-name workshop run --name now-showing`,
  check something that lives in the **VM** rather than your workspace — `node_modules`
  would survive regardless, since it sits in the bind-mounted project. Ask the agent
  whether Playwright is still installed and whether the Redis container is still there,
  with its favorites intact. Both are, and neither is on your host.

## What made this work

- **Isolation** made it safe to let the agent run — a microVM with no host
  access (Steps 3–4), on a daemon of its own that kept the whole experiment off
  your real setup (Step 1).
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
sbx --app-name workshop kit add now-showing docker.io/sbx/claude-model-runner-kit:latest
```

It's a natural next experiment — and a good first excuse to write your own
[kit](appendix-concepts.md).

---

Prev ← [Step 14 — Drive the Sandbox from Claude Desktop](step-14-claude-desktop.md) ·
[Back to the README](../README.md)
