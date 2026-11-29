# Architecture Decision Records (ADRs)

This directory documents the key architectural, infrastructure, and technical design decisions for **Hookd** (CP400V Final Project). Each record details the context, problem statement, decision taken, trade-offs, and consequences.

## Index of Decisions

| ADR | Title | Status | Date |
| --- | --- | --- | --- |
| [ADR-001](ADR-001-typescript-fastify-backend.md) | Backend in TypeScript and Fastify | Accepted | 2026-10 |
| [ADR-002](ADR-002-autoload-route-loading.md) | Route Auto-loading with @fastify/autoload | Accepted | 2026-10 |
| [ADR-003](ADR-003-chainguard-minio-s3-storage.md) | Chainguard MinIO for Local S3 Audio Storage | Accepted | 2026-10 |
| [ADR-004](ADR-004-plain-sql-with-pg-driver.md) | Parameterized Plain SQL with pg Driver (No ORM) | Accepted | 2026-10 |
| [ADR-005](ADR-005-jwt-access-and-hashed-refresh-cookie.md) | Memory-only JWT Access Token and Hashed Refresh Cookie | Accepted | 2026-11 |
| [ADR-006](ADR-006-audio-stream-range-requests.md) | HTTP 206 Range Streaming through API | Accepted | 2026-11 |
| [ADR-007](ADR-007-multipart-upload-magic-byte-validation.md) | Multipart Audio Uploads with Magic-Byte Inspection | Accepted | 2026-11 |
| [ADR-008](ADR-008-github-actions-ci.md) | Dual-Workflow GitHub Actions CI with Path Filtering | Accepted | 2026-11 |
| [ADR-009](ADR-009-keyset-pagination.md) | Keyset Pagination on (created_at, id) for Track Lists | Accepted | 2026-11 |
| [ADR-010](ADR-010-sql-ownership-and-cascade-deletes.md) | Atomic SQL Ownership Verification & Safe Object Deletes | Accepted | 2026-11 |
| [ADR-011](ADR-011-frontend-react-router-in-memory-token.md) | Frontend React Router and Memory-Only Access Token | Accepted | 2026-11 |
