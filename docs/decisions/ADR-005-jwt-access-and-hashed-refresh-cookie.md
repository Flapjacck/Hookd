# ADR-005: Memory-only JWT Access Token and Hashed Refresh Cookie

## Status
Accepted

## Context
Client sessions need to be resilient to XSS and token exfiltration while supporting authenticated API requests without database reads on every request.

## Decision
Implement a dual-token authentication pattern:
1. **Access Token**: Short-lived (15 minutes) JWT signed with `@fastify/jwt` containing user ID and role. The frontend keeps this token exclusively in memory (never `localStorage` or `sessionStorage`).
2. **Refresh Cookie**: Cryptographically random token delivered as an `HttpOnly`, `SameSite=Strict` cookie bound to `/api/auth`.
3. **Database Security**: Only the SHA-256 hash of the refresh token is stored in the database. A database dump does not expose active session tokens.
4. **Revocation**: Logging out or updating password revokes stored hashes immediately.
5. **Passwords**: Hashed with `bcryptjs` at cost 10, staying pure JS across Alpine containers.

## Consequences
- XSS cannot steal access tokens across page unloads or extract refresh tokens from storage.
- Database compromises do not leak plaintext session tokens.
- Secure flags can be toggled via `COOKIE_SECURE` in production.
