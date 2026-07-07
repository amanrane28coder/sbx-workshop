# Let the Agent Cook 🧑‍🍳

### Building Real Apps Inside a Docker Sandbox

> A hands-on workshop. Presented at **ContainerDays Hamburg 2026**.

Giving a coding agent free rein is terrifying on your laptop and liberating
inside a sandbox. In this hands-on workshop you'll let an agent run wild —
install packages, spin up servers, rebuild from scratch — inside an isolated
microVM that can never touch your host.

You'll build and ship a real Next.js app end to end, **from an empty project**,
by prompting the agent: give it a role with a skill, open the network policy
domain by domain, hand it a secret that never enters the VM, forward a port to
see it live, steer it in a tight feedback loop, and ship from your machine.

**The app is just the vehicle; the workflow is the point.** Bring a laptop and
leave knowing how to build anything with an agent — safely, and fast.

> Based on the blog post
> [*Building a Real App Inside a Docker Sandbox*](https://mdelapenya.xyz/posts/2026-04-14-building-a-real-app-inside-a-docker-sandbox/),
> and inspired in shape by
> [testcontainers/workshop-go](https://github.com/testcontainers/workshop-go).

---

## What you'll build

**Now Showing** — a small [Next.js](https://nextjs.org/) + TypeScript dashboard
that shows the movies trending on [TMDB](https://www.themoviedb.org/) this week.
You don't clone it; **you build it from scratch by prompting the agent**. It's
deliberately minimal, but real enough to exercise every part of the sandbox
workflow:

- it calls an **external API** → you'll meet the **network policy**,
- that API is **token-gated** → you'll inject a **custom secret** that never
  enters the sandbox,
- it runs a **dev server** → you'll use **port forwarding** to see it,
- it grows a **stateful feature** (favorites) → you'll run **Redis** on the
  sandbox's own Docker daemon and test it with **Testcontainers**, and
- it has an obvious **backlog** → you'll **iterate** with the agent and ship.

## What you'll learn

- How a Docker Sandbox isolates a coding agent (a microVM with its own daemon,
  filesystem, and network) so it can run autonomously without touching your host.
- How to govern the agent's network access **domain by domain** with `sbx policy`.
- How to hand the agent a **secret** that stays on your host and never enters the
  VM, with `sbx secret set-custom`.
- How to give the agent a **role** with a skill so it works like a product owner,
  not a code vending machine.
- How to **forward a port** and get real-time visual feedback in your browser.
- How to run **real backing services** (Redis) and **integration tests**
  (Testcontainers) on the sandbox's own Docker daemon — no host setup.
- The **feedback loop** that makes agent-assisted development precise: prompt →
  watch → check → steer → ship.

## Prerequisites

- macOS ARM with [Homebrew](https://brew.sh/) and Docker.
- A free [TMDB](https://www.themoviedb.org/signup) account and a v4 **API Read
  Access Token** (Step 1 walks you through it).
- A GitHub account, for the ship step.
- Comfort with the terminal. You do **not** need to be a Next.js expert — the
  agent writes the code; you drive.

## The workshop

Work through the steps in order. Each is self-contained, builds on the last, and
ends at a state you can verify. The prompts you give the agent are in each step.

| # | Step | What you'll do |
|---|------|----------------|
| 0 | [The Big Picture](docs/step-0-concepts.md) | The microVM mental model and a one-screen map of the pillars |
| 1 | [Install and Log In](docs/step-1-install-and-log-in.md) | Install `sbx`, log in, pick Balanced, get a TMDB token |
| 2 | [Set the API Token as a Secret](docs/step-2-set-the-api-token-secret.md) | `sbx secret set-custom` — the token never enters the VM |
| 3 | [Create the Sandbox](docs/step-3-create-the-sandbox.md) | `sbx create` a microVM with the agent attached |
| 4 | [Establish the Foundation](docs/step-4-establish-the-foundation.md) | Give the agent a product-owner role via a skill |
| 5 | [Scaffold the App](docs/step-5-scaffold-the-app.md) | One prompt builds the Next.js + TS app |
| 6 | [Forward the Port](docs/step-6-forward-the-port.md) | See the app in your host browser |
| 7 | [Open the Network](docs/step-7-open-the-network.md) | Allow TMDB's domains, one at a time — the movies appear |
| 8 | [Iterate](docs/step-8-iterate.md) | Prompt, watch, check, steer — and branch mode |
| 9 | [Add Favorites with Redis](docs/step-9-add-favorites-redis.md) | Run Redis via the sandbox's own Docker daemon; persist state |
| 10 | [Integration Tests with Testcontainers](docs/step-10-integration-tests-testcontainers.md) | Test against real, ephemeral Redis — reliable, isolated |
| 11 | [Ship & Wrap-Up](docs/step-11-ship.md) | Commit from your host; pause and resume; what made it work |

**Reference:** [Appendix — Concepts & Reference](docs/appendix-concepts.md) —
workspace clone mode, kits, network presets, secrets, and links to the official
docs. Read it on demand; you don't need it to start.

## How this repo is organized

- **`main`** — the workshop itself: just this README and the `docs/` steps. This
  is all you need to run the workshop; the agent generates the app as you go.
- **`solutions`** — the finished **Now Showing** implementation *plus* the docs,
  as a reference. If your agent goes sideways, compare against this branch. It's
  maintained as the source of truth; doc changes are backported to `main`.

## Credits

Created by [Manuel de la Peña](https://mdelapenya.xyz/). Built — fittingly —
inside a Docker Sandbox. Licensed under [MIT](LICENSE).
