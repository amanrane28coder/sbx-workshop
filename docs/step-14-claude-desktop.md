# Step 14 — Drive the Sandbox from Claude Desktop (optional)

**Goal:** open the *same* sandbox workspace in the **Claude Desktop** app over SSH, so
you can work in a GUI instead of a terminal — and understand what you trade for it.

This step is optional. Everything you've built so far came from the terminal loop, and
that loop is the point of the workshop. This is about knowing the alternative exists.

## Read this before you set it up

> **This weakens the isolation you proved in [Step 4](step-4-prove-isolation.md).** From
> the official docs: *"Connecting Claude Desktop to a sandbox over SSH transmits Anthropic
> credentials into the Claude Code process within the sandbox, reducing isolation
> guarantees."*
>
> Up to now your credentials never entered the VM — that was the whole point of
> [Step 2](step-2-set-the-api-token-secret.md), and you verified it. Connecting Desktop
> this way puts Anthropic credentials inside. The microVM boundary, the mount table, and
> the network policy all still hold; the credential boundary is the one you're relaxing.
> That may be a fine trade for your own project. It's worth making on purpose rather than
> by accident.

## 14.1 Enable SSH access

On your **host**:

```bash
sbx --app-name workshop setup ssh
```

This writes an `~/.ssh/config` block (and `known_hosts`) so
`ssh <name>.sbx-workshop` resolves to your sandbox. It's **idempotent** — re-run it
any time. Note what it *doesn't* do:

- **No SSH key is involved.** Authentication rides on the daemon's Unix socket (an OS
  user boundary) plus your active Docker login. There's no key to manage or leak.
- **No SSH server runs inside the sandbox.** The config uses a `ProxyCommand` that relays
  through a local socket, so you're not exposing a network service.

**Read the hostname out of the output — don't assume it.** Run under
`--app-name workshop`, it reports the suffixed form:

```
Access       *.sbx-workshop -> sandboxd.sock (no port · login-gated)

Terminal     ssh <sandboxname>.sbx-workshop
File access  sftp <sandboxname>.sbx-workshop
Copy files   scp myfile.txt <sandboxname>.sbx-workshop:/path/to/workspace/
```

> **The `-workshop` suffix is `--app-name` showing through.** The CLI reference puts
> it plainly: *"so `ssh <name>.sbx` connects with no prompts. Named app instances use
> `ssh <name>.sbx-<app>` instead."* The suffix exists so two instances can't write
> overlapping `Host *.sbx` patterns into one `~/.ssh/config`, where `ssh` would take
> whichever it matched first.
>
> The consequence to watch for: run `setup ssh` **without** the flag and you'll get
> the unsuffixed `*.sbx` — correct, but for your *default* daemon, which has never
> heard of `now-showing`. If the `Access` line says `*.sbx` rather than
> `*.sbx-workshop`, the flag didn't take; re-run it with the flag and use the
> hostnames it prints.

> **On Windows**, Claude Desktop's SSH connection needs **Git installed with `sh.exe` on
> your `PATH`** — the `ProxyCommand` is a shell command.

## 14.2 Verify SSH before touching the app

Always check the plumbing from a terminal first — it's much easier to diagnose here than
inside a GUI:

```bash
ssh now-showing.sbx-workshop -- 'echo SSH_OK; pwd'
```

You should see `SSH_OK`. You'll also see something surprising:

```
/home/agent/workspace
```

**That is not your project.** It's an empty default home directory. Your repository is
bind-mounted at **the same absolute path it has on your host** — so on macOS something
like `/Users/you/src/sbx-workshop`, and it's a real git repo:

```bash
ssh now-showing.sbx-workshop -- 'cd <your-host-path-to-the-repo> && pwd && git branch --show-current'
```

Remember that path. Picking the wrong folder in the next step is the most likely way this
goes wrong: `~/workspace` looks plausible and is completely empty.

## 14.3 Add the connection in Claude Desktop

In the Claude Desktop app:

1. Open the **environment drop-down** *before* starting a session and select
   **+ Add SSH connection**.
2. Give the connection a name, and enter the sandbox hostname in **SSH Host** —
   exactly as `setup ssh` printed it: `now-showing.sbx-workshop`
3. Leave **SSH Port** and **Identity File** **empty** — the managed SSH config from 14.1
   supplies both.
4. Select the connection from the environment drop-down, then use the **remote folder
   picker** to choose your **mounted workspace** — the host-matching absolute path from
   14.2, *not* `/home/agent/workspace`.

## 14.4 Confirm it's the same sandbox, not a copy

This is the part worth internalising: Desktop is a different *window onto the same
sandbox*, not a second environment. Ask it to make a small change — add a comment to any
source file it likes; the agent chose your file layout back in Step 6, so let it pick —
then check on your **host**:

```bash
git status --short
```

The edit is already there. Same bind mount, same workspace, same running Redis, same
network policy. If your dev server is still up, the change hot-reloads at
<http://localhost:3001> exactly as it did when you drove from the terminal.

## Two limitations worth knowing

- **SSH doesn't forward your client environment variables** into the sandbox. Anything the
  agent needs must be set inside the sandbox (or injected as a secret, as in Step 2).
- **Port forwarding over SSH only reaches loopback inside the sandbox** (`localhost`,
  `127.0.0.0/8`, `::1`). For browser access, keep using `sbx --app-name workshop ports`
  ([Step 7](step-7-forward-the-port.md)) — it's the supported path.

## If the connection drops

SSH connections stop working when your authentication token expires. Re-establish it from
your host:

```bash
sbx --app-name workshop run --name now-showing
```

## Checkpoint

- [ ] `sbx --app-name workshop setup ssh` reports SSH enabled and signed in.
- [ ] `ssh now-showing.sbx-workshop -- 'echo SSH_OK'` prints `SSH_OK` (use the
      hostname `setup ssh` printed).
- [ ] In Claude Desktop, the SSH connection opens your **mounted workspace** — you can see
      `src/`, `docs/`, and `package.json`, not an empty directory.
- [ ] A change made from Desktop shows up in `git status` on your host.
- [ ] You can state what this setup gives up relative to Step 4.

---

Prev ← [Step 13 — GUI Tests via Playwright Kit](step-13-gui-tests-playwright.md) ·
Next → [Step 15 — Ship & Wrap-Up](step-15-ship.md)
