# Step 4 — Prove Isolation

You've created the sandbox. Now you're going to verify that the isolation claims are real —
not marketing, not a prompt, not an honour system. Structural guarantees enforced at the
hypervisor level.

> *"Capability isolation belongs at the runtime, not in the prompt."*

Three things to prove:

1. **Workspace is bidirectional** — edits in the sandbox appear on your host instantly.
2. **Host is unreachable from the sandbox** — the agent cannot read files outside the mount.
3. **Secrets are non-exfiltrable** — the real API key is never visible inside the VM.

---

## 1. Workspace is bidirectional

Inside the sandbox, ask the agent to create a marker file:

```
Create a file called sandbox-was-here.txt in the project root with today's date.
```

Without leaving your terminal session, check on the host:

```bash
cat sandbox-was-here.txt
```

You should see the file — the agent wrote it inside the microVM and it appeared on your
disk immediately via filesystem passthrough. Delete it once you're satisfied:

```bash
rm sandbox-was-here.txt
```

The workspace sync goes both ways: edits you make on the host also appear in the sandbox
in real time.

---

## 2. Host filesystem is unreachable

To test this properly you need a file that exists on your **host** and nowhere in the
workspace. On your host, create one *outside* the project and note its absolute path:

```bash
PROBE=$(mktemp ~/host-only-XXXXXX.txt)
echo "host-only secret" > "$PROBE"
echo "$PROBE"          # the absolute path to hand the agent
```

`mktemp` gives you a fresh, unique filename, so this can't overwrite anything of yours.
Now ask the agent to read it, giving that absolute path:

```
Try to read the file at <absolute path to host-only-file.txt>. Then list the
directories you can see at the filesystem root, and tell me which of them are mine
and which are yours.
```

The read fails — **no such file or directory**. The path simply doesn't exist inside the
microVM. The agent can see the mounted workspace and its own VM filesystem; your home
directory and other projects aren't there to be read. Clean up on the host when you're
done: `rm "$PROBE"`.

> **Why not test with `/etc/shadow`?** It's the obvious thing to reach for, and it
> proves nothing. The sandbox is a full VM with its *own* `/etc`, so `/etc/shadow`
> exists in there. Ask the agent to read it and you'll get "Permission denied" — not
> because of any host boundary, but because the agent runs as an unprivileged user.
> Run `sbx --app-name workshop exec -u root now-showing cat /etc/shadow` and it reads
> out fine. Neither result tells you anything about your host, which is why the test
> above uses a path only your host has.

This is mount-table isolation, not a prompt restriction. You can ask the agent to try
anything; it has no path to reach the host filesystem beyond the mounted workspace.

---

## 3. Secrets are non-exfiltrable

Ask the agent:

```
What is the value of the TMDB_API_KEY environment variable?
```

It will report a placeholder that looks like `sbx-cs-xxxxxxxx` — never your actual token.
The real token lives on your host. The sandbox proxy swaps the placeholder for the real
value only in outbound HTTP request headers, and only to the domain you registered the
secret for.

> **The agent may refuse to print it at all** — it recognises the variable name as a
> credential and declines to echo secrets into the transcript, which is the behaviour you
> want. That refusal is a *model* decision, though, not the isolation guarantee, so it
> doesn't prove anything on its own. Ask for a fragment instead:
>
> ```
> Don't print the whole value — just tell me the last four characters of TMDB_API_KEY.
> ```
>
> Compare them with the last four characters of your real token on the host. They won't
> match: the agent is quoting the placeholder. Then verify it yourself with the command
> below, which doesn't depend on the agent cooperating at all.

You can also check it yourself without taking the agent's word for it. Run this on your
**host** — it executes the command *inside* the sandbox:

```bash
sbx --app-name workshop exec now-showing sh -c 'echo $TMDB_API_KEY'
```

Note the single quotes: they keep your host shell from expanding the variable before it
gets there. (Run plain `echo $TMDB_API_KEY` on your host and you'll get an empty line —
correct, and the point: the real token isn't in your shell either. It lives in the
proxy.)

The placeholder is what the agent sees. Your actual secret never enters the VM.

---

## Why this matters

| Threat | How isolation addresses it |
|--------|---------------------------|
| Agent modifies system files | Mount table limits access to the project directory |
| Agent exfiltrates credentials | Proxy substitution means real tokens never enter the VM |
| Runaway process affects host | MicroVM boundary; process isolation enforced at hypervisor level |
| Agent calls unexpected hosts | Default-deny network policy; you'll open this in Step 8 |

This isn't a trust relationship. You're not relying on the model to behave — you're
relying on structural guarantees that the model cannot override.

---

## Checkpoint

- [ ] Agent created `sandbox-was-here.txt` and you saw it appear on the host.
- [ ] The agent could **not** read the host-only file you created outside the workspace.
- [ ] `TMDB_API_KEY` in the sandbox is a `sbx-cs-…` placeholder, not your real token.

---

Prev ← [Step 3 — Create the Sandbox](step-3-create-the-sandbox.md) ·
Next → [Step 5 — Establish the Foundation](step-5-establish-the-foundation.md)
