# ADR-008: Dual-Workflow GitHub Actions CI with Path Filtering

## Status
Accepted

## Context
Continuous integration must validate pull requests and commits without redundant compute overhead when only backend or frontend files are modified.

## Decision
Configure two separate GitHub Actions workflows:
- `.github/workflows/backend.yml`: Triggered on changes to `backend/**`, `db/**`, `docker-compose.yml`, `.env.example`. Runs unit tests, TypeScript compile, file-length guards, and applies `db/init/` SQL directly against Postgres 16 in a service container.
- `.github/workflows/frontend.yml`: Triggered on changes to `frontend/**`. Runs Vite build, Oxlint, file-length guards, and builds the frontend Docker image.
