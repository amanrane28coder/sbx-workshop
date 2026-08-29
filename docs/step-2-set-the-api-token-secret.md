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
by contrast, you can change on a live sandbox — that's Step 8.)

## Set it

On your **host**:

```bash
sbx --app-name workshop secret set-custom \
  --host api.themoviedb.org \
  --env TMDB_API_KEY \
  --value <your-tmdb-v4-read-access-token>
```

What this declares:

- **`--host api.themoviedb.org`** — the only host this secret may be sent to.
- **`--env TMDB_API_KEY`** — the environment variable the app will read.
- **No scope flag needed** — custom secrets are global by default, so this one is
  injected into the sandbox you create next. (`--sandbox <name>` narrows a secret
  to one sandbox if you ever want that.)
- **`--app-name workshop`** — "global" here means global to the isolated `workshop`
  app from [Step 1](step-1-install-and-log-in.md), not to your machine. Your real
  sbx installation never sees this token, and won't list it under `sbx secret ls`.

Check it landed with `sbx --app-name workshop secret ls`. The `SECRET` column shows
the value masked —
worth a glance, because **which** TMDB token you pasted matters (see below).

## How it works inside the sandbox

Inside the VM, `TMDB_API_KEY` won't hold your real token — it holds a
**placeholder** like `sbx-cs-8lIAfR3ovAkm7zLL`. When the app sends that
placeholder to `api.themoviedb.org` in a request **header**, the proxy swaps in
the real token before the request leaves your machine. The agent, the app, and
you only ever see the placeholder.

That "in a header" detail matters: the proxy substitutes the placeholder in
request **headers**, not in the URL. So the app must authenticate with a header
(an `Authorization: Bearer` token), not a `?api_key=` URL parameter. No need to
micromanage that now — if the app ends up using a URL parameter, Step 8 has a
one-line fix.

> **Use the v4 token, not the v3 API key.** TMDB's API settings page offers both,
> and they are not interchangeable here. The **v4 API Read Access Token** is a long
> JWT beginning `eyJ`, and it travels in an `Authorization: Bearer` header — which is
> exactly where the proxy does its substitution. The **v3 API key** is a short hex
> string and can *only* be passed as a `?api_key=` URL parameter, which the proxy
> never rewrites. Paste the v3 key here and TMDB will answer `401` with
> `"Invalid API key"` no matter how the app is wired, and no amount of switching to a
> Bearer header will save it. `sbx --app-name workshop secret ls` is the quick check:
> the masked value should start `eyJ`, not hex digits.

## Checkpoint

List your secrets on the host:

```bash
sbx --app-name workshop secret ls
```

You should see the custom secret you just created — env var `TMDB_API_KEY`,
scoped to `api.themoviedb.org`, with a `sbx-cs-…` placeholder. That confirms it's
registered and ready to be injected when you create the sandbox next.

> **If you need to change it later** (wrong token pasted, key rotated), remove it by
> placeholder and set it again:
>
> ```bash
> sbx --app-name workshop secret rm --placeholder sbx-cs-xxxxxxxx -f
> sbx --app-name workshop secret set-custom \
>   --host api.themoviedb.org --env TMDB_API_KEY --value <new-token>
> ```
>
> One catch, and it follows from the timing rule above: a **running** sandbox keeps the
> placeholder it was given at creation. A new secret gets a *new* placeholder, which the
> running sandbox knows nothing about — so the app keeps sending the old one and gets
> `401`. After changing a secret, recreate the sandbox
> (`sbx --app-name workshop rm now-showing`, then the `sbx --app-name workshop create`
> from Step 3 — the flag on both, or you'd recreate it on the wrong daemon, where this
> secret doesn't exist). Your workspace is on the host, so the app survives.

---

Prev ← [Step 1 — Install and Log In](step-1-install-and-log-in.md) ·
Next → [Step 3 — Create the Sandbox](step-3-create-the-sandbox.md)
