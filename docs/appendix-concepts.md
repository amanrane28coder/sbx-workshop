# Appendix — Concepts & Reference

Deeper reference for the concepts the workshop uses. Read it on demand — you
don't need it to start. Everything here is drawn from the
[official Docker Sandboxes documentation](https://docs.docker.com/ai/sandboxes/).

## Isolated daemon instances: `--app-name`

Every `sbx` command in this workshop is written as:

```bash
sbx --app-name workshop <command> ...
```

[Step 1](step-1-install-and-log-in.md) explains why in workshop terms; this is the
reference.

> **The examples throughout this appendix carry `--app-name workshop`** so you can
> paste them mid-workshop. Outside the workshop, drop the flag — the commands are
> otherwise unchanged, and you almost certainly want your default daemon rather than
> one [Step 15](step-15-ship.md) tells you to wipe.

**What it does.** `sbx` resolves all of its own paths from an *application name*,
which defaults to `sandboxes`. `--app-name` overrides it, and everything path-derived
moves with it:

| What | Consequence |
|------|-------------|
| The daemon socket | `--app-name workshop` starts and talks to a **separate `sandboxd`**, running alongside your default one |
| State directory | Sandboxes, their disks, published ports, MCP registrations |
| Config directory | The network policy and its preset, the first-login marker |
| Secret store | Built-in and custom secrets alike |
| Cache | Images and other cached artifacts, re-downloaded on first use |
| Credential store | Its own keychain entry (`sandboxes-auth-workshop`, vs. `sandboxes-auth`) — so `sbx --app-name workshop login` is a **separate sign-in** |
| SSH config block | `Host *.sbx-workshop` instead of `Host *.sbx` — the CLI reference: *"named app instances use `ssh <name>.sbx-<app>`"* (see [Step 14](step-14-choose-your-harness.md)) |

Two app names are two independent installations sharing one binary. Nothing is
shared between them, and each auto-starts its own daemon on first use.

**Your login is included in that**, which surprises people: being signed in on your
default install grants the `workshop` app nothing, and vice versa. `login`, `logout`,
and the auth check all read the app-suffixed store, so the flag belongs on `sbx login`
exactly as much as on any other command. Omit it there and you refresh the wrong
install's session while the workshop's stays empty — which surfaces later as
apparently random re-login prompts.

**What it does *not* isolate.** The **host itself**. Your host Docker daemon is
shared, which is what [Step 10](step-10-attach-mcp.md) relies on — the `mcp/fetch`
container runs there, outside any of this. And while the managed SSH block is
app-scoped, both instances write into the same `~/.ssh/config` file.

**Placement.** It's a persistent flag on the root command, so it goes immediately
after `sbx`, before the subcommand — and, critically, **before any `--`**:

```bash
sbx --app-name workshop run --name now-showing -- -c   # ✅ sbx sees the flag
sbx run --name now-showing -- --app-name workshop -c   # ❌ the agent gets it
```

**Environment variable.** `--app-name` sets `DOCKER_SANDBOXES_APP_NAME`, and reads
it when the flag is absent, so these are equivalent:

```bash
sbx --app-name workshop policy ls
DOCKER_SANDBOXES_APP_NAME=workshop sbx policy ls
export DOCKER_SANDBOXES_APP_NAME=workshop && sbx policy ls   # for the whole shell
```

The export is per-shell, which is the trap: a second terminal without it silently
addresses your live daemon.

**Cleanup.** `sbx --app-name workshop reset --force` tears down that app's daemon
and every directory behind it. Use `--preserve-secrets` to keep the secret store.

**Caveats.**

- `--app-name` is **hidden**: it does not appear in `sbx --help` and is documented
  as being for development and debugging. It is not part of the supported surface,
  so treat it as a convenience for throwaway environments — which is exactly what a
  workshop is — rather than something to build a team workflow on.
- Each running app name means another `sandboxd` and its resources. Reset the ones
  you're finished with.

📖 [`sbx` CLI reference](https://docs.docker.com/reference/cli/sbx/)

## Workspace modes: direct vs clone

Your project directory is shared with the sandbox via a **filesystem
passthrough**, mounted at the **same absolute path** as on your host:

> *"Your workspace is mounted directly into the sandbox through a filesystem
> passthrough. The sandbox sees your actual host files, so changes in either
> direction are instant with no sync process involved."*

There are two modes:

- **Direct mode (default).** The host working tree is mounted straight in. The
  agent's edits, commits, and branches appear on your host **immediately** —
  there's no copy to sync. This is what makes "the agent builds; I review and
  push from my machine" work, and it's the mode this workshop assumes.
- **Clone mode (`--clone`).** The sandbox gets a standalone **clone** of your
  repo made at start. The agent's commits stay *inside* the sandbox until you
  fetch them (`git fetch sandbox-<name>`), and your host repo is available
  read-only at `/run/sandbox/source`. Use it when you want the sandbox fully
  decoupled from your host working tree, or to run several sandboxes on the same
  repo without them stepping on each other.

> Avoid putting a workspace on network-attached/remote storage (SMB/NFS,
> cloud-synced folders) — every read and write would cross the network, and
> performance suffers.

📖 [Architecture](https://docs.docker.com/ai/sandboxes/architecture/)

## Network policy presets

All outbound traffic routes through an **HTTP/HTTPS proxy on your host**, which
enforces the policy. On first run you pick a preset:

- **Open** — all outbound traffic allowed (a wildcard allow, `**`).
- **Balanced** *(recommended)* — *"Default deny, with a baseline allowlist
  covering AI provider APIs, package managers, code hosts, container registries,
  and common cloud services."*
- **Locked Down** — everything blocked, even model-provider APIs; allow each host
  explicitly.

The policy is **live-editable** — no restart needed:

```bash
sbx --app-name workshop policy allow network api.example.com     # allow a host
sbx --app-name workshop policy allow network "a.example.com,*.example.org"
sbx --app-name workshop policy allow network --sandbox <name> api.example.com
sbx --app-name workshop policy ls    # active rules
sbx --app-name workshop policy log   # what was blocked and why
sbx --app-name workshop policy init balanced   # set the preset non-interactively
```

Non-HTTP TCP (e.g. SSH) needs explicit rules; UDP and ICMP are blocked at the
network layer.

📖 [Local policy](https://docs.docker.com/ai/sandboxes/governance/local/)

## Secrets: built-in vs custom

Credentials never enter the VM — they stay on your host, and the proxy injects
them into outbound requests. *"The real credential stays on the host; the
sandbox sees only a sentinel value."*

- **Built-in services** (e.g. `github`, `anthropic`) the proxy already knows how
  to inject:

  ```bash
  # global (to this app name), all sandboxes
  sbx --app-name workshop secret set github -t "$(gh auth token)"
  # one sandbox only
  sbx --app-name workshop secret set --sandbox <name> github -t "$(gh auth token)"
  ```

  Inside the VM the env var holds a proxy-managed sentinel rather than your token —
  e.g. `GH_TOKEN=gho_sbxproxymanaged000000000000000000000`, shaped like a real token so
  tools accept it, but useless if exfiltrated.

- **Custom secrets** — your own API keys. You declare the host(s) and the env
  var; the sandbox gets a **placeholder** (like `sbx-cs-…`), and when that
  placeholder appears in a request to a declared host, the proxy swaps in the
  real value:

  ```bash
  sbx --app-name workshop secret set-custom \
    --host api.example.com \
    --env API_KEY \
    --value <secret>
  ```

  Both forms are **global by default**; `--sandbox <name>` narrows one. To change a
  custom secret later, remove it by placeholder and set it again — then recreate the
  sandbox, because the placeholder is fixed in its environment at creation:

  ```bash
  sbx --app-name workshop secret rm --placeholder sbx-cs-xxxxxxxx -f
  ```

  The placeholder is substituted in request **headers**, so send it in a header
  (e.g. `Authorization: Bearer <placeholder>`), not the URL. Custom secrets are
  injected **when the sandbox is created**, so set them before the first run.

📖 [Credentials](https://docs.docker.com/ai/sandboxes/security/credentials/)

## Publishing ports

A sandbox has its own network, so a server the agent starts isn't reachable from
your host until you **publish** its port:

```bash
sbx --app-name workshop ports <sandbox> --publish 3001:3000   # host 3001 -> 3000
sbx --app-name workshop ports <sandbox>                       # list
sbx --app-name workshop ports <sandbox> --unpublish 3001:3000
```

`--publish` creates **two** forwards, `127.0.0.1` and `[::1]`, so bind the service
**dual-stack** with `::` — then both `localhost` (which usually resolves to `::1`
first) and `127.0.0.1` reach it. `0.0.0.0` is *not* enough: it answers on
`127.0.0.1` but leaves the `::1` forward with no backend, so `localhost` fails
outright. Published mappings may need to be **re-published** after a sandbox
restart.

📖 [Usage](https://docs.docker.com/ai/sandboxes/usage/)

## Kits

A **kit** is a declarative bundle that extends a sandbox with tools, files,
network rules, and credential sources — so a team can share a reproducible setup
instead of configuring by hand. A kit is a `spec.yaml` plus any files to inject
at startup:

- **mixin** kits bolt features onto a built-in agent (Claude, Codex, …).
- **sandbox** kits define a whole agent from scratch (image, entrypoint, network,
  credentials).

A kit reference can be a local directory, a `.zip`, a `git+https://…` URL, or an
OCI registry reference. **OCI is the form you want for consuming a kit**: nothing
to clone, it pins like any other image, and it carries a signature and SLSA
provenance. Every kit in
[`docker/sbx-kits-contrib`](https://github.com/docker/sbx-kits-contrib) is
published to Docker Hub as `docker.io/sbx/<kit>-kit`.

```bash
# consuming a published kit
sbx --app-name workshop kit inspect docker.io/sbx/playwright-kit:latest
sbx --app-name workshop run <agent> --kit docker.io/sbx/playwright-kit:latest
sbx --app-name workshop kit add <sandbox> docker.io/sbx/playwright-kit:latest

# authoring your own
sbx --app-name workshop kit validate ./my-kit/         # author-time checks
sbx --app-name workshop kit pack ./my-kit/ -o kit.zip  # package as a ZIP
sbx --app-name workshop kit push ./my-kit/ <registry>/<name>:<tag>
```

Prefer a digest (`…@sha256:…`) over `:latest` for anything reproducible.

This workshop configures the network and secret by hand so you see each moving
part; a kit is how you'd package that setup for a team afterward.

📖 [Kits](https://docs.docker.com/ai/sandboxes/customize/kits/) ·
[Kit examples](https://docs.docker.com/ai/sandboxes/customize/kit-examples/)

## Glossary

- **microVM** — a lightweight virtual machine. The sandbox runs in one, giving
  hypervisor-level isolation from your host.
- **Workspace** — your project directory, shared into the sandbox via filesystem
  passthrough (like a bind mount) at the same absolute path.
- **Direct / clone mode** — whether the sandbox edits your host working tree
  directly, or works in a standalone clone.
- **Network policy** — the host-proxy rules that decide which domains the sandbox
  may reach.
- **Sentinel / placeholder** — the stand-in value (`proxy-managed`, or
  `sbx-cs-…`) the sandbox sees in place of a real credential; the proxy swaps in
  the real value on the way out.
- **Kit** — a shareable, declarative sandbox configuration (`spec.yaml` + files).
- **Application name** — the identity `sbx` resolves its socket, state, config,
  secrets, and cache from. Defaults to `sandboxes`; `--app-name workshop` selects a
  fully separate instance.

## Official documentation

- [Docker Sandboxes overview](https://docs.docker.com/ai/sandboxes/)
- [Architecture](https://docs.docker.com/ai/sandboxes/architecture/)
- [Local policy](https://docs.docker.com/ai/sandboxes/governance/local/)
- [Credentials & secrets](https://docs.docker.com/ai/sandboxes/security/credentials/)
- [Kits](https://docs.docker.com/ai/sandboxes/customize/kits/)
- [Usage](https://docs.docker.com/ai/sandboxes/usage/)
- [`sbx` CLI reference](https://docs.docker.com/reference/cli/sbx/)

---

[← Back to Step 0](step-0-concepts.md) · [Back to the README](../README.md)
