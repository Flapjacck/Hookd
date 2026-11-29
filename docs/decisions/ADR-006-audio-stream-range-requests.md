# ADR-006: HTTP 206 Range Streaming through API

## Status
Accepted

## Context
Audio playback requires low latency and scrubbing support without downloading whole audio files before playback starts.

## Decision
Fastify serves audio playback via `GET /api/tracks/:id/stream`:
- Supports standard `Range: bytes=start-end` HTTP headers.
- Emits status `206 Partial Content` with `Content-Range` and `Accept-Ranges: bytes`.
- Proxies chunks directly from the MinIO audio stream to the client.

## Cloud Evolution
In production, presigned CloudFront / S3 URLs direct traffic away from the API servers. For the Docker Compose prototype, routing through Fastify preserves the single-entrypoint topology where only Nginx publishes port 8080 to the host.
