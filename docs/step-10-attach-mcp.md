# Step 10 — Attach a Fetch MCP Server

The app fetches TMDB data directly — network calls out of the sandbox, governed by the
policy you opened in Step 8. MCP gives the agent a different kind of tool access:
instead of opening another domain in the sandbox's network policy, you register a
**host-side** tool that the agent calls through a controlled channel.

This step registers `mcp/fetch` from Docker's MCP catalog — a real Docker image that
fetches any URL and returns its content as markdown — and attaches it to the running
sandbox. You'll then use it to enrich the app with Wikipedia summaries for each movie.

---

## How `sbx mcp` works

MCP servers registered with `sbx mcp` run **on the host**, not inside the sandbox. You
can see this for yourself once you've loaded one: the `mcp/fetch` image shows up in
`docker images` on your **host**, and is nowhere to be found in the sandbox's own
daemon (`sbx --app-name workshop exec now-showing docker images`).

There are two hops, and only one of them is yours to govern:

1. **agent → gateway**, inside the sandbox. This *is* subject to the policy, and it's
   allowed for you — `policy log` lists `mcp-gateway.docker.internal` as a
   `<daemon-managed alias>`.
2. **gateway → the internet**, from your host. This is ordinary host traffic; the
   sandbox's network policy has no say in it.

Two consequences:

1. The fetch can reach domains not in the sandbox's allow list (Wikipedia is
   default-denied in the sandbox, but the host-side MCP server isn't bound by that).
2. You control which tools the agent can invoke — it gets exactly what the MCP exposes,
   nothing more.

---

## 10.1 Check the `sbx mcp` commands

```bash
sbx --app-name workshop mcp --help
```

You should see subcommands: `add`, `auth`, `inspect`, `load`, `ls`, `rm`.

> **MCP registrations are app-scoped too.** `fetch-tool` is registered against the
> `workshop` daemon, so a plain `sbx mcp ls` — no flag, your live daemon — won't
> list it. That is the isolation working, not a failed registration.

> **This step needs Docker running on your host.** Everything up to now has gone
> through `sbx`'s own runtime, so Docker Desktop being closed wouldn't have stopped
> you. The MCP server below runs as a container **on your host**, so start Docker
> before continuing — otherwise `sbx mcp load` fails with an opaque
> `502 … calling "initialize": EOF` that says nothing about Docker.

---

## 10.2 Register the fetch MCP server

Register `mcp/fetch` as a local stdio server. It runs as a Docker container on the
host, started by `sbx` when an agent attaches:

```bash
sbx --app-name workshop mcp add fetch-tool \
  --command docker --args "run,-i,--rm,mcp/fetch"
```

Breaking that down:
- `fetch-tool` is the name you'll use to refer to this registration in later commands.
- `--command docker` tells sbx to invoke Docker to start the MCP server.
- `--args` is comma-separated: translates to `docker run -i --rm mcp/fetch`. The `-i`
  flag keeps stdin open — that's what makes stdio transport work; without it sbx can't
  pipe JSON-RPC into the container.

Inspect it to confirm the registration:

```bash
sbx --app-name workshop mcp inspect fetch-tool
```

This prints the registration — name, type, the resolved command — but **not** the list
of tools the server exposes; `sbx` doesn't start the server to enumerate them. You'll
see the `fetch` tool itself once it's loaded into the sandbox and the agent uses it.

List all registered servers:

```bash
sbx --app-name workshop mcp ls
```

`fetch-tool` should appear in the output.

---

## 10.3 Prove the contrast: without MCP, then with

**Part 1 — confirm Wikipedia is blocked in the sandbox.**

Attach to the running sandbox:

```bash
sbx --app-name workshop run --name now-showing
```

Ask the agent to fetch a Wikipedia URL directly:

```
Fetch https://en.wikipedia.org/api/rest_v1/page/summary/The_Dark_Knight and tell
me the HTTP status and any body you got back.
```

The proxy blocks it — wikipedia.org is not on the sandbox's allow list. The agent
reports a 403 or connection failure. Confirm in the policy log on the host:

