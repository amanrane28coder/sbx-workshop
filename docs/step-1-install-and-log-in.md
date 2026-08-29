# Step 1 — Install and Log In

**Goal:** install the `sbx` CLI, give the workshop its own isolated daemon,
authenticate, choose a sensible network policy, and get the pieces you'll need.
You won't write any app code yet — you're setting up the workbench.

## Install

```bash
brew install docker/tap/sbx
```

## Give the workshop its own daemon: `--app-name workshop`

Every `sbx` command in this workshop carries one extra flag, right after `sbx`:

```bash
sbx --app-name workshop <command> ...
```

**Read this once and the other fourteen steps will make sense.** `--app-name`
overrides the *application name* `sbx` uses to resolve its own storage. All of
this moves with it:

- the **daemon socket** — so `--app-name workshop` talks to a `sandboxd` of its
  own, not the one your everyday `sbx` uses,
- the **state** — sandboxes, their disks, their port publishings,
- the **config** — the network policy you pick below, and the first-login marker,
- the **secrets** — including the TMDB token you set in [Step 2](step-2-set-the-api-token-secret.md),
- the **cache**,
- and your **sign-in** — the workshop keeps its own, as the next section explains.

Without the flag, `sbx` uses the default application name `sandboxes`. So the
workshop and your real setup are two independent installations that happen to
share one binary.

**Why bother?**

- **Your day job is untouched.** The workshop turns the global network policy
  down to default-deny, sets secrets, and creates a sandbox called
  `now-showing`. If that landed in your live daemon, it would sit next to — and
  in the case of the policy, *change the behaviour of* — the sandboxes you
  actually work in. Under `workshop`, it can't: different socket, different
  state, different policy store.
- **Everyone starts from the same place.** [Step 8](step-8-open-the-network.md)
  only works if TMDB is genuinely blocked to begin with. On a live daemon you
  may have allowed it months ago, or be running a broad `**` rule, and the
  step's payoff — watching the wall come down one domain at a time — silently
  evaporates. A fresh app name guarantees a clean baseline.
- **Cleanup is one command.** When you're done,
  `sbx --app-name workshop reset --force` wipes the workshop's daemon and
  everything in it, and your everyday sandboxes don't even notice.
  [Step 15](step-15-ship.md) covers this.

> **If you'd rather not type it 100 times**, export the environment variable the
> flag sets and drop `--app-name workshop` from every command in these docs:
>
> ```bash
> export DOCKER_SANDBOXES_APP_NAME=workshop
> ```
>
> It's exactly equivalent. The catch is that it's per-shell: open a second
> terminal — which [Step 7](step-7-forward-the-port.md) onward has you do, since
> the agent occupies the first one — and you're back on your live daemon without
> any warning. The docs spell the flag out for that reason. If you take the
> shortcut, export it in every terminal you use.

> **`--app-name` is a hidden flag.** It won't show up in `sbx --help`; it's
> documented as being for development and debugging. It works, and isolating a
> throwaway environment is exactly what it's for, but don't be surprised by its
> absence from the help output.

## Log in

```bash
sbx --app-name workshop login
```

**Yes, the flag goes on `login` too** — and this is the one command where leaving
it off is easiest to rationalise and most confusing to debug. Credentials are
app-scoped like everything else: the `workshop` app stores its sign-in under its own
keychain entry, separate from the one your everyday `sbx` uses. So expect a real
sign-in here, with the browser flow, even if you were already signed in to `sbx`
five minutes ago. That's not a bug and it isn't asking you to log in twice for no
reason — it's the same isolation that keeps the workshop's secrets and policy off
your live daemon, applied to your session.

Log in *without* the flag and you'd refresh the credentials of your real install
while leaving the workshop's still empty — then every later step would prompt you to
sign in again, seemingly at random.

If you're prompted to choose a **network policy** at any point here, pick
**Balanced** — the next section explains why.

## Pick the network policy

The **network policy** is app-name-scoped, so the `workshop` app has none yet.
`sbx` prompts you for one the first time a command needs it — that's the
`sbx --app-name workshop policy ls` in the checkpoint below, or the
`sbx --app-name workshop create` in [Step 3](step-3-create-the-sandbox.md),
whichever you reach first.

When it asks, choose **Balanced**: it allows common developer services (GitHub,
the npm registry, Docker Hub) and denies everything else. That default-deny is
the whole point — later you'll open exactly the domains this app needs, and
nothing more.

You can also set it up front and skip the prompt entirely:

```bash
sbx --app-name workshop policy init balanced
```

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
sbx --app-name workshop version      # prints a version
sbx --app-name workshop policy ls    # the active network rules
```

If you haven't been prompted for a network policy yet, `policy ls` is where it
happens — choose **Balanced**.

`policy ls` is the "before" picture, and worth a look now: you should see the
Balanced baseline allowlist (AI provider APIs, package managers, code hosts, container
registries) and nothing of your own. TMDB is *not* in there — that's why the app will
come up in an error state in Step 7, and what you'll fix, one domain at a time, in
[Step 8](step-8-open-the-network.md). Come back and run it again then to see the
difference.

> **If you see a wildcard `**` allow rule**, you picked **Open** at the prompt rather
> than Balanced, and there's no wall for Step 8 to knock down. Drop it to get back to
> default-deny:
>
> ```bash
> sbx --app-name workshop policy rm network --resource "**"
> ```

> **Seeing rules you recognise from your own work?** Then the flag didn't take, and
> you're looking at your live daemon. Check that `--app-name workshop` comes
> immediately after `sbx`, before the subcommand. A missing flag fails silently, by
> doing the right thing to the wrong daemon.

You have `sbx` installed, an isolated `workshop` daemon, the Balanced policy chosen,
a TMDB v4 token in hand, and the workshop checked out. Next, lock that token away
as a secret.

---

Prev ← [Step 0 — The Big Picture](step-0-concepts.md) ·
Next → [Step 2 — Set the API Token as a Secret](step-2-set-the-api-token-secret.md)
