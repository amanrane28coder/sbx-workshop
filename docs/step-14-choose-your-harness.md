# Step 14 — Choose Your Harness (optional)

**Goal:** point a *different* agent harness at the sandbox you've been building in all
day, and see the same workspace, the same Redis, the same policy — from a GUI instead of
a terminal.

This step is optional. Everything so far came from the terminal loop that
`sbx run` gives you, and that loop is the point of the workshop. This step is about a
different point: **the sandbox is not a Claude Code appliance.** It's a Linux machine
with your workspace bind-mounted, a Docker daemon, a network policy — and an SSH door.
Whatever you drive it with is your choice, and you can change your mind without
rebuilding anything.

We'll use **[T3 Code](https://github.com/pingdotgg/t3code)** for this. It's MIT-licensed
and open source, it runs as a desktop app, a web app, and on your phone, and it's a
*control surface* rather than an agent of its own: it drives whichever agent CLI is
installed on the machine you connect to — Claude Code, Codex, Cursor, Grok, OpenCode.
That last part is what makes it interesting here. The agent still runs **inside** the
sandbox, logged in with the credentials you set up back in
[Step 3](step-3-create-the-sandbox.md); T3 Code is just a nicer window onto it.

> **Why not Claude Desktop?** You can do that too — it's documented, and 14.7 lists it
> alongside VS Code, Cursor, and ChatGPT. But it comes with a caveat the official docs
> state outright: *"Connecting Claude Desktop to a sandbox over SSH transmits Anthropic
> credentials into the Claude Code process within the sandbox, reducing isolation
> guarantees."* That's a fine trade for your own project, but it's one you should make on
> purpose. The T3 Code path carries no equivalent warning, because it doesn't push host
> credentials in — it starts the agent that's already there.

## What SSH into a sandbox actually is

Worth reading before you set anything up, because it's less than you'd assume:

- **No SSH key is involved.** Authentication rides on the daemon's Unix socket (an OS
  user boundary) plus your active Docker login. There's no key to manage or leak, and the
  host key is verified on every connection.
- **No SSH server runs inside the sandbox.** SSH terminates at the daemon, which relays
  through a local socket. You are not exposing a network service.
- **Your host username is never sent.** The daemon connects as the image's default user,
  `agent`.

So the microVM boundary, the mount table, and the network policy you proved in
[Step 4](step-4-prove-isolation.md) all still hold. The thing you're adding is a second
door onto the same room.

---

## 14.1 Add the `t3code` kit

T3 Code bootstraps a small server (`t3`) on the machine you connect to. On Linux that
server has to compile `node-pty` from source — it ships prebuilt binaries for macOS and
Windows only — and a stock sandbox has no C++ toolchain. Skip this and the symptom is
maximally unhelpful: the connection just never becomes ready.

Same read-before-you-run habit as [Step 13](step-13-gui-tests-playwright.md):

```bash
sbx --app-name workshop kit inspect docker.io/sbx/t3code-kit:latest
```

You'll see a **mixin** — it adds capability to the agent you already have rather than
replacing it — that installs `g++`, `make`, and `python3`, then installs the `t3` npm
package globally, and allowlists `registry.npmjs.org` plus the Ubuntu apt hosts needed to
do it. That's its complete outbound contract.

Apply it to the sandbox — sandbox name first, then the kit:

```bash
sbx --app-name workshop kit add now-showing docker.io/sbx/t3code-kit:latest
```

> **This recreates the container again**, appending `t3code` to the kit list that already
> has `playwright` on it. As in Step 13, your work comes with it — packages, Docker
> images, the Redis and its favorites, the agent's session history, and of course the
> bind-mounted workspace. **Running processes don't survive**, so the dev server stops
> again.

Restart it, since you'll want something to look at in 14.6:

```bash
sbx --app-name workshop run --name now-showing
```

```
Start the dev server on port 3000.
```

