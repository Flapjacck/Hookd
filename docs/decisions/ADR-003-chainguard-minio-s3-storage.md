# ADR-003: Chainguard MinIO for Local S3 Audio Storage

## Status
Accepted

## Context
Audio files require persistent object storage. In production, AWS S3 is the target. In local Docker Compose, MinIO provides an S3-compatible API. However, official `minio/minio` images were removed from Docker Hub.

## Decision
Use `cgr.dev/chainguard/minio` pinned by cryptographic digest (`sha256:bd92a45b...`) with an `amazon/aws-cli` container (`minio-init`) to ensure the `audio` bucket exists on startup:
- Chainguard provides hardened, low-vulnerability, minimal container images.
- The backend interacts with MinIO using the official `@aws-sdk/client-s3` library, ensuring seamless portability to real AWS S3.
- No public host port is bound; MinIO sits strictly on the internal `data` network.

## Consequences
- Zero port exposure on the host for raw object storage.
- Backend code requires only environment variable changes (`S3_ENDPOINT`) to transition from local prototype to cloud S3.
