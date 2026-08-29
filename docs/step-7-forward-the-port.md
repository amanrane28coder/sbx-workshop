# Step 7 — Forward the Port

**Goal:** see the running app in your host browser.

The dev server runs inside the sandbox; your host can't reach it directly.
Publish the port.

## Publish it

On your **host** (in a separate terminal):

```bash
sbx --app-name workshop ports now-showing --publish 3001:3000
```

> **First time in a second terminal.** If you took the
> `export DOCKER_SANDBOXES_APP_NAME=workshop` shortcut from
> [Step 1](step-1-install-and-log-in.md) instead of typing the flag, this new shell
> doesn't have it — export it again here, or use the flag as written. Get it wrong
> and the command fails with "sandbox not found": `now-showing` lives on the
> `workshop` daemon, and your live daemon has never heard of it.

Host **3001** → sandbox **3000** (we use `3001` to avoid colliding with anything
already on your host's `3000` — map whatever you like). Open
**<http://localhost:3001>**.

You'll see the Now Showing shell in an **error state** — the app runs, but the
network to TMDB is still closed, so it can't load movies yet. That's exactly the
boundary you open in Step 8. Seeing it live, without stepping into the sandbox,
is the point of port forwarding: every time the agent changes code and the dev
server reloads, you see it here.

## Two gotchas

Read these *before* the checkpoint — the first one is the most common way this
step goes wrong.

- **Bind to all interfaces, dual-stack.** Notice that `--publish` created **two**
  forwards: `127.0.0.1:3001` and `[::1]:3001`. That matters, because `localhost`
  usually resolves to the IPv6 loopback `::1` first. Binding `::` inside the
  sandbox is dual-stack (IPv6 *and* IPv4), so both `localhost` and `127.0.0.1`
  reach the server. A server bound IPv4-only (`0.0.0.0`) answers on `127.0.0.1`
  but **not** on `localhost`: the `::1` forward accepts the connection and then
  has nothing to hand it to, so the request fails outright rather than falling
  back. If `localhost` won't connect but `127.0.0.1` works, that's exactly this —
  tell the agent to rebind the dev server (`-H ::`) and try again.
- **Use `http://`, not `https://`.** The dev server is plain HTTP.

## Checkpoint

On your host, the published port answers on **both** loopback addresses:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3001/    # 200
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/    # 200
```

If the first returns `200` and the second returns `000`, the dev server is bound
IPv4-only — see the first gotcha above, and have the agent rebind it with `-H ::`.

…and <http://localhost:3001> shows the Now Showing shell in your browser (it
can't load movies yet).

## Manage published ports

For reference — you don't need either of these to continue:

```bash
sbx --app-name workshop ports now-showing                       # list
sbx --app-name workshop ports now-showing --unpublish 3001:3000 # tear it down
```

> **Leave the port published.** Everything from Step 8 onwards watches the app through
> it. If you did run the `--unpublish` command, `http://localhost:3001` stops answering —
> publish it again with the command at the top of this step before moving on.

The last boundary is the network — open it next.

---

Prev ← [Step 6 — Scaffold the App](step-6-scaffold-the-app.md) ·
Next → [Step 8 — Open the Network](step-8-open-the-network.md)
