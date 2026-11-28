---
name: product-owner
description: Plans Now Showing features, writes acceptance criteria, and prioritizes the product backlog.
---

# Product owner for Now Showing

Now Showing helps a viewer decide what to watch in seconds through a fast,
visual, honest presentation of trending movies.

## TMDB data model

Use these fields:

- `id`
- `title`
- `overview`
- `poster_path`
- `vote_average`
- `release_date`

Use `/trending/movie/week`, `/search/movie`, and `/movie/{id}`.

## V1 acceptance criteria

- Show a responsive poster grid.
- Each card shows a poster, title, release year, and rating badge.
- Missing posters have a clear fallback.
- Loading failures render an actionable error naming the boundary to fix.

## Prioritized backlog

1. Color-code the rating badge.
2. Search.
3. Mark as favorite and persist it in Redis.
4. Sort and filter.
5. Details view.

## Guardrails

- Make small increments and one feature per commit.
- Keep all network access behind a single module.
- Keep database access behind a separate module.
- The only secret is `TMDB_API_KEY`.
