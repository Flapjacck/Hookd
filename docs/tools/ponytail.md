# Ponytail: Code Simplification & Maintainability Guidelines

This document provides developer guidelines for maintaining a minimal, cohesive, and simplified codebase for **Hookd** based on the Ponytail engineering discipline.

---

## Core Principles

### 1. Minimal Abstractions (YAGNI)
- Question whether every new class, abstraction, or wrapper needs to exist.
- Solve the current requirement cleanly and stop. Do not build speculative hooks or generic frameworks for hypothetical future needs.
- If a native Fastify or Node.js API provides the feature, use it directly rather than wrapping it in a custom utility.

### 2. Standard-Library & Native Platform First
- Prefer native runtime modules (`node:crypto`, `node:fs`, `node:path`, `node:test`, `node:assert`) over external npm packages.
- Keep dependencies lean. Our backend avoids heavy ORMs by using parameterised SQL with the native `pg` pool.
- Use standard HTTP status codes and semantics (`200 OK`, `201 Created`, `204 No Content`, `206 Partial Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `413 Payload Too Large`, `415 Unsupported Media Type`, `416 Range Not Satisfiable`, `429 Too Many Requests`).

### 3. Strict File Size Modularity (<= 250 Lines)
- Functional source files (`.ts`, `.tsx`, `.js`) must strictly stay under **250 lines**, with a preferred target of **sub-150 lines**.
- When a module approaches 200 lines, split distinct responsibilities into cohesive siblings:
  - Extract JSON validation schemas into `*-schemas.ts`.
  - Extract database queries and helpers into domain-specific modules in `src/lib/`.
  - Keep route files focused entirely on parsing inputs, invoking domain helpers, and returning status codes.

### 4. Atomic Database Operations
- Avoid check-then-write race conditions in JavaScript application code.
- Combine ownership verification and state updates into single atomic SQL statements:
  ```sql
  -- Good: Atomic verification and update in one query
  UPDATE tracks SET title = $1, updated_at = now()
  WHERE id = $2 AND owner_id = $3
  RETURNING *;
  ```
- Use single-statement increments for counters:
  ```sql
  UPDATE tracks SET play_count = play_count + 1 WHERE id = $1 RETURNING play_count;
  ```

### 5. Automated Pre-Commit / Pre-PR Checklist
Before submitting code changes, verify:
1. `node scripts/check-file-lengths.cjs` passes with zero violations.
2. No unnecessary dependencies were introduced to `package.json`.
3. Dead code, unused imports, and debug console logs are eliminated.
4. All unit tests and type checks pass.
