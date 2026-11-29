# ADR-011: Frontend React Router and Memory-Only Access Token

## Status
Accepted

## Context
The single-page application requires client-side routing, protected page navigation, and authentication persistence without exposing access credentials to XSS vulnerabilities.

## Decision
1. **Client Routing**: Use `react-router` for client-side page routing with routes for `/`, `/login`, `/signup`, `/me` (protected), `/users/:id`, `/theme`, and `*` (Not Found).
2. **Access Token in Memory**: The JWT access token is stored exclusively in application memory (within closure variables in `src/api/client.ts` and React state in `AuthContext`). It is never written to `localStorage` or `sessionStorage`.
3. **Session Hydration via Refresh Cookie**: Upon page load or refresh, `AuthContext` calls `POST /api/auth/refresh`. The browser transmits the HttpOnly refresh cookie (`credentials: 'include'`). If valid, the backend returns a new 15-minute access token and the user's profile.
4. **Automatic 401 Interception & Single-Flight Deduping**: When an authenticated API call returns 401, `apiFetch` deduplicates concurrent refresh requests using a shared promise, fetches a fresh token, and retries the original request once.

## Consequences
- Full immunity to `localStorage` token scraping via XSS attacks.
- Page reloads transparently restore the session without user interruption.
- Protected routes redirect unauthenticated users to `/login` with return destination preserved.
