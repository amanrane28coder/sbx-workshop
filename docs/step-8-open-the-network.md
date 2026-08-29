# Step 8 — Open the Network

**Goal:** let the app reach TMDB — and *only* TMDB — by allowing its domains.
This is the key sandbox moment.

## The wall you're already looking at

That error state is the network policy at work: Balanced denies unknown domains,
and TMDB isn't on the list. On your **host**, `policy log` shows the blocked
request — the exact host the app tried to reach and was denied:

```bash
sbx --app-name workshop policy log
```

The agent can't reach arbitrary URLs. You decide what's allowed, domain by domain.

## Open exactly what you need

Allow the host the app needs — the movie API. On your **host** (this takes effect
on the running sandbox, no restart needed):

```bash
sbx --app-name workshop policy allow network api.themoviedb.org
```

Note the `--app-name workshop`: you are widening the policy of the **workshop's**
daemon only. The same command without it would punch this hole in the policy your
real sandboxes run under — which is the concrete reason
[Step 1](step-1-install-and-log-in.md) had you isolate in the first place.

Posters come from a separate host, `image.tmdb.org`. Whether *that* one needs
allowing depends on how the app loads images: if it fetches them server-side
(inside the sandbox), the host is blocked too, and `policy log` will show it.
Allow it the same way if posters don't appear:

```bash
sbx --app-name workshop policy allow network image.tmdb.org
```

That's the model: grant access one host at a time, exactly what the app needs —
`policy log` tells you what's still blocked.

Verify and audit:

```bash
sbx --app-name workshop policy ls    # the domains you've allowed
sbx --app-name workshop policy log   # host, matched rule, reason — your first stop
```

## The reveal

Refresh <http://localhost:3001>. The error state gives way to real trending
movies — posters and rating badges included. Secret injected (Step 2) + network
open (now) = a working app, built by the agent, running in the sandbox, rendered
on your host.

> **Still a `401` instead of movies?** The app reached TMDB but didn't
> authenticate. Two causes, in the order worth checking:
>
> 1. **Wrong token type.** Run `sbx --app-name workshop secret ls` on your host: the
>    masked value should start `eyJ` (the v4 Read Access Token). If it looks like
>    hex digits, that's the
>    **v3 API key**, which only works as a `?api_key=` URL parameter — and the proxy
>    only substitutes in *headers*, so it can never authenticate from inside the
>    sandbox. Replace it with the v4 token and recreate the sandbox
>    ([Step 2](step-2-set-the-api-token-secret.md) has the commands).
> 2. **Token sent the wrong way.** If the secret is right, check how the agent wired
>    it. If it used a `?api_key=` URL parameter, tell it to authenticate with an
>    `Authorization: Bearer` header instead — that's where the swap happens.
>
> Ask the agent to print the exact status and body from TMDB; `"Invalid API key: You
> must be granted a valid key."` points at cause 1.

## Checkpoint

<http://localhost:3001> shows real trending movies — posters and rating badges.
Want the technical confirmation? Ask the agent to call the TMDB API and report the
status: it's a `200` now that the domain is allowed (this step) and the token is
injected (Step 2).

A `200` from a placeholder token is the security model working end to end.

---

Prev ← [Step 7 — Forward the Port](step-7-forward-the-port.md) ·
Next → [Step 9 — Iterate](step-9-iterate.md)
