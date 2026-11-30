# Hookd Architecture Specification & Contract Map

This document outlines the container architecture, subsystem relationships, database entity linkages, and the complete API contract for the **Hookd** audio streaming platform.

---

## 1. Container Topology & Network Segmentation

The prototype is structured into four containers running across two isolated Docker networks:

```
[ Host Browser / Client ]
           │
           │ (Port 8080)
┌──────────▼────────────────────────────────────────────────────────┐
│                        EDGE NETWORK                               │
│                                                                   │
│   ┌───────────────────────────┐    proxy /api/*                   │
│   │   frontend (Nginx 1.27)   │ ──────────────────┐               │
│   │   - Serves React SPA      │                   │               │
│   └───────────────────────────┘                   │               │
└───────────────────────────────────────────────────┼───────────────┘
                                                    │
┌───────────────────────────────────────────────────┼───────────────┐
│                        DATA NETWORK               │               │
│                                                   ▼               │
│                                     ┌─────────────────────────┐   │
│                                     │  backend (Fastify API)  │   │
│                                     │  Port 3000 (Internal)   │   │
│                                     └────┬───────────────┬────┘   │
│                                          │               │        │
│                                          ▼               ▼        │
│                             ┌────────────────┐ ┌────────────────┐ │
│                             │ db (Postgres)  │ │ minio (S3 API) │ │
│                             │ Port 5432      │ │ Port 9000      │ │
│                             │ Volume: pgdata │ │ Volume: audio  │ │
│                             └────────────────┘ └────────────────┘ │
└───────────────────────────────────────────────────────────────────┘
```

- **Host Exposure**: Only port `8080` (Nginx) is published to the host machine.
- **Backend Isolation**: Node/Fastify connects to both `edge` (to receive proxied requests) and `data` (to access the DB and storage).
- **Data Tier Isolation**: Postgres and MinIO have no host port mappings and are only reachable by the backend.

---

## 2. Request & Data Flow Sequences

### 2.1 Authentication & Session Handling
1. **Login/Signup (`POST /api/auth/login` or `signup`)**:
   - Client sends JSON payload.
   - Fastify validates credentials against `users` table via `bcryptjs`.
   - Generates a 15-minute JWT (kept only in client memory).
   - Generates a cryptographically random refresh token. Fastify computes its SHA-256 hash, stores the hash and expiration in `refresh_tokens`, and sets an `HttpOnly`, `SameSite=Strict` cookie bound to `/api/auth`.
2. **Authenticated Requests (`/api/me/*`, `/api/tracks` write, etc.)**:
   - Client includes `Authorization: Bearer <accessToken>`.
   - `@fastify/jwt` verifies token signature and expiration in memory (zero DB latency).
3. **Session Refresh (`POST /api/auth/refresh`)**:
   - Sent automatically when access token expires or on initial page load.
   - Browser automatically includes the HTTP-only cookie.
   - Fastify looks up the SHA-256 token hash in `refresh_tokens`, checks validity, and issues a fresh 15-minute access token.

### 2.2 Audio Upload Flow
```
Client ──[ multipart/form-data ]──> Nginx (50MB check)
                                         │
                                   Fastify API
                                         │
                        1. Parse fields & audio stream
                        2. Detect magic bytes via file-type
                        3. Stream to MinIO (audio bucket)
                        4. Insert row into `tracks`
                           (If DB insert fails -> rollback S3 object)
```

### 2.3 Audio Playback & Streaming Flow
```
Client Audio Player ──[ Range: bytes=0-1048575 ]──> Fastify API
                                                          │
                                                    Fetch S3 stream
                                                    with Range header
                                                          │
Client <──[ 206 Partial Content + Content-Range ]─────────┘
```

---

## 3. Database Entity Relationship Model

```
       ┌──────────────────────┐
       │        users         │
       ├──────────────────────┤
       │ id (PK, uuid)        │
       │ email (unique)       │
       │ password_hash        │
       │ display_name         │
       │ bio                  │
       │ role ('user'|'admin')│
       │ created_at           │
       └──────────┬───────────┘
                  │
        ┌─────────┼────────────────────────┬──────────────────────┐
      1:N       1:N                      1:N                    1:N
        │         │                        │                      │
        ▼         ▼                        ▼                      ▼
┌──────────────┐ ┌────────────────┐ ┌──────────────┐    ┌─────────────────┐
│refresh_tokens│ │     tracks     │ │    likes     │    │     follows     │
├──────────────┤ ├────────────────┤ ├──────────────┤    ├─────────────────┤
│ id (PK)      │ │ id (PK, uuid)  │ │ user_id (PK) │    │ follower_id(PK) │
│ user_id (FK) │ │ owner_id (FK)  │ │ track_id(PK) │    │ followee_id(PK) │
│ token_hash   │ │ title          │ │ created_at   │    │ created_at      │
│ expires_at   │ │ description    │ └──────────────┘    └─────────────────┘
│ revoked_at   │ │ object_key     │
└──────────────┘ │ content_type   │
                 │ size_bytes     │
                 │ play_count     │
                 │ created_at     │
                 │ updated_at     │
                 └────────────────┘
```

