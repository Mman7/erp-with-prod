# Backend Feature, Business Logic & Security Specification

## SuDu AI — Production Order Management API

Act as a senior backend engineer with experience building secure, maintainable enterprise applications.

Your responsibility is to implement the backend for the SuDu AI Production Order Management Dashboard.

The system should provide reliable production order management through a REST API.

The assessment focuses on:

- Correct business logic.
- Data integrity.
- Secure API design.
- Input validation.
- Error handling.
- Automated testing.
- Maintainable architecture.
- Scalability considerations.

Do not overengineer the application.

---

## 1. Technology Stack

Use:

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod
- Vitest
- Supertest

Use pnpm if the existing repository uses it.

Inspect the repository before changing any configuration.

Do not replace existing working project configurations unnecessarily.

## 2. Backend Architecture

Follow this separation:

Route → Controller → Service → Repository → Database

Responsibilities:

### Routes

- Define HTTP endpoints.
- Register middleware.
- Connect endpoints to controllers.

### Controllers

- Handle HTTP requests and responses.
- Extract validated request data.
- Call services.
- Do not contain business rules.

### Services

- Implement business logic.
- Enforce status transitions.
- Coordinate repository operations.
- Handle business-level validation.

### Repositories

- Encapsulate database queries.
- Use Prisma.
- Avoid HTTP-specific logic.

### Database

- PostgreSQL through Prisma.

Keep the application as a modular monolith.

Do not introduce microservices or unnecessary infrastructure.

## 3. Production Order Data Model

Implement a ProductionOrder model.

Required fields:

| Field       | Type     | Rules                            |
| ----------- | -------- | -------------------------------- |
| id          | String   | UUID, primary key                |
| orderNumber | String   | Unique human-readable identifier |
| productName | String   | Required                         |
| quantity    | Int      | Positive integer                 |
| status      | Enum     | Default PENDING                  |
| dueDate     | DateTime | Required                         |
| createdAt   | DateTime | Automatically generated          |
| updatedAt   | DateTime | Automatically updated            |

Status enum:

- PENDING
- IN_PROGRESS
- COMPLETED

Requirements:

- Use UUIDs for internal IDs.
- Use separate human-readable order numbers.
- Enforce unique order numbers at database level.
- Add indexes where useful.
- Do not trust client-provided system fields.
- Preserve data integrity when updating orders.

Order number example:

PO-000001

PO-000002

PO-000003

Order number generation must be safe under concurrent creation.

Do not use an in-memory counter or a simple `count() + 1` approach.

Use a database-safe sequence or equivalent strategy and test its behavior.

## 4. Required API Features

Implement these endpoints.

## 4.1 Health Check

GET `/api/health`

Return API health status.

Do not expose environment variables, secrets or internal infrastructure information.

## 4.2 Get Production Orders

GET `/api/orders`

Requirements:

- Return all production orders.
- Sort by createdAt descending.
- Return an empty array when no records exist.
- Return all fields required by the frontend.
- Handle database failures safely.

The current implementation supports pagination and optional status/search query parameters. Keep the list contract structured for bounded pages and future filtering.

## 4.3 Create Production Order

POST `/api/orders`

Expected request:

{
"productName": "Steel Frame",
"quantity": 100,
"dueDate": "2026-12-20"
}

Validation:

Product name:

- Required.
- Must be a string.
- Trim whitespace.
- Reject empty values.
- Apply a reasonable maximum length.

Quantity:

- Must be an integer.
- Must be greater than zero.
- Reject negative values.
- Reject zero.
- Reject decimal values.
- Apply a reasonable upper bound to prevent unreasonable input.

Due date:

- Required.
- Must be a valid date.
- Reject malformed dates.
- Use a consistent date and timezone strategy.

System-controlled fields:

- id
- orderNumber
- status
- createdAt
- updatedAt

Never accept these fields from the client.

New orders must always be created with PENDING status.

Return HTTP 201 on successful creation.

## 4.4 Update Production Order Status

PATCH `/api/orders/:id`

Expected request:

{
"status": "IN_PROGRESS"
}

Allowed transitions:

PENDING → IN_PROGRESS

IN_PROGRESS → COMPLETED

Reject:

- PENDING → COMPLETED
- COMPLETED → IN_PROGRESS
- COMPLETED → PENDING
- Unknown status values.

Return:

- 200 for successful update.
- 400 for invalid status or transition.
- 404 when the order does not exist.

Enforce status transitions inside the service layer.

Do not depend on frontend restrictions for business rule enforcement.

Consider concurrent update scenarios. Ensure an order cannot bypass its valid transition rules because two requests execute at nearly the same time.

## 5. Order Management Business Rules

Implement these rules:

