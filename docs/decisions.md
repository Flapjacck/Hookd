# Architectural Decisions

Key architectural, infrastructure, and technical design decisions for Hookd are recorded in detail as Architecture Decision Records (ADRs) under [`docs/decisions/`](decisions/README.md).

## Summary Table

| ADR | Decision | Summary |
| --- | --- | --- |
| [ADR-001](decisions/ADR-001-typescript-fastify-backend.md) | Backend in TypeScript | Language consistency with React, Fastify performance & schema validation. |
| [ADR-002](decisions/ADR-002-autoload-route-loading.md) | Routes load with `@fastify/autoload` | Modular routing in `src/routes/`; avoids bloated central router. |
| [ADR-003](decisions/ADR-003-chainguard-minio-s3-storage.md) | Chainguard MinIO in Compose | Pinned SHA digest, standard AWS S3 SDK compatibility, internal network only. |
| [ADR-004](decisions/ADR-004-plain-sql-with-pg-driver.md) | Plain SQL with `pg`, no ORM | Parameterized SQL matching Supabase Postgres without ORM overhead. |
| [ADR-005](decisions/ADR-005-jwt-access-and-hashed-refresh-cookie.md) | In-memory JWT & Hashed Refresh Cookie | XSS-resilient dual-token authentication; SHA-256 token hash stored in DB. |
| [ADR-006](decisions/ADR-006-audio-stream-range-requests.md) | Audio streams through Fastify | HTTP 206 range requests; preserves single host-exposed port 8080. |
| [ADR-007](decisions/ADR-007-multipart-upload-magic-byte-validation.md) | Magic-byte audio upload validation | 50 MB limits, file-type inspection, atomic object rollback on DB failure. |
| [ADR-008](decisions/ADR-008-github-actions-ci.md) | Dual-Workflow GitHub Actions CI | Separate path-filtered pipelines for backend + DB and frontend. |
| [ADR-009](decisions/ADR-009-keyset-pagination.md) | Keyset paging on `(created_at, id)` | Cursor-based pagination avoiding page drift and deep offset scans. |
| [ADR-010](decisions/ADR-010-sql-ownership-and-cascade-deletes.md) | Atomic SQL ownership checks | Single-statement ownership checks and safe row-before-object deletion. |
| [ADR-011](decisions/ADR-011-frontend-react-router-in-memory-token.md) | React Router & in-memory JWT | Memory-only access token, HttpOnly refresh cookie hydration, and 401 retry. |
