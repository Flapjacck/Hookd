# ADR-004: Parameterized Plain SQL with pg Driver (No ORM)

## Status
Accepted

## Context
Data models need to run against Postgres 16 (representing Supabase Postgres). The team evaluated full ORMs (Prisma, TypeORM) versus plain SQL.

## Decision
Use plain SQL schema files in `db/init/` and the standard `pg` driver with parameterized queries:
- **No ORM overhead**: Eliminates heavy dependencies, query generation mismatches, and complex migration tools.
- **Direct SQL visibility**: Matches Supabase Postgres conventions and SQL grading requirements directly.
- **Security**: Strict parameterization (`$1`, `$2`) prevents SQL injection unconditionally.

## Consequences
- Init scripts run upon fresh named volume creation (`pgdata`). Local schema changes require `docker compose down -v` and rebuild.
- Database access remains clear, efficient, and transparent.