1. Every order has a unique ID.
2. Every order has a unique order number.
3. Product name cannot be empty.
4. Quantity must be a positive integer.
5. Due date must be valid.
6. New orders always start as PENDING.
7. Only allowed status transitions are accepted.
8. Completed orders cannot be reopened through the current API.
9. Clients cannot overwrite system-controlled fields.
10. Invalid or nonexistent resources return appropriate errors.

Keep business logic in the service layer.

Use database constraints as an additional layer of data integrity.

## 6. Security Requirements

Treat security as part of the implementation, not an optional final step.

## 6.1 Input Validation

Use Zod to validate:

- Request bodies.
- Route parameters.
- Query parameters if introduced.

Reject unexpected fields where appropriate.

Do not trust frontend validation.

Validate all external input before passing it to business logic.

## 6.2 SQL Injection Protection

Use Prisma's parameterized query APIs.

Requirements:

- Do not construct raw SQL using untrusted user input.
- Avoid unsafe raw query methods.
- Validate and constrain any dynamic sorting or filtering fields.
- Never concatenate user input into SQL statements.

## 6.3 Mass Assignment Protection

Do not pass `req.body` directly into Prisma create or update operations.

Explicitly map allowed fields.

For example, order creation should only accept:

- productName
- quantity
- dueDate

The server must control:

- id
- orderNumber
- status
- createdAt
- updatedAt

## 6.4 HTTP Security Headers

Use Helmet with appropriate configuration.

Ensure:

- Reasonable security headers.
- No unnecessary information disclosure.
- Production-safe configuration.

## 6.5 CORS

Configure CORS explicitly.

Requirements:

- Allow only configured frontend origins.
- Do not use wildcard origins when credentials are enabled.
- Avoid accepting arbitrary origins.
- Use environment configuration for allowed origins.

## 6.6 Rate Limiting

Introduce basic rate limiting where appropriate.

At minimum:

- Protect endpoints against excessive request rates.
- Avoid overly restrictive limits that interfere with normal dashboard use.
- Return a consistent error response when a limit is exceeded.

For this small assessment, use simple in-process rate limiting if suitable.

Document that distributed rate limiting would require a shared store when running multiple API instances.

## 6.7 Request Size Limits

Configure a reasonable JSON request body size limit.

The API only needs small JSON payloads.

Do not accept unnecessarily large request bodies.

## 6.8 Error Handling

Implement centralized error handling.

Requirements:

- Do not expose stack traces in production.
- Do not expose database connection strings.
- Do not expose SQL queries or internal implementation details.
- Return safe and understandable error messages.
- Log unexpected errors on the server.
- Avoid logging passwords, secrets or sensitive request data.

## 6.9 Environment and Secrets

- Keep secrets out of source code.
- Add `.env` to `.gitignore`.
- Provide `.env.example`.
- Validate required environment variables at startup.
- Never return secrets through API responses.
- Do not commit real credentials.

## 6.10 Authentication and Authorization Decision

The current implementation uses JWT authentication in an HttpOnly cookie and protects all order endpoints. It also uses double-submit CSRF protection for credentialed state-changing requests.

- Keep signing secrets in environment variables.
- Verify token signature, expiry, issuer, and audience.
- Never trust user IDs supplied in request bodies.
- Protect order routes and protected auth routes with authentication middleware.
- Use explicit CORS origins and credentialed cookie settings.
- Do not invent roles, organizations, tenants, or per-user ownership restrictions unless separately required.
- The current shared-dashboard model allows authenticated users to access shared production orders.

## 7. API Response Convention

Success:

{
"success": true,
"data": {},
"message": "Operation successful"
}

Error:

{
"success": false,
"message": "Invalid request",
"code": "VALIDATION_ERROR"
}

Use consistent response structures for every endpoint.

HTTP status codes:

- 200: Successful read or mutation.
- 201: Resource created.
- 400: `VALIDATION_ERROR`.
- 401: `UNAUTHENTICATED`.
- 403: `FORBIDDEN` for invalid Origin or CSRF.
- 404: `NOT_FOUND`.
- 409: `CONFLICT`.
- 413: `PAYLOAD_TOO_LARGE`.
- 429: `RATE_LIMITED` or `RATE_LIMIT_EXCEEDED`.
- 500: `INTERNAL_ERROR`.

Do not return HTTP 200 for failed operations.

## 8. Error Categories

Create consistent error handling for:

- `VALIDATION_ERROR`
- `UNAUTHENTICATED`
- `FORBIDDEN`
- `NOT_FOUND`
- `CONFLICT`
- `PAYLOAD_TOO_LARGE`
- `RATE_LIMITED`
- `RATE_LIMIT_EXCEEDED`
- `INTERNAL_ERROR`

Avoid returning raw Prisma errors to clients.

Map known database errors to safe application-level errors.

## 9. Testing Requirements

