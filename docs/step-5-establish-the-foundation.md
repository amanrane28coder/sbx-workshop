# Step 5 — Establish the Foundation

**Goal:** give the agent a *role* before it writes any code, so it builds with
product judgment instead of just typing what you dictate.

## Skills are roles, not commands

A skill that says *"you are the product owner for Now Showing, here's what the
app is for and what 'good' means"* changes how the agent behaves: it proposes the
right next increment, knows the acceptance criteria, and keeps the data model
straight. Establish this foundation first, and every later prompt lands in
context.

## Create the skill

This is the app's first artifact — so let the agent write it, under the role
you're defining. Prompt it:

```
Create .claude/skills/product-owner/SKILL.md — a "product owner" role for Now
Showing, a trending-movies dashboard. Include:

- Frontmatter: `name: product-owner`, and a description covering planning
  features, writing acceptance criteria, and prioritizing the backlog.
- Product vision: help a viewer decide what to watch in seconds — fast, visual,
  honest about ratings.
- The TMDB data model we use (id, title, overview, poster_path, vote_average,
  release_date) and the endpoints /trending/movie/week, /search/movie, /movie/{id}.
- v1 acceptance criteria: a poster grid; each card shows poster, title, year, and
  a rating badge; a fallback for missing posters; and an actionable error that
  names the boundary to fix, never a blank screen.
- A prioritized backlog: (1) color-code the rating badge, (2) search, (3) mark as
  favorite (persisted in Redis), (4) sort & filter, (5) details view.
- Guardrails: small increments, one feature per commit; keep all network access
  behind a single module and any database access behind another (don't scatter
  them); the only secret is TMDB_API_KEY.

Treat the file as living — grow it as we learn.
```

That backlog order is what later steps build on, so keep it. Everything else the
agent is free to phrase — the skill is the app's, not a script to transcribe.

## Load the role

Then point the agent at it:

```
Use the product-owner skill. As the product owner for Now Showing, summarize what
we're building, the v1 acceptance criteria, and the first item on the backlog.
```

A good answer describes the trending-movies dashboard and proposes the poster
grid as the first build — because that's the top of the backlog, not because you
said so. That's the role working.

## Checkpoint

First confirm the artifact exists. The workspace is shared, so the file the agent
just wrote is already on your **host** — read it there:

```bash
cat .claude/skills/product-owner/SKILL.md
```

You should see the `name: product-owner` frontmatter, the vision, the TMDB model, and
the backlog in the order you asked for. Then check the behaviour:

Asked about the app, the agent answers *from the skill*: it states the v1
acceptance criteria and the backlog order, and proposes the poster grid as the
first build — because that's the top of the backlog, not because you told it to.
If it doesn't, remind it to use the product-owner skill. Foundation set — now
build.

---

Prev ← [Step 4 — Prove Isolation](step-4-prove-isolation.md) ·
Next → [Step 6 — Scaffold the App](step-6-scaffold-the-app.md)