Re-publish the port on the host if it isn't still mapped:

```bash
sbx --app-name workshop ports now-showing --publish 3001:3000
```

> **You could install the toolchain by hand instead** —
> `sbx --app-name workshop exec now-showing sudo apt-get install -y g++ make python3` —
> but it evaporates the next time anything recreates the container, which by now you know
> happens more often than you'd guess. That's the argument for kits in one sentence.

---

## 14.2 Enable SSH access

On your **host**:

```bash
sbx --app-name workshop setup ssh
```

This writes a managed block into `~/.ssh/config` (and `known_hosts`) so
`ssh <name>.sbx-workshop` resolves to your sandbox. It's **idempotent** — re-run it any
time.

**Read the hostname out of the output — don't assume it.** Run under
`--app-name workshop`, it reports the suffixed form:

```
Access       *.sbx-workshop -> sandboxd.sock (no port · login-gated)

Terminal     ssh <sandboxname>.sbx-workshop
File access  sftp <sandboxname>.sbx-workshop
Copy files   scp myfile.txt <sandboxname>.sbx-workshop:/path/to/workspace/
```

> **The `-workshop` suffix is `--app-name` showing through.** The CLI reference puts it
> plainly: *"so `ssh <name>.sbx` connects with no prompts. Named app instances use
> `ssh <name>.sbx-<app>` instead."* The suffix exists so two instances can't write
> overlapping `Host *.sbx` patterns into one `~/.ssh/config`, where `ssh` would take
> whichever it matched first.
>
> The consequence to watch for: run `setup ssh` **without** the flag and you'll get the
> unsuffixed `*.sbx` — correct, but for your *default* daemon, which has never heard of
> `now-showing`. If the `Access` line says `*.sbx` rather than `*.sbx-workshop`, the flag
> didn't take; re-run it with the flag and use the hostnames it prints.

---

## 14.3 Verify SSH — and `t3` — before touching the GUI

Always check the plumbing from a terminal first. It's far easier to diagnose here than
inside an app that only tells you "connecting…".

```bash
ssh now-showing.sbx-workshop -- 'echo SSH_OK; t3 --version; pwd'
```

You should see `SSH_OK`, a version number from `t3` (that's the kit having done its job),
and then something surprising:

```
/home/agent/workspace
```

**That is not your project.** It's an empty default home directory. Your repository is
bind-mounted at **the same absolute path it has on your host** — so on macOS something
like `/Users/you/src/sbx-workshop` — and it's a real git repo:

```bash
ssh now-showing.sbx-workshop -- 'cd <your-host-path-to-the-repo> && pwd && git branch --show-current'
```

Remember that path. Picking the wrong folder in 14.5 is the most likely way this goes
wrong: `~/workspace` looks plausible and is completely empty.

---

## 14.4 Install T3 Code on your host

Pick whichever fits your machine:

```bash
brew install --cask t3-code          # macOS
winget install T3Tools.T3Code        # Windows
yay -S t3code-bin                    # Arch
npx t3@latest                        # anywhere with Node.js 22.16+/23.11+/24.10+
```

The `npx` form starts the backend plus a local web UI with nothing installed, which is
the quickest way to try this without committing to an app.

> **On Windows**, the SSH connection needs **Git installed with `sh.exe` on your `PATH`**
> — the `ProxyCommand` from 14.2 is a shell command. Add Git's `bin` directory (typically
> `C:\Program Files\Git\bin`) if it isn't there.

---

## 14.5 Add the sandbox as an SSH environment

In T3 Code:

1. Go to **Settings → Connections → SSH** and add a connection.
2. **Host:** the hostname `setup ssh` printed — `now-showing.sbx-workshop`.
3. **Username:** `agent`. The daemon connects as the image's default user; if the form
   pre-fills your host username, replace it.
