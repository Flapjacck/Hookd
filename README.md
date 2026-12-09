# Hookd

Hookd is an audio streaming app for CP400V Cloud Computing at Laurier in Fall 2026. Users can sign up, upload tracks, stream with seeking, like, follow and search. Everything runs in Docker Compose.

Group members: Matthew Barber, Tyler Houmphavong, Spencer Kelly, Qianli Nie, Nick Shahbaz.

## Links

- [Demo video (YouTube)](https://youtu.be/jLhzZ17UTFA)
- [Final report (PDF)](docs/report/CP400V_Hookd_Final_Report.pdf)
- [Presentation slides (PPTX)](docs/report/Hookd_Demo_Slides.pptx)
- [Architecture diagrams](docs/diagram/)
  - ![Proposed AWS architecture](docs/diagram/1-cloud.png)
    *Proposed AWS design.*
  - ![Compose prototype architecture](docs/diagram/2-prototype.png)
    *This Compose prototype.*
- [Architecture decisions](docs/decisions/README.md)
- [API reference](docs/api.md)
- [Security](SECURITY.md)

## Prerequisites

- [Docker Engine](https://docs.docker.com/engine/install/) and [Docker Compose](https://docs.docker.com/compose/install/)
- [Node.js 22](https://nodejs.org/) for the scripts in `scripts/`
- [pnpm 10](https://pnpm.io/installation), only for `scripts/verify.cjs`
- [Git Bash](https://git-scm.com/downloads) or [WSL](https://learn.microsoft.com/windows/wsl/install) on Windows for the `.sh` scripts

## Quick start

Copy the example environment file, then start the stack:

```sh
cp .env.example .env
docker compose up --build -d
```

Set at least `APP_DB_USER`, `APP_DB_PASSWORD`, `S3_BUCKET`, `S3_REGION` and `JWT_SECRET` in `.env`.

Open [http://localhost:8080](http://localhost:8080). Check the service health:

```sh
curl http://localhost:8080/api/health
# {"status":"ok","db":"ok","storage":"ok","instance":"<container id>"}
```

## Demo data

The seed creates 4 demo artists with tracks, likes, follows and plays.

```sh
docker compose up -d
node scripts/seed-demo.cjs
```

All accounts use the password `hookd-demo-2026`. These accounts are for local demos only. Running the seed twice is safe.

To start over from an empty stack, run `docker compose down -v`, then `docker compose up -d`, then seed again.

Log in as `maya@example.com` to see a following feed. The seeded admin account uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

## What's in the stack

| Service | Role in the prototype |
| --- | --- |
| frontend | Nginx + React (stand-in for CloudFront, the load balancer and the S3 frontend bucket) |
| backend | Fastify API running as two copies (EKS stand-in) |
| db | Postgres 16, init SQL in `db/init/`, `pgdata` volume (Supabase stand-in) |
| minio | S3-compatible audio storage (`audio` bucket); no host port |
| minio-init | One-shot AWS CLI job that creates the audio bucket, then exits |

Only port **8080** is published to the host. The `edge` network connects the frontend and backend; the `data` network connects the backend, database and MinIO.

The stack uses [Fastify](https://fastify.dev/), [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [PostgreSQL 16](https://www.postgresql.org/), [MinIO](https://min.io/) and [Nginx](https://nginx.org/).

## Demo checks

Two backend copies stand in for several EKS pods behind the load balancer. Check that both copies are up:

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

## Database

Open a shell in Postgres with `docker compose exec db psql -U postgres -d app`. Init scripts in `db/init/` run only the first time the `pgdata` volume is created. The backend uses the limited `APP_DB_USER` role. The admin user comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.

## Storage

MinIO holds the private `audio` bucket named by `S3_BUCKET` in `.env`. The backend uses the AWS SDK with `S3_ENDPOINT` pointed at MinIO. Check storage from the backend container with `docker compose exec backend node dist/scripts/storage-smoke.js`.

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

Install dependencies first:

```sh
cd backend && pnpm install
cd ../frontend && pnpm install
```

Run the checks:

```sh
node scripts/verify.cjs
bash scripts/verify.sh
```

`node scripts/verify.cjs --live` adds the live checks.

## Continuous integration

GitHub Actions runs on pull requests and pushes to `main`:

| Workflow | What it checks |
| --- | --- |
| [Backend](.github/workflows/backend.yml) | `pnpm test`, `pnpm build`, applying `db/init/` to Postgres 16 (schema, app role, admin seed), building the backend image, and `docker compose config` |
| [Frontend](.github/workflows/frontend.yml) | `pnpm build`, `pnpm lint` and building the frontend image (unit tests not added yet) |

Each workflow only runs when files under that service change. The backend workflow also runs for `db/`, `docker-compose.yml` and `.env.example`. Use **Actions → Run workflow** to trigger either one manually.

## Repo layout

```text
backend/             API service
frontend/            web app
db/init/             database schema, app role and admin seed
docs/                API reference, diagrams, architecture decisions, report and slides
scripts/             setup, demo, backup and verification scripts
.github/workflows/   CI workflows
```

See the [backend README](backend/README.md) and [frontend README](frontend/README.md).
