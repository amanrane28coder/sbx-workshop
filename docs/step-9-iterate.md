# Step 9 — Iterate

**Goal:** run the real loop — prompt, watch, check in the browser, steer.

Now that the app works and you can see it live, building is fast *and* safe: the
agent can't hurt your host, and you can watch every change land.

## Exercise 1 — Color-code the rating badge

Top of the backlog. Prompt the agent:

```
As the product owner, implement the top backlog item: color-code the rating badge
— green for >= 7.5, amber for 5 to 7.5, red below 5. Keep the thresholds in one
place.
```

Watch it work, then refresh <http://localhost:3001>. High-rated movies show
green; weak ones red.

Now **steer** — change your mind on purpose:

```
The amber band is too wide — anything under 6 should be red.
```

The agent adjusts, you refresh, it's fixed. Task → watch → check → redirect is
the whole loop.

> **Cancel freely.** If the agent heads the wrong way, press `Esc`, give it
> better context, and let it retry. You're the driver, and because you're in the
> same terminal you see the work as it happens — no waiting for a finished PR to
> find out it went sideways.

## Exercise 2 — Search, on a branch

For a larger change, isolate it on a branch so a throwaway experiment costs nothing.

**Commit what you have first.** Nothing has been committed yet — everything the agent
built in Steps 5–8 is still sitting uncommitted in the working tree, and a new branch
carries it along rather than leaving it behind. Without a baseline there's nothing to
return to, so the experiment can't be thrown away. On your **host**:

```bash
git status          # confirm .gitignore excludes node_modules
git add -A
git commit -m "feat: trending grid with color-coded rating badges"
```

Now the branch means something. In the default **direct mode** the agent has read-write
access to your working tree, so a branch it creates is a real branch in your host repo —
ask for it in the same breath as the feature, and have it commit the result:

```
Create a branch called feature-search, then add a search box that searches TMDB
by title and shows the results instead of the trending grid; clearing the box
returns to trending. Commit it on that branch when it works.
```

Check it live and refine. On your **host** you can see exactly what happened, because
the working tree is shared:

```bash
git branch --show-current   # feature-search
git log --oneline -3
```

Keep it (`git switch main && git merge feature-search`) or throw it away
(`git switch main && git branch -D feature-search`) — the baseline you committed above
is what makes the second option safe.

> **Want the sandbox fully decoupled instead?** That's **clone mode**: the agent
> edits a separate Git clone inside the sandbox, and its changes stay there until
> you fetch them (via the `sandbox-<name>` remote on your host). Two caveats worth
> knowing before you reach for it: clone mode is **fixed at create time**
> (`sbx create --clone`), so you can't switch `now-showing` over mid-session — you'd
> remove and recreate it; and it **creates no branch for you**, it just follows
> whichever ref your host repo has checked out. See the
> [Appendix](appendix-concepts.md#workspace-modes-direct-vs-clone).

## Checkpoint

- Refresh <http://localhost:3001>: high-rated cards show green badges and weak
  ones red — reflecting your adjusted thresholds.
- You've cancelled and redirected the agent at least once, on purpose.
- You know how to spin up an isolated branch for a bigger feature.

Next, give the agent a host-side web-fetch tool via an MCP server.

---

Prev ← [Step 8 — Open the Network](step-8-open-the-network.md) ·
Next → [Step 10 — Attach a Fetch MCP](step-10-attach-mcp.md)
