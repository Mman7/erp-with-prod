# Backend Architecture

## Overview

The backend is a TypeScript/Express modular monolith for authentication and production-order management. It uses Prisma 7 with SQLite and follows Route → Controller → Service → Repository → Prisma for domain behavior.

## Technology

- Node.js + Express 5
- TypeScript with strict NodeNext configuration
- Prisma 7 + SQLite through `@prisma/adapter-better-sqlite3`
- Zod validation
- JWT in an HttpOnly cookie
- bcryptjs password hashing
- Helmet, CORS, rate limiting, cookie parsing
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
│   ├── modules/
│   │   ├── auth/
│   │   └── production-orders/
│   ├── shared/
│   │   ├── errors/
│   │   ├── middleware/
│   │   └── utils/
│   ├── app.ts
│   └── server.ts
├── tests/
├── .env.example
└── package.json
```

## Database

`User` stores a normalized unique email and bcrypt password hash. `ProductionOrder` stores the UUID, unique order number, product name, positive quantity, status, due date, and timestamps.

Status values are `PENDING`, `IN_PROGRESS`, and `COMPLETED`. A production order may advance only `PENDING → IN_PROGRESS → COMPLETED`.

Run migrations from the backend package:

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend db:migrate:deploy
pnpm --filter @sudu-ai/backend db:migrate:status
pnpm --filter @sudu-ai/backend db:generate
```

## Authentication

1. `POST /api/auth/register` validates and normalizes email/password, checks uniqueness, hashes the password, and creates the user.
2. `POST /api/auth/login` verifies credentials without distinguishing user existence from password failure.
3. Successful login/register sets an HttpOnly `authToken` cookie containing a signed HS256 JWT.
4. `authenticate` verifies signature, issuer, audience, and expiry, then places the user ID in `request.userId`.
5. `GET /api/auth/me` returns safe user fields only.
6. `POST /api/auth/logout` clears the authentication cookie.

JWT secrets must be environment-provided and at least 32 characters. No fallback secret is accepted. The cookie is `Secure` in production and uses `SameSite` from configuration.

## CSRF

The backend uses double-submit CSRF protection.

1. `GET /api/auth/csrf` creates a random token and sets a readable `csrfToken` cookie.
2. State-changing requests must send `X-CSRF-Token` with the same value.
3. Unsafe requests also require an Origin that matches `FRONTEND_URL` when Origin is present.

For credentialed frontend requests, clients must set `withCredentials: true` and send the CSRF header.

## API

### Health

- `GET /api/health` - public health check.

### Authentication

- `GET /api/auth/csrf` - issue a CSRF token.
- `POST /api/auth/register` - create a user and authentication cookie.
- `POST /api/auth/login` - authenticate and create an authentication cookie.
- `POST /api/auth/logout` - clear the authentication cookie.
- `GET /api/auth/me` - return the authenticated user.

### Production Orders

- `GET /api/orders` - list orders; supports `search`, `status`, `page`, and `pageSize`.
- `POST /api/orders` - create an order.
- `PATCH /api/orders/:id` - advance an order status.

All order routes require authentication.

Success responses use:

```json
{
  "success": true,
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "message": "Invalid request data",
  "code": "VALIDATION_ERROR"
}
```

## Security

- Helmet security headers
- Explicit CORS allowlist with credentials enabled
- Authentication and order route protection
- `100kb` JSON body limit
- Authentication rate limiting
- Zod strict schemas and parameterized Prisma queries
- Explicit response field mapping
- Centralized operational and internal errors
- No password hashes or stack traces in responses

## Testing

Tests use an isolated `test.db` database. The test script applies migrations, runs Vitest/Supertest, and clears test data between cases.

```bash
pnpm --filter @sudu-ai/backend test
pnpm --filter @sudu-ai/backend typecheck
pnpm --filter @sudu-ai/backend lint
pnpm --filter @sudu-ai/backend build
```

Coverage includes registration, duplicate email, password hashing, login failure/success, missing and invalid cookies, logout, `/me`, CSRF, order listing/creation, validation, database persistence, authentication, malformed IDs, and status transitions.

## Running

Copy `.env.example` to `.env`, set a secure JWT secret, and run:

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend dev
```

Generate a secret using an appropriate local cryptographic tool, for example:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

In production, set `NODE_ENV=production`, a real database URL, HTTPS frontend origin, `COOKIE_SAME_SITE=none` only when cross-site cookies are required, and a unique secret with issuer/audience configuration.

## Known Limitations

- SQLite has a single-writer concurrency limitation.
- The existing Vue dashboard does not yet send credentials or CSRF headers and remains a backend integration follow-up.
- Priority Score is intentionally omitted.
- Refresh tokens, roles, organizations, and tenants are not implemented.
- The in-memory development rate limiter should be replaced by a shared limiter or gateway for multiple backend instances.
