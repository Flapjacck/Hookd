# ADR-007: Multipart Audio Uploads with Magic-Byte Validation

## Status
Accepted

## Context
User-uploaded audio files must be validated for type and size to prevent denial of service and file spoofing attacks.

## Decision
Enforce validation at multiple layers:
1. **Payload size**: Hard 50 MB limit enforced at both Nginx (`client_max_body_size`) and Fastify (`@fastify/multipart`).
2. **Magic-byte detection**: Inspect file headers via `file-type` to detect actual audio encodings (MP3, WAV, FLAC, AAC, OGG) rather than relying on client-supplied `Content-Type` headers or file extensions.
3. **Transaction safety**: Stream and store object in MinIO before database row insertion; if database insertion fails, immediately delete the orphaned S3 object.
