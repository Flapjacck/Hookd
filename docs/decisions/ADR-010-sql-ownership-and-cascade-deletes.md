# ADR-010: Atomic SQL Ownership Verification & Safe Object Deletes

## Status
Accepted

## Context
When updating or deleting tracks, concurrent operations could allow race conditions or leave dangling storage objects if failures occur.

## Decision
- **Atomic updates/deletes**: Edits and deletions include `owner_id = $ownerId` directly in the SQL `WHERE` clause:
  ```sql
  DELETE FROM tracks WHERE id = $id AND owner_id = $ownerId RETURNING object_key;
  ```
  This eliminates check-then-write race conditions.
- **Ordered deletion**: Delete the database row first; if successful, delete the S3 object in MinIO. An orphaned object is logged and harmless, whereas an active track pointing to a deleted file breaks player UX.
- **Foreign key cascades**: Cascade deletes from `users` ensure that removing an account automatically purges its tracks, likes, follows, and tokens.
