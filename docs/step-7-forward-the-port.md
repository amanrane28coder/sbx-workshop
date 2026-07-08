# Step 7 — Forward the Port

**Goal:** see the running app in your host browser.

The dev server runs inside the sandbox; your host can't reach it directly.
Publish the port.

## Publish it

On your **host** (in a separate terminal):

```bash
sbx ports now-showing --publish 3001:3000
```

Host **3001** → sandbox **3000** (we use `3001` to avoid colliding with anything
already on your host's `3000` — map whatever you like). Open
**<http://localhost:3001>**.

You'll see the Now Showing shell in an **error state** — the app runs, but the
network to TMDB is still closed, so it can't load movies yet. That's exactly the
boundary you open in Step 7. Seeing it live, without stepping into the sandbox,
is the point of port forwarding: every time the agent changes code and the dev
server reloads, you see it here.

## Two gotchas

- **Bind to all interfaces, dual-stack.** Forwarding only reaches a service
  listening on all interfaces. On Linux, binding `::` is dual-stack (IPv6 *and*
  IPv4), so both `localhost` (which usually resolves to the IPv6 loopback `::1`)
  and `127.0.0.1` work; a service bound IPv4-only would answer on `127.0.0.1` but
  not `localhost`. If the published port shows a blank page or won't connect, tell
  the agent to bind the dev server to all interfaces (for `next dev`, `-H ::`).
- **Use `http://`, not `https://`.** The dev server is plain HTTP.

## Manage published ports

```bash
sbx ports now-showing                       # list
sbx ports now-showing --unpublish 3001:3000
```

## Checkpoint

On your host, the published port answers:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/    # 200
```

…and <http://localhost:3001> shows the Now Showing shell in your browser (it
can't load movies yet). The last boundary is the network — open it next.

---

Prev ← [Step 6 — Scaffold the App](step-6-scaffold-the-app.md) ·
Next → [Step 8 — Open the Network](step-8-open-the-network.md)