Use Vitest and Supertest.

Use a separate test database.

Never run destructive test cleanup against the development database.

## Health Tests

- Health endpoint returns 200.
- Response structure is correct.

## Create Order Tests

- Valid order returns 201.
- Missing productName returns 400.
- Empty productName returns 400.
- Whitespace-only productName returns 400.
- Negative quantity returns 400.
- Zero quantity returns 400.
- Decimal quantity returns 400.
- Invalid date returns 400.
- Client-supplied status cannot override PENDING.
- Client-supplied orderNumber cannot override generated value.
- Duplicate order numbers cannot be persisted.

## Get Orders Tests

- Existing orders are returned.
- Empty database returns an empty array.
- Orders are sorted correctly.

## Update Status Tests

- PENDING → IN_PROGRESS succeeds.
- IN_PROGRESS → COMPLETED succeeds.
- PENDING → COMPLETED fails.
- COMPLETED → IN_PROGRESS fails.
- Invalid status fails.
- Nonexistent order returns 404.
- Unexpected fields cannot modify other order properties.

## Security Tests

- Invalid request bodies are rejected.
- Unexpected fields are handled safely.
- Oversized request bodies are rejected.
- Disallowed CORS origins are not granted access.
- Rate limiting behaves as configured.
- Production error responses do not expose stack traces or database details.
- Untrusted input cannot alter database queries.

## 10. Architecture and Scalability Documentation

Create `docs/architecture.md`.

Explain:

### Current Architecture

- Modular monolith.
- Route → Controller → Service → Repository → Database.
- PostgreSQL + Prisma.
- Centralized validation and error handling.

### Future Scalability

Describe current implemented behavior and possible improvements separately:

- Search, status filtering, and pagination are already implemented at the API/database level.
- Optional sorting or additional list projections can be added when required.
- Database indexes.
- Managed PostgreSQL capacity and performance tuning when justified.
- Stateless API instances.
- Load balancing.
- Background processing for future asynchronous operations.
- Separate Inventory, Production Planning and Notification modules when complexity justifies it.

Explain trade-offs and why the current implementation is appropriate for the assessment.

Do not implement Redis, Kubernetes, microservices or message queues without a concrete requirement.

## 11. AI Usage Log

Create:

`docs/AI_USAGE_LOG.md`

This is an assessment deliverable.

Record actual AI assistance used during implementation.

For each meaningful AI-assisted task, record:

- Date.
- Tool/model used.
- Actual prompt or a faithful copy of it.
- Relevant output or summary.
- How the output was reviewed.
- Whether the suggestion was accepted, modified or rejected.

Do not fabricate prompts, AI outputs, model names or dates.

Do not claim AI-generated code was tested unless it was actually tested.

Include meaningful examples such as:

- Database schema design.
- API validation.
- Status transition implementation.
- Security review.
- Test case generation.

Keep the log concise but genuine.

## 12. Code Quality

Follow these rules:

- TypeScript strict mode.
- No explicit any.
- No unused variables.
- No debugger statements.
- Avoid nested ternaries.
- Keep controllers thin.
- Keep services focused.
- Keep repositories responsible for database access.
- Avoid circular dependencies.
- Avoid unnecessary abstractions.
- Do not disable lint rules simply to make checks pass.
- Use clear naming conventions.

## 13. Definition of Done

The backend is complete when:

- [ ] Express server starts successfully.
- [ ] PostgreSQL database is configured.
- [ ] Prisma migrations work.
- [ ] Health endpoint works.
- [ ] Orders can be created.
- [ ] Orders can be retrieved.
- [ ] Status transitions work correctly.
- [ ] Invalid transitions are rejected.
- [ ] Input validation is implemented.
- [ ] Database constraints protect data integrity.
- [ ] Mass assignment is prevented.
- [ ] SQL injection protection is addressed.
- [ ] CORS is configured.
- [ ] Security headers are configured.
- [ ] Rate limiting is configured.
- [ ] Request size limits are configured.
- [ ] Centralized error handling is implemented.
- [ ] Automated tests pass.
- [ ] Test database is isolated.
- [ ] Architecture documentation exists.
- [ ] AI usage log exists.
- [ ] ESLint passes.
- [ ] TypeScript typecheck passes.
- [ ] Production build succeeds.

## 14. Final Report

After implementation, provide:

1. Backend features implemented.
2. Database schema and migration details.
3. API endpoints.
4. Business rules.
5. Security measures implemented.
6. Authentication decision and limitations.
7. Tests implemented and results.
8. Architecture documentation.
9. AI usage log location.
10. Commands to run the backend.
11. Lint, typecheck and build results.
12. Known limitations and future improvements.

Do not claim successful implementation unless the feature has been tested.

Prioritize correctness, security, data integrity and maintainability over unnecessary complexity.
