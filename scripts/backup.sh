#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if (( $# > 1 )); then
  printf 'Usage: scripts/backup.sh [copy-to-dir]\n' >&2
  exit 2
fi

running_services="$(docker compose ps --status running --services)"
for service in db minio; do
  if ! grep -Fxq "$service" <<< "$running_services"; then
    printf 'Backup requires the %s service to be running. Start the stack with docker compose up -d.\n' "$service" >&2
    exit 1
  fi
done

backup_dir="backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$backup_dir/audio"

docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$backup_dir/db.dump"

absolute_audio_dir="$(cd "$backup_dir/audio" && pwd)"
docker compose run --rm --no-deps -T --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -v "$absolute_audio_dir:/backup" --entrypoint sh minio-init \
  -c 'aws --endpoint-url http://minio:9000 s3 sync "s3://$S3_BUCKET" /backup'

if (( $# == 1 )); then
  mkdir -p -- "$1"
  cp -a -- "$backup_dir" "$1/"
fi

dump_size="$(du -h "$backup_dir/db.dump" | cut -f1)"
audio_count="$(find "$backup_dir/audio" -type f | wc -l | tr -d '[:space:]')"
printf 'Backup folder: %s\nDatabase dump: %s\nAudio files: %s\n' "$backup_dir" "$dump_size" "$audio_count"
