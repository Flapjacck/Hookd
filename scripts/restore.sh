#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if (( $# != 1 )) || [[ ! -f "$1/db.dump" || ! -d "$1/audio" ]]; then
  printf 'Usage: scripts/restore.sh backups/<timestamp> (folder must contain db.dump and audio/)\n' >&2
  exit 2
fi

backup_dir="$(cd "$1" && pwd)"
backend_stopped=0
restart_backend() {
  local status=$?
  trap - EXIT
  if (( backend_stopped )); then
    if ! docker compose start backend; then
      printf 'Failed to restart the backend service.\n' >&2
      (( status != 0 )) || status=1
    fi
  fi
  exit "$status"
}
trap restart_backend EXIT

backend_stopped=1
docker compose stop backend

docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' < "$backup_dir/db.dump"

docker compose run --rm --no-deps -T --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$backup_dir/audio:/backup:ro" --entrypoint sh minio-init \
  -c 'aws --endpoint-url http://minio:9000 s3 sync /backup "s3://$S3_BUCKET"'

docker compose start backend
backend_stopped=0
printf 'Restore done\n'
