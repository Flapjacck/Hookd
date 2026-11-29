# Graphify: Codebase Knowledge & Contract Mapping

This document provides guidelines for tracing architectural relationships, dependencies, and subsystem interactions in **Hookd**.

---

## 1. Subsystem Knowledge Mapping

To maintain full visibility of the system graph across changes:
- **Routes to Libraries**: Each route under `src/routes/<domain>/` consumes a domain library in `src/lib/<domain>.ts`.
- **Libraries to Database**: Domain libraries in `src/lib/` encapsulate SQL queries and map database rows to clean JSON models.
- **Frontend to Backend**: Frontend API callers (in `src/api/`) map 1-to-1 to Fastify routes defined in `docs/architecture.md`.

## 2. Dependency Inversion & Testing
- Database operations accept a `Queryable` interface (`{ query(text, params): Promise<{ rows }> }`), allowing route tests to pass lightweight in-memory fake database clients without requiring a live Postgres instance.
- Storage operations accept a `Storage` interface (`uploadAudio`, `bucketExists`, `getAudioStream`, `deleteAudio`), enabling pure unit testing of multipart routes.

## 3. Maintenance of Architecture Contracts
Whenever an API endpoint is added or modified:
1. Update `docs/architecture.md` (API Contract Matrix and Consumer Map).
2. Update the corresponding ADR in `docs/decisions/` if the design decision introduces new trade-offs.
3. Verify that types and schemas between frontend and backend remain strictly synchronized.
