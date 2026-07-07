# Step 3 — Create the Sandbox

**Goal:** spin up an isolated sandbox for the project, with the agent attached
and the secret injected.

## Create and attach

From the workshop repo root:

```bash
sbx create --name now-showing claude .
sbx run now-showing
```

`sbx create` spins up a **microVM** — its own Docker daemon, filesystem, and
network — and **bind-mounts** your project directory into it. `sbx run` attaches
you, with **Claude** at the controls. The agent can install packages, run
servers, and rewrite files freely; nothing it does reaches your host beyond the
mounted workspace. Inside the sandbox, that freedom isn't reckless — it's the
agent doing its job.

> **Where things run.** You drive the **agent** with `sbx run now-showing`, and it
> does the work *inside* the sandbox — building, installing, running servers and
> containers. Your own commands are on your **host**: `sbx …`, `git`, and your
> browser. To check something inside the sandbox, the simplest path is to **ask
> the agent** — no need to memorize CLI commands. (Prefer to poke around yourself?
> Open a shell with `sbx exec -it now-showing bash`, and `exit` when you're done —
> otherwise the next `sbx …` command runs in the wrong place.)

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
Next → [Step 4 — Establish the Foundation](step-4-establish-the-foundation.md)
