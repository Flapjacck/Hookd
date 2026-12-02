# Hookd

Audio streaming app for CP400V Cloud Computing. Everything runs in Docker Compose.

## Prerequisites

- Docker Engine and Docker Compose
- Node.js 22 (for the scripts in `scripts/`)
- pnpm 10 (only for `scripts/verify.cjs`; install with `npm i -g pnpm`)

## Setup

```sh
cp .env.example .env
docker compose up --build -d
```

App: [http://localhost:8080](http://localhost:8080)

```sh
curl http://localhost:8080/api/health
# {"status":"ok","db":"ok","storage":"ok","instance":"<container id>"}
```

## Sign up

```sh
curl -i -c cookies.txt \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","password":"password123","displayName":"You"}' \
  http://localhost:8080/api/auth/signup
```

Response **201**: `{ "accessToken": "...", "user": { "id", "email", "displayName", "bio", "role", "createdAt" } }`. The `refresh_token` cookie is set for `/api/auth`.

## Log in

```sh
curl -i -c cookies.txt \
  -H 'content-type: application/json' \
  -d '{"email":"admin@example.com","password":"changeme"}' \
  http://localhost:8080/api/auth/login
```

Response **200** with the same body shape as sign up. The `refresh_token` cookie is set for `/api/auth`. Wrong email or password returns **401** with `{ "error": "Invalid email or password" }`. Login is limited to **5 tries per minute per IP**; the sixth attempt returns **429**.

## Refresh

After sign up or login, keep using the same cookie jar:

```sh
curl -i -b cookies.txt -c cookies.txt \
  -X POST \
  http://localhost:8080/api/auth/refresh
```

Response **200** with the same body shape as login (`accessToken` and `user`). The role in the new JWT comes from the database. The refresh cookie is unchanged. Missing, unknown, revoked, or expired refresh tokens return **401** with `{ "error": "Unauthorized" }` and clear the cookie.

## Log out

```sh
curl -i -b cookies.txt -c cookies.txt \
  -X POST \
  http://localhost:8080/api/auth/logout
```

Always **204** with no body. When the cookie is present, the server revokes that refresh token and clears the cookie. A later refresh then returns **401**.

## Your profile

```sh
curl -H "Authorization: Bearer <accessToken>" \
  http://localhost:8080/api/me

curl -X PATCH \
  -H "Authorization: Bearer <accessToken>" \
  -H 'content-type: application/json' \
  -d '{"displayName":"New Name","bio":"Hello"}' \
  http://localhost:8080/api/me
```

Both return **200** with `{ "id", "email", "displayName", "bio", "role", "createdAt" }`. Email is only returned to its owner.

`PATCH` accepts `displayName` (1-50 characters, trimmed) and `bio` (up to 500 characters, trimmed). Send at least one. Any other field (including `role` and `email`), an empty body, a blank `displayName` or a too-long value returns **400** (Fastify validation errors, or `{ "error": "Bad Request" }` for a blank name). A missing, invalid or expired token, or a user that no longer exists, returns **401** with `{ "error": "Unauthorized" }`.

## Change password

```sh
curl -i -b cookies.txt -c cookies.txt \
  -X POST \
  -H "Authorization: Bearer <accessToken>" \
  -H 'content-type: application/json' \
  -d '{"currentPassword":"old-password","newPassword":"new-password"}' \
  http://localhost:8080/api/me/password
```

Response **204** with no body on success. All refresh tokens for the account are revoked and this browser receives a fresh `refresh_token` cookie, so other devices are logged out on their next refresh. Access tokens already issued still work until they expire (up to 15 minutes).

A wrong current password returns **401** with `{ "error": "Current password is incorrect" }`. A missing, invalid or expired token returns **401** with `{ "error": "Unauthorized" }`.

A `newPassword` outside 8–72 characters or any extra field in the body returns **400**. More than 5 attempts per minute returns **429**.

Copy `.env.example` to `.env` and set at least `APP_DB_USER`, `APP_DB_PASSWORD`, `S3_BUCKET`, `S3_REGION`, and `JWT_SECRET` (32+ characters; defaults are fine for local work).

## Public profiles

```sh
curl http://localhost:8080/api/users/<id>
```

Response **200**: `{ "id", "displayName", "bio", "createdAt", "followerCount", "followingCount", "trackCount" }`. No login is required. Email and role are never included.

A non-UUID id (for example `/api/users/not-a-uuid`) returns **400** with `{ "error": ... }`. An id that is a valid UUID but not in the database returns **404** with `{ "error": "Not Found" }`.

## Follow accounts

```sh
curl -X PUT -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/users/<user-id>/follow
curl -X DELETE -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/users/<user-id>/follow
curl -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/users/<user-id>/follow
```

Follow and unfollow return **200** with `{ "following": <boolean>, "followerCount": <n> }`; status returns **200** with `{ "following": <boolean> }`. All three routes require login (**401**). Invalid ids return **400**, following yourself returns **400**, and a missing user returns **404**. Repeating follow or unfollow is safe.

## Upload a track

```sh
curl -X POST \
  -H "Authorization: Bearer <accessToken>" \
  -F 'title=My song' \
  -F 'description=A short description' \
  -F 'file=@song.mp3;type=audio/mpeg' \
  http://localhost:8080/api/tracks
```

Response **201**: `{ "id", "title", "description", "contentType", "sizeBytes", "playCount", "likeCount", "createdAt", "updatedAt", "owner" }`. Missing or invalid form fields return **400**, a missing or invalid token returns **401**, files over 50 MB return **413**, and an unsupported client or detected audio type returns **415**.

## Browse tracks

```sh
curl 'http://localhost:8080/api/tracks?limit=20&before=<track-id>'
curl http://localhost:8080/api/tracks/<track-id>
curl 'http://localhost:8080/api/users/<user-id>/tracks?limit=20&before=<track-id>'
```

All routes are public. The list routes return `{ "tracks": [ ... ], "nextBefore": "<track-id>" | null }`, newest first. `limit` is optional (default **20**, maximum **50**) and `before` is an optional track id from `nextBefore`. A track response contains `{ "id", "title", "description", "contentType", "sizeBytes", "playCount", "likeCount", "createdAt", "updatedAt", "owner" }`.

An invalid id, invalid query, or unknown `before` cursor returns **400**. A missing track or user returns **404**. Successful list and get requests return **200**.

## Search tracks

```sh
curl 'http://localhost:8080/api/search?q=lofi&limit=20&before=<track-id>'
```

Search is public and matches part of a track title or uploader name, case-insensitively. `q` must be 2 to 100 characters. Paging matches the home list.

## Like tracks

```sh
curl -X PUT -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/tracks/<track-id>/like
curl -X DELETE -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/tracks/<track-id>/like
curl -H "Authorization: Bearer <accessToken>" http://localhost:8080/api/tracks/<track-id>/like
curl -H "Authorization: Bearer <accessToken>" 'http://localhost:8080/api/me/likes?limit=20&before=<track-id>'
curl -H "Authorization: Bearer <accessToken>" 'http://localhost:8080/api/me/feed?limit=20&before=<track-id>'
```

The feed shows the newest tracks from accounts you follow.

Like and unlike return **200** with `{ "liked": <boolean>, "likeCount": <n> }`; status returns **200** with `{ "liked": <boolean> }`. The liked tracks list returns the usual `{ "tracks": [...], "nextBefore": ... }` page, newest likes first, and includes `likeCount` on each track. All four routes require login (**401**); invalid ids or paging return **400**, and a missing track on the per-track routes returns **404**.

## Edit or delete a track

```sh
curl -X PATCH \
  -H "Authorization: Bearer <accessToken>" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Renamed song","description":"Updated description"}' \
  http://localhost:8080/api/tracks/<track-id>

curl -X DELETE \
  -H "Authorization: Bearer <accessToken>" \
  http://localhost:8080/api/tracks/<track-id>
```

Only the owner can edit or delete a track. PATCH returns **200** with the updated track and DELETE returns **204**. Invalid input returns **400**, a missing or invalid token returns **401**, another user's track returns **403**, and a missing track returns **404**.

## Stream or download a track

```sh
curl -r 0-99 -o part.bin -D - http://localhost:8080/api/tracks/<track-id>/stream
curl -OJ http://localhost:8080/api/tracks/<track-id>/download
```

Both routes are public. Without a Range header they return **200** with the whole file. A single Range returns **206** with `Content-Range`; a bad or out-of-bounds range returns **416**. Download adds `Content-Disposition: attachment` with a filename made from the title. An invalid id returns **400**, and a missing track returns **404**.

## Count a play

```sh
curl -X POST http://localhost:8080/api/tracks/<track-id>/play
```

The route is public and returns **200** with `{ "playCount": <n> }`. An invalid id returns **400**, and a missing track returns **404**. More than 30 calls a minute from one IP returns **429**. The new count shows up as `playCount` in `GET /api/tracks/:id`.

## What’s in the stack

| Service  | Role in the prototype        |
| -------- | ---------------------------- |
| frontend | Nginx + React (stand-in for CloudFront, the load balancer and the S3 frontend bucket) |
| backend  | Fastify API running as two copies (EKS stand-in) |
| db       | Postgres 16, init SQL in `db/init/`, `pgdata` volume (Supabase stand-in) |
| minio    | S3-compatible audio storage (`audio` bucket); no host port |
| minio-init | One-shot AWS CLI job that creates the audio bucket, then exits |

Only port **8080** is published to the host. Backend, Postgres, and MinIO sit on an internal `data` network.

## Two backend copies

Two backend copies stand in for several EKS pods behind the load balancer.

Check that both copies are up:

```sh
docker compose ps backend
```

See both copies answer. The `instance` value should switch:

```sh
for i in 1 2 3 4 5 6; do curl -s localhost:8080/api/health; echo; done
```

Stop one copy:

```sh
docker stop $(docker compose ps -q backend | head -n 1)
```

Run the same loop again. Every reply should still be ok. Bring the copy back:

```sh
docker compose up -d
```

Rate limits count separately in each copy.

## Backup and restore

Local backups support 3-2-1; in the cloud, Supabase backups and S3 versioning cover this.

```sh
scripts/backup.sh
scripts/backup.sh /some/other/folder
scripts/restore.sh backups/<timestamp>
```

To test restoring after wiping the stack:

```sh
docker compose down -v
docker compose up -d
scripts/restore.sh backups/<timestamp>
```

These scripts need bash. On Windows, use Git Bash or WSL.

## Secrets

Secrets live only in `.env`, which git ignores. `.env.example` has placeholders only.

For anything beyond local testing, change every `changeme` value and set `JWT_SECRET` with `openssl rand -base64 48`.

Scan the full history with Gitleaks:

```sh
docker run --rm -v "$PWD":/repo:ro zricethezav/gitleaks:v8.18.4 detect --source /repo --no-banner -v
```

## Demo data

The seed creates 4 demo artists with tracks, likes, follows and plays.

```sh
docker compose up -d
node scripts/seed-demo.cjs
```

All accounts use the password `hookd-demo-2026`. These accounts are for local demos only. Running the seed twice is safe.

To start over from an empty stack, run `docker compose down -v`, then `docker compose up -d`, then seed again.

Log in as `maya@example.com` to see a following feed.

## Database

Open a shell in Postgres:

```sh
docker compose exec db psql -U postgres -d app
```

List tables: `\dt`

Init scripts in `db/init/` run only the first time the `pgdata` volume is created. After schema changes, reset data:

```sh
docker compose down -v
docker compose up --build
```

The backend connects as the limited `APP_DB_USER` role (no DDL). Admin user comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`.

## Storage

MinIO holds the `audio` bucket (name from `S3_BUCKET` in `.env`). The backend uses the AWS SDK with `S3_ENDPOINT` pointed at MinIO.

Smoke test from the running backend container:

```sh
docker compose exec backend node dist/scripts/storage-smoke.js
```

## Verify it works

Start the stack and run the live checks:

```sh
docker compose up -d --build
node scripts/smoke.cjs
```

Use `node scripts/smoke.cjs --no-restart` to skip the persistence restart.

| Check | What it proves |
| --- | --- |
| health | Database and storage are ok |
| ports | Only frontend port 8080 is published |
| replicas | Both backend copies answer |
| end to end | Signup, upload, Range stream, like and search work |
| persistence | Track, like and audio survive down and up |
| cleanup | The test track is deleted |

Run these commands for the demo video:

| Commands | What it shows |
| --- | --- |
| `curl -i http://localhost:8080/api/health` | Database and storage are ok |
| `docker compose ps` | Only `frontend` publishes port 8080 |
| `for i in 1 2 3 4 5 6; do curl -s localhost:8080/api/health; echo; done` | `instance` switches between backend copies |
| `node scripts/seed-demo.cjs` | Creates demo content to check against |
| `docker compose down` then `docker compose up -d`, then `curl -r 0-99 -o /dev/null -w '%{http_code}\n' 'http://localhost:8080/api/tracks/<track-id>/stream'` | The same seeded track still streams after restart |
| `docker compose stop db`, `curl -i http://localhost:8080/api/health`, then `docker compose start db` | Health returns 503 while the database is stopped, then returns to ok |

`docker compose down -v` wipes the data, so use it only when you mean to reset.

## Verification & Code Quality

Run the full verification suite locally before committing or opening pull requests:

Install dependencies first:

```sh
cd backend && pnpm install
cd ../frontend && pnpm install
```

Then run the checks:

```sh
# Cross-platform verification (file lengths <= 250 lines, builds, lints, tests)
node scripts/verify.cjs

# Or on Unix / Bash
bash scripts/verify.sh
```

`node scripts/verify.cjs --live` adds the live checks.

- **Architecture & API Contracts:** See [`docs/architecture.md`](docs/architecture.md) for network maps, request sequence diagrams, and endpoint specifications.
- **Security Policy:** See [`SECURITY.md`](SECURITY.md) for prototype vs. cloud security controls and vulnerability handling.
- **Architecture Decisions:** See [`docs/decisions/`](docs/decisions/README.md) for all accepted ADRs.
- **Code Simplification:** See [`docs/tools/ponytail.md`](docs/tools/ponytail.md) for maintainability and modularity rules.

## Continuous integration

GitHub Actions runs on pull requests and pushes to `main`:

| Workflow | What it checks |
| -------- | -------------- |
| [Backend](.github/workflows/backend.yml) | `pnpm test`, `pnpm build`, applying `db/init/` to Postgres 16 (schema, app role, admin seed), building the backend image, and `docker compose config` |
| [Frontend](.github/workflows/frontend.yml) | `pnpm build`, `pnpm lint` and building the frontend image (unit tests not added yet) |

Each workflow only runs when files under that service change. The backend workflow also runs for `db/`, `docker-compose.yml` and `.env.example`. Use **Actions → Run workflow** to trigger either one manually.
