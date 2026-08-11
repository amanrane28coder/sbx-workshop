# Step 1 — Install and Log In

**Goal:** install the `sbx` CLI, authenticate, choose a sensible network policy,
and get the pieces you'll need. You won't write any app code yet — you're
setting up the workbench.

## Install and log in

```bash
brew install docker/tap/sbx
sbx login
```

On first login, `sbx` asks for a default **network policy**. Choose
**Balanced**: it allows common developer services (GitHub, the npm registry,
Docker Hub) and denies everything else. That default-deny is the whole point —
later you'll open exactly the domains this app needs, and nothing more.

## Get a TMDB token (you'll use it in Step 2)

The app you're about to build reads live data from
[TMDB](https://www.themoviedb.org/). Grab a free token now:

1. Create an account at <https://www.themoviedb.org/signup>.
2. Go to **Settings → API** and request access on the **Developer** plan (free).
3. Copy your **API Read Access Token (v4 auth)** — the long token string, which starts
   `eyJ`. That's what the app will authenticate with.

> **Not the "API Key (v3 auth)".** The same page lists both, with the short hex v3 key
> first. Only the v4 token works in this workshop: a v3 key can only be sent as a
> `?api_key=` URL parameter, and the sandbox proxy only substitutes secrets in request
> *headers* — so a v3 key produces a `401` that nothing downstream can fix.
> [Step 2](step-2-set-the-api-token-secret.md) covers the why.

## Get the workshop

Clone this repository and open it. It contains the steps you're reading; you'll
build the **Now Showing** app *inside it*, guided by the agent, as you go.

```bash
git clone <this-repo-url> sbx-workshop
cd sbx-workshop
```

## Checkpoint

```bash
sbx version   # prints a version
```

You have `sbx` installed, the Balanced policy chosen, a TMDB v4 token in hand,
and the workshop checked out. Next, lock that token away as a secret.

---

Prev ← [Step 0 — The Big Picture](step-0-concepts.md) ·
Next → [Step 2 — Set the API Token as a Secret](step-2-set-the-api-token-secret.md)
