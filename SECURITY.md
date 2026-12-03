# Security

This covers the Docker Compose prototype and the proposed AWS design.

## Implemented in the prototype

| Area | What we do | Where in the repo |
| --- | --- | --- |
| Passwords | Hash passwords with `bcryptjs` at cost 10. | `backend/src/lib/passwords.ts` |
| Tokens and cookies | Keep short-lived JWT access tokens in frontend memory. Store the refresh token in an HTTP-only cookie scoped to `/api/auth`; store only its SHA-256 hash in Postgres. Refresh tokens can be revoked. `COOKIE_SECURE=true` enables the Secure flag; it is off by default for plain HTTP in the prototype. | `frontend/src/api/client.ts`, `backend/src/lib/tokens.ts`, `backend/src/routes/auth/`, `db/init/001_schema.sql` |
| JWT secret | Refuse to start when `JWT_SECRET` is missing or shorter than 32 characters. | `backend/src/plugins/auth.ts` |
| Rate limits | Fastify limits login and password changes to 5 requests per minute, and play counts to 30 per minute per IP. Limits are in memory and apply per backend copy. | `backend/src/plugins/rate-limit.ts`, `backend/src/routes/auth/login.ts`, `backend/src/routes/me/password.ts`, `backend/src/routes/tracks/play.ts` |
| Track ownership | Get the owner id from the JWT. Check ownership in the SQL `WHERE` clause for track updates and deletes. | `backend/src/routes/tracks/create.ts`, `backend/src/routes/tracks/update.ts`, `backend/src/routes/tracks/delete.ts`, `backend/src/lib/tracks.ts` |
| Uploads | Require login. Limit files to 50 MB. Nginx allows 55 MB for form overhead so the backend can return 413. Check audio magic bytes; return 415 for non-audio. | `backend/src/routes/tracks/create.ts`, `backend/src/lib/audio.ts`, `backend/src/plugins/multipart.ts`, `frontend/nginx.conf` |
| Database access | The app role can `SELECT`, `INSERT`, `UPDATE` and `DELETE`, with no DDL privileges. Queries use parameters. | `db/init/002_app_role.sh`, `backend/src/` |
| Containers and images | Run the backend as `node`, Nginx as `nginx-unprivileged`, and MinIO using a Chainguard image. Compose does not set `privileged: true`. Images use version tags; MinIO is pinned by digest. | `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml` |
| Networks and storage | Put frontend and backend on `edge`; put backend, database and MinIO on `data`. Publish only port 8080. MinIO has no host port, and the audio bucket is private. | `docker-compose.yml`, `db/init/` |
| HTTP headers | Set `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN`. | `frontend/nginx.conf` |
| Logs | Redact passwords, cookies and the Authorization header. | `backend/src/server.ts` |
| Secrets | Keep secrets in the gitignored `.env`; `.env.example` contains placeholders. A Gitleaks scan of the full history found no leaks. Run the scan with: `docker run --rm -v "$PWD":/repo:ro zricethezav/gitleaks:v8.18.4 detect --source /repo --no-banner -v`. | `.gitignore`, `.env.example`, `README.md` |

## Known limits

The backend uses MinIO root keys. Rate limits are per backend copy. The local prototype does not use HTTPS.

## Proposed for AWS

- HTTPS through CloudFront and ACM.
- AWS WAF.
- Private subnets and security groups.
- Private S3 buckets with signed CloudFront links.
- An IAM role for the backend scoped to the audio bucket.
- AWS Secrets Manager.
- S3 encryption and versioning.
- Supabase over SSL with an IP allowlist.
- CloudWatch logs and alarms.

## Reporting a problem

Open a GitHub issue or contact the team. Do not post secrets in the issue.
