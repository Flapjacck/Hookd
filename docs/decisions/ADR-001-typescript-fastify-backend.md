# ADR-001: Backend in TypeScript and Fastify

## Status
Accepted

## Context
The project requires a high-performance backend API serving as the cloud stand-in for microservices running on Kubernetes (EKS). The team sought consistency across frontend and backend languages while maintaining strong typing and low overhead.

## Decision
Build the API using **TypeScript** on **Fastify**:
- **Same language**: TypeScript shares types and validation constructs conceptually with the React frontend.
- **Fastify performance**: Low overhead, built-in schema-based serialization and validation (via AJV), and native plugin architecture.
- **Cost**: Requires a TypeScript build step (`tsc`), handled automatically in the backend Dockerfile.

## Consequences
- Clean compile-time type safety for database models and route parameters.
- Fastify encapsulates logging and lifecycle hooks cleanly.
- Strict transpilation step required prior to running production containers.
