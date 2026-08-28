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

1. Create an account at <https://www.themoviedb.org/signup> and verify the email.
2. Go to **Settings → API** and request access on the **Developer** plan (free).
3. Answer the intended-use question with **"This is for my own personal use only"** —
   a workshop exercise isn't commercial use.
4. Fill in the **Developer Plan** form (field guide below), tick the terms checkbox,
   and submit.
5. Copy your **API Read Access Token (v4 auth)** — shown on the API settings page as
   soon as the form is accepted. It's the long token string starting `eyJ`. That's what
   the app will authenticate with.

> **Do this before the workshop, not during it.** The form is longer than you'd expect
> and it asks for real contact details — full name, postal address, city, state, zip,
> country, and a phone number — on top of the email verification. Budget 5–10 minutes.
> If you're running this for a group, put "have your TMDB v4 token in hand" in the
> joining instructions; it's the one prerequisite that can't be hurried on the day.

**Filling in the Developer Plan form:**

| Field | What works |
|-------|------------|
| Type of Use | **Website** |
| Application Name | Anything — e.g. `Now Showing workshop` |
| Application URL | `http://localhost` — the app only ever runs locally. The field is required, so it can't be left blank |
| Application Summary | A real sentence; short answers like *"Just for testing"* are rejected. E.g. *"I will use this API for learning purposes in the context of running a coding workshop."* |
| Contact Info | First/last name, address, city, state, zip, country, phone — all required |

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
sbx version      # prints a version
sbx policy ls    # the active network rules
```

`sbx policy ls` is the "before" picture, and worth a look now: you should see the
Balanced baseline allowlist (AI provider APIs, package managers, code hosts, container
registries) and nothing of your own. TMDB is *not* in there — that's why the app will
come up in an error state in Step 7, and what you'll fix, one domain at a time, in
[Step 8](step-8-open-the-network.md). Come back and run it again then to see the
difference.

> **If you see a wildcard `**` allow rule**, you picked **Open** at login rather than
> Balanced, and there's no wall for Step 8 to knock down. Drop it to get back to
> default-deny:
>
> ```bash
> sbx policy rm network --resource "**"
> ```

You have `sbx` installed, the Balanced policy chosen, a TMDB v4 token in hand,
and the workshop checked out. Next, lock that token away as a secret.

---

Prev ← [Step 0 — The Big Picture](step-0-concepts.md) ·
Next → [Step 2 — Set the API Token as a Secret](step-2-set-the-api-token-secret.md)