```bash
sbx --app-name workshop policy log
```

You'll see a blocked entry for `en.wikipedia.org`. That's the baseline.

**Part 2 — attach the MCP to the running sandbox.**

From a second host terminal (leave the agent running in the first):

```bash
sbx --app-name workshop mcp load fetch-tool --sandbox now-showing
```

This attaches the fetch MCP server to the running sandbox's MCP gateway. The agent
sees the new tool immediately via the MCP `tools/list_changed` notification — no
restart needed.

Back in the agent terminal, ask the same question naturally — don't tell it which tool to use:

```
Look up The Dark Knight on Wikipedia and give me the key points.
```

The agent now has a `fetch` tool available, and the lookup succeeds. Same task, same
sandbox, same session — what changed is the set of capabilities available to it.

Ask it which tool it used. Expect an honest answer like *"the MCP gateway's `fetch`
tool — my own direct fetch returned 403"*: agents typically try a direct HTTP request
first and fall back to the MCP tool once it's refused.

```bash
sbx --app-name workshop policy log
```

Because of that first attempt, you'll likely see the `en.wikipedia.org` blocked count
**tick up**, not stay still. That's the direct attempt being denied — not the MCP fetch.

What you won't see is a new `en.wikipedia.org` entry for the MCP call, because that
request left from your host. You *will* see the `mcp-gateway.docker.internal` count rise:
that's hop 1, the agent reaching the gateway from inside the sandbox. The domain the
agent actually wanted never appears.

---

## 10.4 Use the MCP to enrich the app

Now that the agent has a fetch tool that reaches beyond the sandbox's policy, ask it
to use it for something practical:

```
As the product owner: get a short Wikipedia summary for each of the top 5 trending
movies currently shown in the grid. Add a "Did you know?" tooltip that appears on
poster hover — one sentence per film. Fetch the summaries at build time (server-
side) and inline them in the component.
```

The agent fetches the Wikipedia summaries via the MCP (host-side, no new network rule
in the sandbox) and wires them into the hover tooltips. Refresh `http://localhost:3001`
and hover over a poster to see the enrichment.

---

## 10.5 If the app fetches Wikipedia at runtime

The MCP call in 10.3 needed no network rule because it ran on the **host**. But watch
how the agent wires the enrichment. If it inlines the summaries as static data, the
running app never calls Wikipedia and nothing more is needed. If instead it fetches
the summaries **at request time** — the app itself calling `en.wikipedia.org` on every
page load, server-side inside the sandbox — that request is governed by the network
policy, exactly like TMDB in [Step 8](step-8-open-the-network.md). It will be blocked.

Check the policy log after loading the page:

```bash
sbx --app-name workshop policy log
```

If you see `en.wikipedia.org` blocked, allow it (posters also come from
`image.tmdb.org`, which you allowed in Step 8):

```bash
sbx --app-name workshop policy allow network en.wikipedia.org
```

The tooltips populate on the next refresh. This is the distinction worth keeping: a
tool the **agent** invokes through MCP runs host-side and bypasses the policy; the
**app's own** outbound requests are always governed by it.

---

## Checkpoint

- [ ] `sbx --app-name workshop mcp ls` shows `fetch-tool`.
- [ ] `sbx --app-name workshop mcp inspect fetch-tool` shows the registration (name,
      type, command).
- [ ] Direct Wikipedia fetch from inside the sandbox returns a 403 (blocked by policy).
- [ ] After `sbx mcp load`, the agent retrieves Wikipedia content via the MCP tool, and
      says so when asked which tool it used.
- [ ] Movie poster grid shows "Did you know?" tooltips with Wikipedia content.
- [ ] If the app fetches Wikipedia at request time, `en.wikipedia.org` is allowed in the policy (10.5).

---

Prev ← [Step 9 — Iterate](step-9-iterate.md) ·
Next → [Step 11 — Add Favorites with Redis](step-11-add-favorites-redis.md)