4. Leave port and identity file **empty** — the managed config from 14.2 supplies both.
5. Create a project against that connection and pick your **mounted workspace** — the
   host-matching absolute path from 14.3, *not* `/home/agent/workspace`.

The first connection installs the T3 server. Because the kit pre-installed `t3` at build
time, this is just "start an already-present binary" rather than a live npm install and a
from-source `node-pty` build during the connection attempt. That difference is the entire
reason 14.1 exists.

---

## 14.6 Confirm it's the same sandbox, not a copy

This is the part worth internalising: T3 Code is a different *window onto the same
sandbox*, not a second environment. Ask it to make a small change — add a comment to any
source file it likes; the agent chose your file layout back in
[Step 6](step-6-scaffold-the-app.md), so let it pick — then check on your **host**:

```bash
git status --short
```

The edit is already there. Same bind mount, same workspace, same running Redis, same
network policy, same Playwright browsers. With the dev server up, the change hot-reloads
at <http://localhost:3001> exactly as it did when you drove from the terminal.

Then go the other way: attach the terminal again with
`sbx --app-name workshop run --name now-showing` and you're in the same sandbox from the
other door. Nothing about the environment belongs to either harness.

---

## 14.7 The rest of the field

The plumbing you set up in 14.2 isn't T3-specific — it's one `setup ssh` and a hostname.
The same sandbox is documented as working with **VS Code**, **Cursor**, **Claude
Desktop**, and **ChatGPT**, and each is the same two facts: enable SSH, open the
host-matching workspace path.

What differs is what each one puts *inside* the VM. Claude Desktop carries the credential
caveat quoted at the top of this step. T3 Code drives the agent already installed there.
VS Code and Cursor bring their own remote servers. Choose knowing which of those you're
signing up for — that's the whole skill this step is teaching.

## Two limitations worth knowing

- **SSH doesn't forward your client environment variables** into the sandbox. Anything
  the agent needs must be set inside the sandbox, or injected as a secret, as in
  [Step 2](step-2-set-the-api-token-secret.md).
- **Port forwarding over SSH only reaches loopback inside the sandbox** (`localhost`,
  `127.0.0.0/8`, `::1`). For browser access, keep using
  `sbx --app-name workshop ports` ([Step 7](step-7-forward-the-port.md)) — it's the
  supported path.

## If it doesn't connect

**The connection drops after a while.** SSH access is tied to your `sbx` login, so it
stops working when that token expires. Re-establish it from your host:

```bash
sbx --app-name workshop run --name now-showing
```

**The server never becomes ready.** Almost always a missing toolchain or a full disk.
Reproduce the install outside T3 Code, where you can read the error:

```bash
sbx --app-name workshop exec now-showing sh -lc \
  'rm -rf /tmp/t3probe && mkdir -p /tmp/t3probe && cd /tmp/t3probe \
   && npm init -y >/dev/null && npm install t3@latest 2>&1 | tail -40'

sbx --app-name workshop exec now-showing df -h /
```

If that fails on a compiler error, 14.1 didn't take — re-run the `kit add`.

---

## Checkpoint

- [ ] `sbx --app-name workshop kit add now-showing docker.io/sbx/t3code-kit:latest`
      completed, and `ssh now-showing.sbx-workshop -- 't3 --version'` prints a version.
- [ ] `ssh now-showing.sbx-workshop -- 'echo SSH_OK'` prints `SSH_OK` (use the hostname
      `setup ssh` printed).
- [ ] In T3 Code, the SSH connection opens your **mounted workspace** — you can see
      `src/`, `docs/`, and `package.json`, not an empty directory.
- [ ] A change made from T3 Code shows up in `git status` on your host.
- [ ] You can say what each harness puts inside the VM, and why that's the thing to
      compare.

---

Prev ← [Step 13 — GUI Tests via Playwright Kit](step-13-gui-tests-playwright.md) ·
Next → [Step 15 — Ship & Wrap-Up](step-15-ship.md)
