# Backend Setup & Implementation Prompt - SuDu AI Production Order Dashboard

Use this prompt only for the current repository. The implemented database is PostgreSQL; do not switch it to SQLite.

## Objective

Set up or extend the backend with Node.js, Express 5, TypeScript, Prisma, PostgreSQL, Zod, JWT HttpOnly-cookie authentication, CSRF protection, and Vitest/Supertest testing.

## Current Architecture

Follow Route -> Controller -> Service -> Repository -> Prisma.

- Routes define endpoints and middleware composition.
- Controllers handle HTTP and call services.
- Services enforce business rules.
- Repositories contain Prisma operations.
- Shared middleware handles authentication, CSRF, validation, rate limiting, and errors.

## Technology

- pnpm workspace
- `@sudu-ai/backend` package
- PostgreSQL 14+
- Prisma 7 with `@prisma/adapter-pg`
- Express 5
- Zod
- JWT in an HttpOnly `authToken` cookie
- bcryptjs
- Helmet and explicit CORS
- Double-submit CSRF protection
- Vitest and Supertest

## Database

The current schema includes:

- `User`: normalized unique email and password hash
- `ProductionOrder`: UUID, unique sequential order number, product name, quantity, status, due date, timestamps, and creator
- `OrderNumberSequence`: persisted singleton sequence state

Use Prisma migrations. Generate order numbers in a transaction. Use conditional writes for status transitions. Persist due dates as Prisma `DateTime`, while accepting and validating `YYYY-MM-DD` calendar strings.

## Authentication

Implement or preserve:

- `GET /api/auth/csrf`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Use environment-provided JWT secrets of at least 32 characters. Verify signature, expiry, issuer, and audience. Never return password hashes. Protect order endpoints with authentication middleware.

## CSRF and CORS

- Credentialed frontend requests use `withCredentials: true`.
- State-changing requests send `X-CSRF-Token`.
- The Origin header must match `FRONTEND_URL` when present.
- CORS must use an explicit origin allowlist and credentials.
- Cookie security must use production `Secure` settings and configured `SameSite` behavior.

## API

Public:

- `GET /api/health`
- `GET /api/auth/csrf`
- `POST /api/auth/register`
- `POST /api/auth/login`

Authenticated:

- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/:id`
- `PATCH /api/orders/:id`
- `DELETE /api/orders/:id`

Order list parameters are `search`, `status`, `page`, and `pageSize`. Status transitions are only PENDING -> IN_PROGRESS -> COMPLETED. Completed orders cannot be edited; IN_PROGRESS and COMPLETED orders cannot be deleted.

Use strict Zod schemas. Enforce positive integer quantity with an application limit of 1,000,000 and product-name length of 120 characters. Reject protected fields through strict schemas.

## Validation and Errors

Use:

- 400 `VALIDATION_ERROR`
- 401 `UNAUTHENTICATED`
- 403 `FORBIDDEN`
- 404 `NOT_FOUND`
- 409 `CONFLICT`
- 413 `PAYLOAD_TOO_LARGE`
- 429 `RATE_LIMIT_EXCEEDED` or `RATE_LIMITED`
- 500 `INTERNAL_ERROR`

Never expose stack traces, SQL errors, database URLs, or password hashes.

## Testing and Commands

Run:

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend test
pnpm --filter @sudu-ai/backend typecheck
pnpm --filter @sudu-ai/backend lint
pnpm --filter @sudu-ai/backend build
```

Tests must use `sudu_ai_test` or another explicitly isolated PostgreSQL test database. Never run destructive test cleanup against development or production databases.

## Definition of Done

- PostgreSQL and migrations work.
- Authentication and CSRF work end to end.
- All order CRUD and status operations are implemented.
- Invalid transitions and protected-field edits are rejected.
- Tests, lint, typecheck, and build pass.
- Architecture documentation reflects the implemented system.
