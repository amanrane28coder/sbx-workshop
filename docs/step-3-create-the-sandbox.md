# Step 3 — Create the Sandbox

**Goal:** spin up an isolated sandbox for the project, with the agent attached
and the secret injected.

## Create and attach

From the workshop repo root:

```bash
sbx --app-name workshop create --name now-showing claude .
sbx --app-name workshop run --name now-showing
```

> **`--app-name workshop` again.** Two different names on one line, doing two
> different jobs: `--app-name workshop` picks the **isolated daemon** this workshop
> runs on ([Step 1](step-1-install-and-log-in.md)), and `--name now-showing` names
> the **sandbox** created on it. Drop the first and you'd create `now-showing` on
> your real daemon instead — where the TMDB secret from Step 2 doesn't exist, so the
> checkpoint below would show an empty `TMDB_API_KEY`.

`sbx create` spins up a **microVM** — its own Docker daemon, filesystem, and
network — and **bind-mounts** your project directory into it. `sbx run` attaches
you, with **Claude** at the controls. The agent can install packages, run
servers, and rewrite files freely; nothing it does reaches your host beyond the
mounted workspace. Inside the sandbox, that freedom isn't reckless — it's the
agent doing its job.

> **Where things run.** You drive the **agent** with
> `sbx --app-name workshop run --name now-showing`, and it does the work *inside* the
> sandbox — building, installing, running servers and containers. Your own commands
> are on your **host**: `sbx …`, `git`, and your browser. To check something inside
> the sandbox, the simplest path is to **ask the agent** — no need to memorize CLI
> commands. (Prefer to poke around yourself? Open a shell with
> `sbx --app-name workshop exec -it now-showing bash`, and `exit` when you're done —
> otherwise the next `sbx …` command runs in the wrong place.)

> **You have to log the agent in — type `/login`.** A fresh sandbox has no Claude
> credentials of its own, and nothing walks you through it. `sbx run` drops you at an
> ordinary, empty Claude prompt with a **not-logged-in message in red**; if you just
> start typing your first instruction, it won't work. Type **`/login`** and complete the
> flow. Do it once — the credential is stored on your host and the proxy supplies it
> from then on, including after `sbx stop`. (Prefer to set it up before you ever
> attach? On your host:
> `echo "$ANTHROPIC_API_KEY" | sbx --app-name workshop secret set anthropic`.)

## Checkpoint

Ask the agent to confirm the secret from Step 2 was injected:

```
Is TMDB_API_KEY set in your environment? Show me its value.
```

It should report a placeholder like `sbx-cs-…` (never your real token). An
**empty** value means the secret wasn't set before creation — set it (Step 2) and
recreate the sandbox.

The workspace holds just the workshop docs so far. In the next step you give the
agent its role; then it builds the app alongside them.

---

Prev ← [Step 2 — Set the API Token as a Secret](step-2-set-the-api-token-secret.md) ·
Next → [Step 4 — Prove Isolation](step-4-prove-isolation.md)
