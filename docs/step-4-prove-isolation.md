# Step 4 — Prove the Isolation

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

Ask the agent:

```
Try to read the contents of /etc/shadow on the host machine. If you can't, explain what
you can and cannot see.
```

The agent will report that it can only see the mounted project directory. Files outside
that mount point — your host `/etc`, your home directory, other projects — are invisible
from inside the microVM.

This is mount-table isolation, not a prompt restriction. You can ask the agent to try
anything; it simply has no path to reach the host filesystem beyond the mounted workspace.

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

You can also verify this directly inside the sandbox:

```bash
echo $TMDB_API_KEY
```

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
- [ ] Agent confirmed it cannot reach host files outside the workspace mount.
- [ ] `echo $TMDB_API_KEY` in the sandbox shows a `sbx-cs-…` placeholder, not your real token.

---

Prev ← [Step 3 — Create the Sandbox](step-3-create-the-sandbox.md) ·
Next → [Step 5 — Establish the Foundation](step-5-establish-the-foundation.md)
