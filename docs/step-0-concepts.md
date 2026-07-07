# Step 0 — The Big Picture

One screen before the hands-on. This is just the map — you'll meet each mechanic
at the moment it matters, in the step that needs it.

## What a Docker Sandbox is

An isolated environment for a coding agent, running in a **microVM** — a real
virtual machine, not a container:

> *"Each sandbox gets its own Docker daemon, filesystem, and network — the agent
> can build containers, install packages, and modify files without touching your
> host system."*
> — [Docker Sandboxes docs](https://docs.docker.com/ai/sandboxes/)

The mental model in one line: **on your host you don't want the agent doing
whatever it wants; in a sandbox you want it doing whatever it needs.**
Hypervisor-level isolation is what makes that safe.

## The pillars — and where you'll use them

| Pillar | In one line | You'll use it in |
|--------|-------------|------------------|
| **Workspace** | Your project is shared with the sandbox via filesystem passthrough, so the agent's edits appear on your host instantly. | [Step 3](step-3-create-the-sandbox.md) |
| **Secrets** | API keys stay on your host and are injected into outbound requests — they never enter the VM. | [Step 2](step-2-set-the-api-token-secret.md) |
| **Network policy** | Outbound traffic is default-denied and opened one domain at a time. | [Step 7](step-7-open-the-network.md) |
| **Port forwarding** | The sandbox has its own network, so you publish a port to see a server in your browser. | [Step 6](step-6-forward-the-port.md) |
| **Own Docker daemon** | The sandbox runs its own Docker, so the agent can start real services (Redis) and tests inside it — no host Docker involved. | [Steps 9–10](step-9-add-favorites-redis.md) |
| **Kits** | Declarative bundles that package a sandbox setup to share with a team. | [Appendix](appendix-concepts.md) |

Each step explains its pillar in depth when you hit it — that's the point of a
hands-on workshop. Want the reference now (workspace *clone* mode, kits, the full
policy presets, links to the official docs)? It's all in the
**[Appendix — Concepts & Reference](appendix-concepts.md)**.

---

Next → [Step 1 — Install and Log In](step-1-install-and-log-in.md)
