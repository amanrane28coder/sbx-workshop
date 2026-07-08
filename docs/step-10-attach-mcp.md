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

MCP servers registered with `sbx mcp` run **on the host**, not inside the sandbox.
The agent calls through the MCP protocol; the server makes the real HTTP request from
the host's network. Two consequences:

1. The fetch can reach domains not in the sandbox's allow list (Wikipedia is
   default-denied in the sandbox, but the host-side MCP server isn't bound by that).
2. You control which tools the agent can invoke — it gets exactly what the MCP exposes,
   nothing more.

---

## 10.1 Enable the `sbx mcp` subtree

The `sbx mcp` commands are hidden until `SBX_MCP_URL` is set. Point it at the public
MCP community registry:

```bash
export SBX_MCP_URL=https://registry.modelcontextprotocol.io
```

Restart the sbx daemon so it picks up the variable:

```bash
sbx daemon stop
sbx daemon start -d
```

Confirm the subtree is now available:

```bash
sbx mcp --help
```

You should see subcommands: `add`, `ls`, `inspect`, `load`, `rm`.

> `SBX_MCP_URL` is a per-shell variable. If you open a new terminal, set it again —
> or add it to your shell's rc file (`~/.zshrc`, `~/.bashrc`).

---

## 10.2 Register the fetch MCP server

Register `mcp/fetch` as a local stdio server. It runs as a Docker container on the
host, started by `sbx` when an agent attaches:

```bash
sbx mcp add fetch-tool --command docker --args "run,-i,--rm,mcp/fetch"
```

Breaking that down:
- `fetch-tool` is the name you'll use to refer to this registration in later commands.
- `--command docker` tells sbx to invoke Docker to start the MCP server.
- `--args` is comma-separated: translates to `docker run -i --rm mcp/fetch`. The `-i`
  flag keeps stdin open — that's what makes stdio transport work; without it sbx can't
  pipe JSON-RPC into the container.

Inspect it to confirm the registration and see what tools it exposes:

```bash
sbx mcp inspect fetch-tool
```

You'll see the tool list — a `fetch` tool that takes a URL and returns the page content
as markdown.

List all registered servers:

```bash
sbx mcp ls
```

`fetch-tool` should appear in the output.

---

## 10.3 Prove the contrast: without MCP, then with

**Part 1 — confirm Wikipedia is blocked in the sandbox.**

Attach to the running sandbox:

```bash
sbx run now-showing
```

Ask the agent to fetch a Wikipedia URL directly:

```
Fetch https://en.wikipedia.org/api/rest_v1/page/summary/The_Dark_Knight and tell
me the HTTP status and any body you got back.
```

The proxy blocks it — wikipedia.org is not on the sandbox's allow list. The agent
reports a 403 or connection failure. Confirm in the policy log on the host:

```bash
sbx policy log
```

You'll see a blocked entry for `en.wikipedia.org`. That's the baseline.

**Part 2 — attach the MCP to the running sandbox.**

From a second host terminal (leave the agent running in the first):

```bash
sbx mcp load fetch-tool --sandbox now-showing
```

This attaches the fetch MCP server to the running sandbox's MCP gateway. The agent
sees the new tool immediately via the MCP `tools/list_changed` notification — no
restart needed.

Back in the agent terminal, ask the same question naturally — don't tell it which tool to use:

```
Look up The Dark Knight on Wikipedia and give me the key points.
```

The agent now has a `fetch` tool available. It reaches for it rather than making a
raw HTTP request, because that's the tool it has. Same task, same sandbox, same
session — what changed is the set of capabilities available to it.

Check the policy log again:

```bash
sbx policy log
```

No new Wikipedia entry. The sandbox's network never touched wikipedia.org — the host-
side MCP server did.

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
sbx policy log
```

If you see `en.wikipedia.org` blocked, allow it (posters also come from
`image.tmdb.org`, which you allowed in Step 8):

```bash
sbx policy allow network en.wikipedia.org
```

The tooltips populate on the next refresh. This is the distinction worth keeping: a
tool the **agent** invokes through MCP runs host-side and bypasses the policy; the
**app's own** outbound requests are always governed by it.

---

## Checkpoint

- [ ] `sbx mcp ls` shows `fetch-tool`.
- [ ] `sbx mcp inspect fetch-tool` lists the `fetch` tool.
- [ ] Direct Wikipedia fetch from inside the sandbox returns a 403 (blocked by policy).
- [ ] After `sbx mcp load`, the agent retrieves Wikipedia content via the MCP tool.
- [ ] `sbx policy log` shows no Wikipedia entry after the MCP-mediated fetch.
- [ ] Movie poster grid shows "Did you know?" tooltips with Wikipedia content.
- [ ] If the app fetches Wikipedia at request time, `en.wikipedia.org` is allowed in the policy (10.5).

---

Prev ← [Step 9 — Iterate](step-9-iterate.md) ·
Next → [Step 11 — Add Favorites with Redis](step-11-add-favorites-redis.md)
