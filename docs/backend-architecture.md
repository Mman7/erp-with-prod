# Backend Architecture

## Overview

The backend is a TypeScript/Express modular monolith for authentication and production-order management. It uses Prisma 7 with PostgreSQL and follows Route -> Controller -> Service -> Repository -> Prisma.

## Technology

- Node.js + Express 5
- TypeScript with strict configuration
- Prisma 7 + PostgreSQL through `@prisma/adapter-pg`
- Zod strict validation
- JWT in an HttpOnly cookie
- bcryptjs password hashing
- Helmet, CORS, rate limiting, and cookie parsing
- Double-submit CSRF cookies and headers
- Vitest + Supertest

## Structure

```text
apps/backend/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── config/
│   ├── modules/auth/
│   ├── modules/production-orders/
│   ├── shared/errors/
│   ├── shared/middleware/
│   ├── shared/utils/
│   ├── app.ts
│   └── server.ts
├── tests/
├── .env.example
└── package.json
```

## Database

`User` stores a normalized unique email and bcrypt password hash. `ProductionOrder` stores a UUID, unique sequential order number, product name, positive quantity, status, due date, timestamps, and the authenticated user that created it.

Order numbers are formatted as `PO-000001`, `PO-000002`, and so on. The sequence increment and order insert execute in one Prisma transaction. Status values are `PENDING`, `IN_PROGRESS`, and `COMPLETED`. A production order can advance only `PENDING -> IN_PROGRESS -> COMPLETED`; status writes are conditional on the currently observed status so concurrent requests cannot bypass the transition rule.

Due-date API values use `YYYY-MM-DD`. The server validates them as real calendar dates and stores a Prisma `DateTime` value.

Run migrations from the backend package:

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend db:migrate:deploy
pnpm --filter @sudu-ai/backend db:migrate:status
pnpm --filter @sudu-ai/backend db:generate
```

## Authentication and CSRF

1. Registration validates and normalizes email/password, checks uniqueness, hashes the password, creates the user, and sets the authentication cookie.
2. Login verifies credentials generically, signs an HS256 JWT with configured issuer/audience, and sets an HttpOnly cookie.
3. `authenticate` verifies the cookie's signature, issuer, audience, and expiry and places the user ID in the request context.
4. Logout clears the authentication cookie.
5. `GET /api/auth/csrf` issues a readable `csrfToken` cookie and matching token data.
6. State-changing requests require `X-CSRF-Token` to match the CSRF cookie. When an Origin header is present, it must match `FRONTEND_URL`.

The credentialed frontend must set `withCredentials: true` and attach the CSRF header to POST, PUT, PATCH, and DELETE requests.

## API

### Health and Authentication

- `GET /api/health` - public health check.
- `GET /api/auth/csrf` - issue a CSRF token.
- `POST /api/auth/register` - create a user and authentication cookie.
- `POST /api/auth/login` - authenticate and create an authentication cookie.
- `POST /api/auth/logout` - clear the authentication cookie; authentication required.
- `GET /api/auth/me` - return safe current-user fields; authentication required.

### Production Orders

All order routes require authentication.

- `GET /api/orders` - list, search, filter, and paginate.
- `POST /api/orders` - create an order.
- `GET /api/orders/:id` - retrieve an order.
- `PUT /api/orders/:id` - edit PENDING or IN_PROGRESS orders.
- `PATCH /api/orders/:id` - advance PENDING -> IN_PROGRESS -> COMPLETED.
- `DELETE /api/orders/:id` - delete PENDING orders only.

The list query accepts `search`, `status`, `page`, and `pageSize`. Successful list responses include `data`, `pagination`, and `summary`. Mutating responses include `data` and may include `message`.

Success examples:

```json
{
  "success": true,
  "data": {}
}
```

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Error format:

```json
{
  "success": false,
  "message": "Invalid request data",
  "code": "VALIDATION_ERROR"
}
```

## HTTP and Error Codes

| Status | Code                                    | Meaning                                      |
| ------ | --------------------------------------- | -------------------------------------------- |
| 400    | `VALIDATION_ERROR`                      | Invalid body, query, parameters, or JSON     |
| 401    | `UNAUTHENTICATED`                       | Missing or invalid authentication            |
| 403    | `FORBIDDEN`                             | Invalid Origin or CSRF token                 |
| 404    | `NOT_FOUND`                             | Resource does not exist                      |
| 409    | `CONFLICT`                              | A status edit/delete restriction is violated |
| 413    | `PAYLOAD_TOO_LARGE`                     | JSON body exceeds 100 KB                     |
| 429    | `RATE_LIMIT_EXCEEDED` or `RATE_LIMITED` | API or authentication rate limit exceeded    |
| 500    | `INTERNAL_ERROR`                        | Unexpected server error                      |

Unexpected database errors are not returned to clients. Production responses do not include stack traces or SQL details.

## Security

- Helmet security headers
- Explicit CORS origin allowlist with credentials
- Protected order routes and protected auth endpoints
- 100 KB JSON body limit
- Global API and authentication-specific rate limits
- Zod strict schemas and Prisma parameterized queries
- Explicit creation/edit field mapping
- Centralized operational and internal errors
- Password hashes and stack traces excluded from responses

JWT secrets are environment-provided and must be at least 32 characters. The test suite uses fixed test-only secrets and database URLs.

## Testing

The backend test script migrates and runs against the separate PostgreSQL database `sudu_ai_test`. It must never be pointed at `sudu_ai` or a production database. Application test setup uses an isolated test database and validates configuration before destructive test cleanup.

```bash
pnpm --filter @sudu-ai/backend test
pnpm --filter @sudu-ai/backend typecheck
pnpm --filter @sudu-ai/backend lint
pnpm --filter @sudu-ai/backend build
```

Coverage includes registration, duplicate email, password hashing, login, logout, current-user lookup, CSRF, order list/detail/create/edit/delete, validation, status transitions, concurrent updates, sequential numbering, mass assignment, quantity limits, oversized bodies, CORS/CSRF, malformed IDs, and rate limiting.

## Running

From the repository root, copy the backend environment example and set a secure JWT secret:

```bash
cp apps/backend/.env.example apps/backend/.env
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend dev
```

Generate a local secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Known Limitations

- Shared authenticated users do not receive role-based authorization or per-user order ownership restrictions.
- Refresh tokens, organizations, tenants, and roles are not implemented.
- Priority Score and AI inference are omitted.
- The in-memory development/test rate limiter must be replaced by a shared limiter or API gateway across multiple backend instances.
- Docker, Redis, Kafka, independent services, and a load balancer are future infrastructure options, not current dependencies.