---

## 4. API Contract Matrix

| Endpoint | Method | Auth | Rate Limit | Purpose | Status Codes |
| --- | --- | --- | --- | --- | --- |
| `/api/health` | GET | Public | None | Liveness check (DB + S3) | 200, 503 |
| `/api/auth/signup` | POST | Public | Standard | Register new user account | 201, 400 |
| `/api/auth/login` | POST | Public | 5 / min / IP | Authenticate user, set cookie | 200, 401, 429 |
| `/api/auth/refresh` | POST | Cookie | Standard | Exchange cookie for access token | 200, 401 |
| `/api/auth/logout` | POST | Cookie | Standard | Revoke refresh token, clear cookie | 204 |
| `/api/me` | GET | Bearer | Standard | Current user profile | 200, 401 |
| `/api/me` | PATCH | Bearer | Standard | Update display name or bio | 200, 400, 401 |
| `/api/me/password` | POST | Bearer | 5 / min / IP | Change account password | 204, 400, 401, 429 |
| `/api/me/likes` | GET | Bearer | Standard | Paged tracks liked by user | 200, 400, 401 |
| `/api/me/feed` | GET | Bearer | Standard | Paged tracks from followed accounts | 200, 400, 401 |
| `/api/users/:id` | GET | Public | Standard | Public user profile & counts | 200, 400, 404 |
| `/api/users/:id/tracks` | GET | Public | Standard | Tracks uploaded by specific user | 200, 400, 404 |
| `/api/users/:id/follow` | PUT | Bearer | Standard | Follow a user | 200, 400, 401, 404 |
| `/api/users/:id/follow` | DELETE| Bearer | Standard | Unfollow a user | 200, 400, 401, 404 |
| `/api/users/:id/follow` | GET | Bearer | Standard | Check follow status | 200, 400, 401, 404 |
| `/api/tracks` | GET | Public | Standard | Browse recent tracks (keyset) | 200, 400 |
| `/api/tracks` | POST | Bearer | Standard | Upload new audio track (<=50MB) | 201, 400, 401, 413, 415 |
| `/api/tracks/:id` | GET | Public | Standard | Get single track details | 200, 400, 404 |
| `/api/tracks/:id` | PATCH | Bearer | Standard | Update track title / description | 200, 400, 401, 403, 404 |
| `/api/tracks/:id` | DELETE| Bearer | Standard | Delete track and storage object | 204, 400, 401, 403, 404 |
| `/api/tracks/:id/like` | PUT | Bearer | Standard | Like a track | 200, 400, 401, 404 |
| `/api/tracks/:id/like` | DELETE| Bearer | Standard | Remove like from track | 200, 400, 401, 404 |
| `/api/tracks/:id/like` | GET | Bearer | Standard | Check like status | 200, 400, 401, 404 |
| `/api/tracks/:id/stream`| GET | Public | Standard | Range-based audio streaming | 200, 206, 400, 404, 416 |
| `/api/tracks/:id/download`| GET| Public | Standard | Download file with attachment header | 200, 400, 404 |
| `/api/tracks/:id/play` | POST | Public | 30 / min / IP| Record a track play count | 200, 400, 404, 429 |
| `/api/search` | GET | Public | Standard | Search tracks by title / uploader | 200, 400 |

---

## 5. Frontend Route & Component Consumer Map

| Frontend Route / Component | Primary API Endpoints Consumed | Responsibilities |
| --- | --- | --- |
| `App.tsx` / `AuthContext` | `POST /api/auth/refresh`, `POST /api/auth/logout` | Session hydration, token lifecycle in memory. |
| `/login` | `POST /api/auth/login` | User login form, credential validation. |
| `/signup` | `POST /api/auth/signup` | User registration form. |
| `/` (Home Feed) | `GET /api/tracks`, `GET /api/me/feed` | Tabs for "Recent" tracks and "Following" feed. |
| `/search` | `GET /api/search?q=...` | Keyset track search results. |
| `/tracks/:id` | `GET /api/tracks/:id`, `GET /api/tracks/:id/like`, `POST /api/tracks/:id/play` | Full track page, audio player, like counter. |
| `/upload` | `POST /api/tracks` | Audio file upload with progress indication. |
| `/me` | `GET /api/me`, `PATCH /api/me`, `POST /api/me/password` | Private account settings and password update. |
| `/users/:id` | `GET /api/users/:id`, `GET /api/users/:id/tracks`, `PUT/DELETE /api/users/:id/follow` | Public creator profile, follower counts, uploads. |
| `PlayerBar` | `GET /api/tracks/:id/stream` | Persistent bottom audio streaming player. |
