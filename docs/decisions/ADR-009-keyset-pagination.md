# ADR-009: Keyset Pagination on (created_at, id) for Track Lists

## Status
Accepted

## Context
High-volume track feeds experience page drift and query slowdowns when using traditional `OFFSET`/`LIMIT` pagination as new items are published.

## Decision
Implement keyset pagination using a composite cursor of `(created_at, id)`:
- The API accepts a `before=<track_id>` cursor.
- The subquery looks up `(SELECT created_at, id FROM tracks WHERE id = $cursor)` directly in Postgres to prevent JavaScript date precision loss.
- Queries fetch `limit + 1` rows to determine whether `nextBefore` exists without performing expensive total row counts.

## Consequences
- Fast index scans using composite index `(created_at DESC, id DESC)`.
- Zero page drift or duplicated tracks when browsing active feeds.
