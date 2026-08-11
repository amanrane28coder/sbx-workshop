# Step 6 — Scaffold the App

**Goal:** have the agent build Now Showing from a short, product-level prompt.

## Prompt the build

You're the product owner, not the implementer — describe *what* the app should do
and let the agent choose *how*:

```
As the product owner (product-owner skill), scaffold Now Showing: a Next.js +
TypeScript app that shows this week's trending movies from TMDB as a responsive
poster grid — each card showing the poster, title, release year, and rating. Read
the TMDB token from the TMDB_API_KEY environment variable. If data can't load,
show a clear error that says what to fix, not a blank page. Then install
dependencies and start the dev server, bound to all interfaces dual-stack
(for `next dev`, `-H ::`) so a forwarded host port can reach it.
```

That's it — no file names, no framework incantations. The agent picks the
structure, how it fetches data, and how it renders posters. If you don't like a
choice, you'll steer it later ([Step 9](step-9-iterate.md)); for now, let it
build.

The one thing pinned down is `TMDB_API_KEY` — because that's the secret you
provisioned in [Step 2](step-2-set-the-api-token-secret.md), and the app has to
read the same name.

## What you'll see

The agent scaffolds the app and starts the dev server. Inside the sandbox it's
serving on port 3000 — but it can't load movies yet, because the network to TMDB
is still closed. Expect an error state. That's correct: first make the running
app visible (Step 7), then open the door (Step 8).

## Checkpoint

The agent reports the dev server is running on port 3000 inside the sandbox — and
tells you which address it bound to, which should be dual-stack (`::`), not just
`0.0.0.0`. That matters for Step 7; ask it if it doesn't volunteer it.

You'll make the app visible in your browser in Step 7, and it can't load movies until
the network opens in Step 8, so an error state is expected — a *rendered* error, not a
blank page.

---

Prev ← [Step 5 — Establish the Foundation](step-5-establish-the-foundation.md) ·
Next → [Step 7 — Forward the Port](step-7-forward-the-port.md)
