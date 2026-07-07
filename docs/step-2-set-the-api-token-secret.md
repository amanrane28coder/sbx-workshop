# Step 2 — Set the API Token as a Secret

**Goal:** hand the TMDB token to the sandbox as a **custom secret**, so the app
can authenticate without the token ever entering the VM.

## Why a secret, and why now

A coding agent works *inside* the sandbox. If you drop your token in a file
there, it lives in the workspace — and, because the workspace is bind-mounted, on
your host too. A **custom secret** avoids that entirely: the token stays on your
host, and the sandbox's proxy injects it into outbound requests for you.

There's also a timing rule: **custom secrets are injected when the sandbox is
created.** So you set the secret *before* the first `sbx run`. (Network policy,
by contrast, you can change on a live sandbox — that's Step 7.)

## Set it

On your **host**:

```bash
sbx secret set-custom -g \
  --host api.themoviedb.org \
  --env TMDB_API_KEY \
  --value <your-tmdb-v4-read-access-token>
```

What this declares:

- **`--host api.themoviedb.org`** — the only host this secret may be sent to.
- **`--env TMDB_API_KEY`** — the environment variable the app will read.
- **`-g`** — set it globally, so it's injected into the sandbox you create next.

## How it works inside the sandbox

Inside the VM, `TMDB_API_KEY` won't hold your real token — it holds a
**placeholder** like `sbx-cs-8lIAfR3ovAkm7zLL`. When the app sends that
placeholder to `api.themoviedb.org` in a request **header**, the proxy swaps in
the real token before the request leaves your machine. The agent, the app, and
you only ever see the placeholder.

That "in a header" detail matters: the proxy substitutes the placeholder in
request **headers**, not in the URL. So the app must authenticate with a header
(an `Authorization: Bearer` token), not a `?api_key=` URL parameter. No need to
micromanage that now — if the app ends up using a URL parameter, Step 7 has a
one-line fix.

## Checkpoint

List your secrets on the host:

```bash
sbx secret ls
```

You should see the custom secret you just created — env var `TMDB_API_KEY`,
scoped to `api.themoviedb.org`. That confirms it's registered and ready to be
injected when you create the sandbox next.

---

Prev ← [Step 1 — Install and Log In](step-1-install-and-log-in.md) ·
Next → [Step 3 — Create the Sandbox](step-3-create-the-sandbox.md)
