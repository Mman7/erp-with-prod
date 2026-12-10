# SuDu AI Production Order Dashboard

- **Public repository:** [Mman7/erp-with-prod](https://github.com/Mman7/erp-with-prod)
- **Live frontend:** [Production Orders - SuDu AI](https://erp-with-prod.vercel.app/)

A full-stack production order dashboard for manufacturing managers. It includes authenticated order creation, listing, editing, deletion, status transitions, validation, persistence, testing, and a responsive Vue 3 interface.

## Demo credentials

The seed script creates these accounts:

- Email: `demo@example.com`
- Email: `planner@example.com`
- Password: `password123` for both accounts

Use one account to register or sign in and open the dashboard.

## Technology

- Frontend: Vue 3, TypeScript, Vite, Pinia, Vue Router, Tailwind CSS
- Backend: Node.js, Express 5, TypeScript, Zod
- Database: PostgreSQL through Prisma
- Authentication: JWT in an HttpOnly cookie, bcrypt password hashing, CSRF protection
- Testing: Vitest, Supertest, Vue Test Utils, and Playwright
- Package management: pnpm workspace

## Prerequisites

- Node.js 22 or newer
- pnpm 12.9.1 (the repository-pinned package manager)
- PostgreSQL 14 or newer (local development and tests)

## Setup

From the repository root:

```bash
pnpm install
```

### Backend environment

Create the backend environment file:

```bash
cp apps/backend/.env.example apps/backend/.env
```

The frontend uses `VITE_API_BASE_URL=http://localhost:3300/api` by default and does not require a frontend `.env` file for local development.

For local development, create a PostgreSQL database named `sudu_ai` and use the example connection URL, then replace `JWT_SECRET` with a random value of at least 32 characters:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Database and seed data

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm db:seed
```

The seed creates 2 users and 50 production orders. It is for development only and replaces existing users and orders.

### Render PostgreSQL

Create a managed PostgreSQL database in the same region as the backend service. Choose a plan appropriate for the deployment, then copy its **Internal Database URL** into the backend service's `DATABASE_URL` environment variable.

For the backend service, use this build command:

```text
pnpm install --frozen-lockfile && pnpm --filter @sudu-ai/backend db:generate && pnpm --filter @sudu-ai/backend build
```

Use this start command to apply schema migrations before the API starts:

```text
pnpm --filter @sudu-ai/backend db:migrate:deploy && pnpm --filter @sudu-ai/backend start
```

Keep the backend's existing `FRONTEND_URL`, JWT, and cookie settings in Render. The first PostgreSQL deploy creates an empty database; register a user through the frontend to begin using it. Do not run the development seed script against production data.

## Running locally

Start both applications:

```bash
pnpm dev
```

Or run them separately:

```bash
pnpm dev:backend
pnpm dev:web
```

Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3300`
- API health: `http://localhost:3300/api/health`

## Available commands

```bash
pnpm dev                 # Start frontend and backend
pnpm build               # Build all packages
pnpm lint                # Lint all packages
pnpm typecheck           # Typecheck all packages
pnpm test                # Run all unit and integration test suites
pnpm test:frontend:e2e   # Run Playwright end-to-end tests
pnpm db:seed             # Seed development data
pnpm generate:postman    # Generate a Postman collection from the OpenAPI artifact
```

Backend-specific commands:

```bash
pnpm --filter @sudu-ai/backend db:migrate
pnpm --filter @sudu-ai/backend db:migrate:deploy
pnpm --filter @sudu-ai/backend db:migrate:status
pnpm --filter @sudu-ai/backend db:generate
pnpm --filter @sudu-ai/backend test
```

## API

All production order endpoints require authentication.

| Method   | Endpoint          | Purpose                                   |
| -------- | ----------------- | ----------------------------------------- |
| `GET`    | `/api/orders`     | List, search, filter, and paginate orders |
| `POST`   | `/api/orders`     | Create an order                           |
| `GET`    | `/api/orders/:id` | Retrieve an order                         |
| `PUT`    | `/api/orders/:id` | Edit an order                             |
| `PATCH`  | `/api/orders/:id` | Advance an order status                   |
| `DELETE` | `/api/orders/:id` | Delete a pending order                    |

Status transitions are restricted to:

```text
PENDING -> IN_PROGRESS -> COMPLETED
```

## Architecture

The application uses a domain-based modular monolith:

```text
Vue 3 + Pinia
      |
      | credentialed HTTP/JSON
      v
Express route -> controller -> service -> repository -> Prisma
      |
      v
PostgreSQL database
```

Frontend state is owned by a Pinia order store. The backend follows Route -> Controller -> Service -> Repository -> Prisma boundaries, keeping request handling, business rules, persistence, and validation separate.

Detailed documentation:

- [System architecture](docs/architecture.md)
- [Backend architecture](docs/backend-architecture.md)
- [Monorepo refactoring guidelines](docs/MONOREPO_REFACTORING_GUIDELINES.md)
- [Prompt index](docs/prompts/README.md)
- [AI usage log](docs/AI_USAGE_LOG.md)

## Technical choices

- **Vue 3 and Pinia:** Vue 3 provides a typed component model and Pinia provides focused shared frontend state for authentication and production orders.
- **Express and TypeScript:** Express keeps the REST API simple, while strict TypeScript improves contracts between routes, controllers, services, repositories, and tests.
- **PostgreSQL and Prisma:** PostgreSQL provides durable relational storage and concurrent-write support. Prisma provides migrations and typed database access.
- **Zod:** Zod validates and rejects unexpected external input consistently at runtime.
- **JWT cookies and CSRF:** HttpOnly cookies keep JWTs out of JavaScript storage, while a matching CSRF token and Origin check protects credentialed state-changing requests.
- **Domain-based modular monolith:** Modules share one deployable and database initially, keeping the implementation small while preserving clear extraction boundaries for future services.

## Testing strategy

The backend test suite uses Vitest and Supertest to cover registration, login, logout, password hashing, CSRF, CORS, rate limits, malformed input, order CRUD, validation, concurrent status updates, sequential numbering, mass assignment, and edit/delete restrictions.

Frontend unit tests cover schemas, Pinia state behavior, order utilities, mock data handling, and API response parsing. Playwright covers sign-in, create/status workflows, responsive layout, and sign-out behavior.

Create the separate test database before running backend tests:

```sql
CREATE DATABASE sudu_ai_test;
```

The test script applies migrations and uses:

```text
postgresql://postgres:postgres@localhost:5432/sudu_ai_test?schema=public
```

It must not use the development `sudu_ai` database or a production database.

Run the focused suites with:

```bash
pnpm --filter @sudu-ai/backend test
pnpm --filter @sudu-ai/frontend test
pnpm test:frontend:e2e
```

Database schema and migrations:

- [Prisma schema](apps/backend/prisma/schema.prisma)
- [PostgreSQL migrations](apps/backend/prisma/migrations)

Backend and frontend test suites:

- [Backend API tests](apps/backend/tests/api.spec.ts)
- [Frontend unit and component tests](apps/frontend/src)
- [Playwright end-to-end test](apps/frontend/tests/e2e/production-orders.spec.ts)

## Scalability

The initial modular monolith keeps deployment and operational complexity low while preserving clear domain boundaries.

For growth:

- Add indexes and inspect slow queries.
- Add Redis caching for frequently requested list pages and invalidation on mutations.
- Deploy stateless backend instances behind a load balancer.
- Move the rate limiter to a shared store or API gateway.
- Use Docker and independent CI/CD pipelines per deployable.
- Extract production-order management into a separate service when team ownership or scaling requirements justify it.
- Add RabbitMQ or Kafka for notifications and downstream inventory or scheduling workflows.

## Accessibility and responsive behavior

- The interface uses semantic headings, labels, buttons, dialogs, tables, and status text.
- Interactive controls provide visible focus states and ARIA labels where native labels are insufficient.
- Dialogs confirm status changes and deletions, and mutation controls prevent duplicate submissions.
- The application adapts table and toolbar layouts for mobile and desktop widths and uses viewport overflow checks in Playwright.

## Assumptions

- One production order represents manufacturing one product type in a quantity requested by a manager.
- Quantity is a positive integer.
- Due date is a calendar date in `YYYY-MM-DD` format.
- Product name is stored as text rather than linked to a separate product module.
- The dashboard is shared by authenticated users; role-based authorization is outside the current scope.
- PostgreSQL is used for development and deployment so database behavior stays consistent.
- Priority scoring and AI inference are intentionally not implemented.

## Stakeholder value

The dashboard centralizes production requirements, quantities, due dates, and status in one accessible workflow. It replaces repetitive manual status checks and coordinates work with reliable data that downstream ERP/MES processes can reuse. This is one foundational automation capability supporting SuDu AI's broader goal of automating routine operations while keeping final production decisions accountable to people.

## Live deployment

- [Production Orders - SuDu AI](https://erp-with-prod.vercel.app/) - deployed frontend.
- Set `VITE_API_BASE_URL` to the deployed backend API URL, ending in `/api`.
- Set `FRONTEND_URL` to the deployed frontend origin.
- Use HTTPS in production and configure `COOKIE_SAME_SITE` for the frontend/backend deployment topology.
- The backend deployment URL is not stored in this repository; configure it through deployment environment settings.

## AI Usage Log

AI assistance was used across planning, prompt creation, design, implementation, and documentation:

- **Prompts:** Generated with ChatGPT.
- **Design:** The design was created with Google Stitch AI and guided by requirements generated in ChatGPT.
- **Planning:** Performed with MAI Code 2.
- **Code implementation:** Performed by GitHub Copilot using MAI Code 2 Flash.
- **Human review:** Implementation and documentation were reviewed against the package scripts, source code, Prisma schema, route definitions, environment examples, and tests. Unsupported or contradictory claims were corrected.

This log records AI contribution roles and does not claim an exact session transcript or test success that was not independently verified.

See [the separate AI assistance summary](docs/AI_USAGE_LOG.md) for additional documented development areas.

## Security notes

- Never commit `.env` files or real JWT secrets.
- Use the seed credentials only for local development.
- State-changing API requests require a valid CSRF token.
- In production, use HTTPS and configure the frontend origin and cookie settings explicitly.
