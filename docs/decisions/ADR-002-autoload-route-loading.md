# ADR-002: Route Auto-loading with @fastify/autoload

## Status
Accepted

## Context
As features grow across Auth, Tracks, Likes, Follows, and Moderation, manual route registration in `app.ts` creates merge conflicts and bloats application entrypoints.

## Decision
Adopt `@fastify/autoload` to scan and register route files from `src/routes/` and plugins from `src/plugins/`:
- Each feature is encapsulated in its own file under `src/routes/`.
- `dirNameRoutePrefix: false` is configured so folder hierarchies organize source code without forcing unintended URL prefixes.

## Consequences
- Adding new feature endpoints does not touch `app.ts`.
- Files remain strictly modular and small (<250 lines).
- Route testing can register individual route modules in isolation.
