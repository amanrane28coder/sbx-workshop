# Step 8 — Iterate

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

For a larger change, isolate it. Branch mode gives the agent its own git worktree
inside the sandbox, so `main` stays clean and throwaway experiments cost nothing:

```bash
sbx run now-showing --branch feature-search
```

Then, in that session:

```
Add a search box that searches TMDB by title and shows the results instead of the
trending grid; clearing the box returns to trending.
```

Check it live, refine, and keep it only if you like it.

## Checkpoint

- Refresh <http://localhost:3001>: high-rated cards show green badges and weak
  ones red — reflecting your adjusted thresholds.
- You've cancelled and redirected the agent at least once, on purpose.
- You know how to spin up an isolated branch for a bigger feature.

Next, add a bigger feature — favorites, backed by a real database.

---

Prev ← [Step 7 — Open the Network](step-7-open-the-network.md) ·
Next → [Step 9 — Add Favorites with Redis](step-9-add-favorites-redis.md)
