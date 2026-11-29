# Security Policy & Controls Analysis

This document outlines the security architecture, implemented controls, vulnerability disclosure guidelines, and cloud security trade-offs for **Hookd** (CP400V Final Project).

---

## 1. Implemented Prototype Controls vs. Proposed Cloud Controls

For the CP400V architecture investigation, security controls are categorized into those implemented directly in the local Docker Compose prototype and those proposed for the production AWS/cloud architecture:

| Security Dimension | Implemented in Prototype | Proposed for Cloud Architecture |
| --- | --- | --- |
| **Secrets Management** | `.env` file (gitignored), placeholder `.env.example`, env validation at boot | AWS Secrets Manager / HashiCorp Vault with IAM dynamic rotation |
| **Network Isolation** | Separate `edge` and `data` Docker networks; only port 8080 published | VPC private subnets, Security Groups, Network ACLs, no direct public IP on DB/workers |
| **Edge & DDoS Protection** | Nginx reverse proxy with request limits and body size caps | AWS CloudFront + AWS WAF (rate limiting, managed rule sets, Bot Control), AWS Shield |
| **Data in Transit** | HTTP over internal Compose networks (Docker virtual bridge) | TLS 1.3 enforced end-to-end via ACM certificates, HTTPS redirect |
| **Data at Rest** | Named Docker volumes (`pgdata`, `miniodata`) | AWS KMS customer-managed keys (CMK) for EBS, S3 bucket encryption, RDS storage encryption |
| **Authentication** | In-memory 15-min JWT + SHA-256 hashed HttpOnly refresh cookie | Same pattern backed by Redis session store or AWS Cognito / Supabase Auth |
| **Password Storage** | `bcryptjs` with work factor 10 | Argon2id or bcrypt with hardware-accelerated auth microservices |
| **Database Access** | Dedicated `app` PostgreSQL role with DML-only privileges (no DDL/drop) | RDS IAM Database Authentication, least-privilege service roles, connection pooling |
| **File Upload Defense** | Magic-byte inspection via `file-type`, 50 MB hard limit | S3 presigned POST with bucket antivirus scanning via AWS Lambda (ClamAV) |
| **Rate Limiting** | Fastify in-memory rate limiter per IP on auth and play count routes | Distributed rate limiting via Redis / WAF token bucket across all edge locations |

---

## 2. Deep-Dive: Prototype Security Controls

### 2.1 Zero Secrets in Git
- No API keys, passwords, database credentials, or secret keys are committed to Git history.
- The `.env.example` file contains only sanitized placeholders (e.g., `changeme`).
- Sensitive environment variables are validated at backend startup; missing or empty critical variables trigger an immediate graceful exit.

### 2.2 Network and Port Isolation
- The prototype uses two isolated bridge networks:
  - `edge`: Connects `frontend` (Nginx) and `backend` (Fastify).
  - `data`: Connects `backend`, `db` (Postgres), and `minio` (S3).
- **Only port `8080` is published to the host machine**. Postgres (5432), MinIO (9000/9001), and Fastify (3000) are never accessible directly from the host.

### 2.3 Defense in Depth for Authentication
- **Access Tokens**: Short-lived (15 minutes), signed using HMAC-SHA256. They are kept exclusively in JavaScript application memory, eliminating local storage token exfiltration attacks.
- **Refresh Tokens**: Random 64-character tokens stored as an `HttpOnly`, `SameSite=Strict` cookie bound to path `/api/auth`.
- **Database Leaks**: Only the SHA-256 hash of the refresh token is stored in the database. Even a full database dump yields zero valid session tokens.
- **Revocation**: Logging out or changing passwords immediately marks token hashes as revoked in PostgreSQL.

### 2.4 SQL Injection Defense
- All database queries are executed through the `pg` driver using explicit parameterized statements (`$1`, `$2`). No dynamic SQL string interpolation is permitted.
- The backend connects as `APP_DB_USER` (`app`), which is granted only `SELECT`, `INSERT`, `UPDATE`, `DELETE` on existing tables and cannot execute `CREATE`, `DROP`, or `ALTER`.

### 2.5 File Upload & Media Validation
- **Magic-Byte Sniffing**: Audio files are verified using `file-type` header inspection to detect valid audio encodings (MP3, WAV, FLAC, AAC, OGG). The client-supplied `Content-Type` header is never trusted.
- **Payload Caps**: Upload limits are enforced at both Nginx (`client_max_body_size 50M`) and Fastify (`limits: { fileSize: 50 * 1024 * 1024 }`).
- **Orphan Cleanup**: If a database insertion fails following an S3 upload, the backend catches the error and immediately deletes the newly created object in MinIO.

### 2.6 Rate Limiting
- Sensitive routes are protected via `@fastify/rate-limit`:
  - `POST /api/auth/login`: Limited to 5 requests per minute per IP to mitigate credential stuffing.
  - `POST /api/me/password`: Limited to 5 requests per minute per IP to prevent password guessing.
  - `POST /api/tracks/:id/play`: Limited to 30 requests per minute per IP to prevent artificial play count inflation.

---

## 3. Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it privately:
1. Do not create a public GitHub issue.
2. Email the repository maintainers directly with details, reproduction steps, and potential impact.
