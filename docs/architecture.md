# Production Order Dashboard

## System Architecture Documentation

A focused Production Order Management module for **SuDu AI's AI-driven ERP/MES platform**, built using a Domain-Based Modular Monolith architecture.

The system enables manufacturing managers to create, view, and manage production orders while providing a scalable architectural foundation for future ERP/MES capabilities.

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. Goals and Scope](#2-goals-and-scope)
- [3. Technology Stack](#3-technology-stack)
- [4. System Architecture](#4-system-architecture)
- [5. Project Structure](#5-project-structure)
- [6. Frontend Architecture](#6-frontend-architecture)
- [7. Backend Architecture](#7-backend-architecture)
- [8. Domain Separation and Communication](#8-domain-separation-and-communication)
- [9. Database Design](#9-database-design)
- [10. REST API Contract](#10-rest-api-contract)
- [11. Validation and Error Handling](#11-validation-and-error-handling)
- [12. Testing Strategy](#12-testing-strategy)
- [13. Security and Operational Basics](#13-security-and-operational-basics)
- [14. Scalability Strategy](#14-scalability-strategy)
- [15. Future Microservices Architecture](#15-future-microservices-architecture)
- [16. Architecture Design Decisions and Trade-offs](#16-architecture-design-decisions-and-trade-offs)
- [17. Assumptions and Trade-offs](#17-assumptions-and-trade-offs)
- [18. Business Value](#18-business-value)
- [19. Conclusion](#19-conclusion)

---

## 1. Project Overview

This project is a focused Production Order Management module for SuDu AI's AI-driven ERP/MES platform.

It allows manufacturing managers to:

- View production orders.
- Create new production orders.
- Update production order status.
- Track production quantities and due dates.

### Architecture Approach

The implementation follows a **Domain-Based Modular Monolith Architecture**.

The architecture keeps the prototype straightforward to develop, test, and deploy while maintaining clear business boundaries that support future growth and potential microservices extraction.

### Core Architectural Principles

- High Cohesion
- Low Coupling
- Separation of Concerns
- Dependency Injection
- Maintainability
- Testability
- Scalability

---

## 2. Goals and Scope

### In Scope

- Authenticate and identify shared-dashboard users.
- List, search, filter, and paginate production orders.
- Create, view, edit, and delete eligible production orders.
- Update production order status.
- Validate input on the server.
- Persist data in PostgreSQL.
- Provide consistent HTTP error responses.
- Test important API and business rules.
- Implement frontend state management using Pinia.
- Design the architecture for future scalability.
- Document a potential microservices migration strategy.

### Out of Scope

- Inventory reservation and material consumption.
- Work-center, machine, and operator scheduling.
- Production routing and operation tracking.
- Purchase orders, suppliers, and finance.
- Authentication or authorization for per-user order ownership, roles, organizations, or tenants.
- Actual AI inference or autonomous production decisions.
- Microservices deployment infrastructure.

This scope represents one bounded business capability, not a complete ERP or MES platform.

---

## 3. Technology Stack

| Category         | Technology        | Responsibility                    |
| ---------------- | ----------------- | --------------------------------- |
| Frontend         | Vue 3             | User interface                    |
| Language         | TypeScript        | Type safety                       |
| Build Tool       | Vite              | Frontend development and bundling |
| Styling          | Tailwind CSS      | Responsive UI                     |
| State Management | Pinia             | Client-side state                 |
| Routing          | Vue Router        | Frontend navigation               |
| HTTP Client      | Fetch API / Axios | Backend communication             |
| Backend          | Node.js + Express | REST API and business workflows   |
| Validation       | Zod               | Request validation                |
| Database         | PostgreSQL        | Persistent storage                |
| ORM              | Prisma            | Database access and migrations    |
| Testing          | Vitest            | Unit testing                      |
| API Testing      | Supertest         | Integration testing               |
| Containerization | Docker (future)   | Optional deployment packaging     |

Compatible stable versions should be used, and the package-manager lockfile should be committed to the repository.

---

## 4. System Architecture

The application follows a **Domain-Based Modular Monolith Architecture**.

The frontend and backend are organized around business capabilities rather than technical file types.

### 4.1 High-Level Architecture

```text
┌──────────────────────────────────────────────┐
│                  FRONTEND                    │
│                                              │
│              Vue 3 + TypeScript              │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │         Production Order Domain        │  │
│  │                                        │  │
│  │  Dashboard View                        │  │
│  │   ├── Order Summary                    │  │
│  │   ├── Orders Table                     │  │
│  │   └── Create Order Dialog              │  │
│  │                                        │  │
│  │  Pinia Store                            │  │
│  │   └── Order API Service                │  │
│  └────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────┘
                       │
                    HTTP/JSON
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                  BACKEND                     │
│                                              │
│               Node.js + Express              │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │         Production Order Domain        │  │
│  │                                        │  │
│  │  Routes                                 │  │
│  │    ↓                                   │  │
│  │  Controller                             │  │
│  │    ↓                                   │  │
│  │  Service                                │  │
│  │    ↓                                   │  │
│  │  Repository                             │  │
│  │    ↓                                   │  │
│  │  Prisma                                 │  │
│  └────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
                 PostgreSQL Database
```

### 4.2 Frontend Responsibilities

The frontend is responsible for:

- Presenting production order information.
- Collecting user input.
- Managing client-side state.
- Displaying loading, empty, success, and error states.
- Communicating with backend endpoints.

The frontend is not the source of truth for business validation or persistence.

### 4.3 Backend Responsibilities

The backend owns:

- Request validation.
- Business rules.
- Production order status transitions.
- Persistence orchestration.
- HTTP response mapping.
- Error handling.

### 4.4 Database Responsibilities

PostgreSQL stores durable production order records.

Prisma provides typed database access and schema migrations.

---

## 5. Project Structure

The project follows a feature-oriented Domain-Based structure.

Related files belonging to the same domain are grouped into one folder instead of separating all controllers, services, and routes into global folders.

```text
sudu-erp/
├── apps/
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── domains/
│   │   │   │   ├── auth/
│   │   │   │   └── production-order/
│   │   │   ├── shared/
│   │   │   ├── components/ui/
│   │   │   ├── App.vue
│   │   │   └── main.ts
│   │   ├── tests/e2e/
│   │   └── package.json
│   └── backend/
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── seed.ts
│       │   └── migrations/
│       ├── src/
│       │   ├── config/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   └── production-orders/
│       │   ├── shared/
│       │   ├── app.ts
│       │   └── server.ts
│       ├── tests/
│       └── package.json
├── docs/
├── scripts/
├── pnpm-workspace.yaml
├── package.json
└── README.md
```

---

## 6. Frontend Architecture

### 6.1 Domain Structure

The frontend follows a Domain-Based Architecture.

Each domain contains its own UI components, views, stores, API services, and related types.

For the current prototype, the main domain is Production Order.

| Area                           | Responsibility                                     |
| ------------------------------ | -------------------------------------------------- |
| `production-order/views/`      | Top-level dashboard and routed experience          |
| `production-order/components/` | Table, forms, dialogs, summaries, and status UI    |
| `production-order/stores/`     | Shared production-order state                      |
| `production-order/services/`   | Production-order HTTP communication                |
| `production-order/types/`      | Frontend-facing order types                        |
| `auth/`                        | Authentication state, services, and UI             |
| `shared/`                      | Reusable application services and shell components |

### 6.2 Pinia Store

Suggested state:

```typescript
orders;
isLoading;
isCreating;
error;
```

Suggested actions:

```typescript
fetchOrders();
createOrder(payload);
updateOrderStatus(id, status);
```

### 6.3 Frontend Data Flow

```text
User Interaction
       |
       ▼
Dashboard View
       |
       ▼
Vue Components
       |
       ▼
Pinia Store
       |
       ▼
Order API Service
       |
       ▼
Backend REST API
       |
       ▼
Pinia State Update
       |
       ▼
Reactive UI Update
```

The frontend should display clear loading, empty, success, and error states.

After successful mutations, the local collection should be refreshed or updated using the returned server response.

---

## 7. Backend Architecture

### 7.1 Domain-Based Backend Structure

The backend follows a Domain-Based Modular Monolith architecture.

Each business domain contains its own related files in one dedicated folder.

```text
domains/
│
├── production-order/
│   ├── production-order.routes.ts
│   ├── production-order.controller.ts
│   ├── production-order.service.ts
│   ├── production-order.repository.ts
│   ├── production-order.schema.ts
│   ├── production-order.types.ts
│   └── index.ts
│
├── inventory/
│   ├── inventory.routes.ts
│   ├── inventory.controller.ts
│   ├── inventory.service.ts
│   ├── inventory.repository.ts
│   ├── inventory.schema.ts
│   └── index.ts
│
├── product/
│   ├── product.routes.ts
│   ├── product.controller.ts
│   ├── product.service.ts
│   ├── product.repository.ts
│   ├── product.schema.ts
│   └── index.ts
│
└── machine/
    ├── machine.routes.ts
    ├── machine.controller.ts
    ├── machine.service.ts
    ├── machine.repository.ts
    ├── machine.schema.ts
    └── index.ts
```

Only the Production Order domain needs to be implemented for this prototype. Other domains represent possible future extensions.

### 7.2 Request Lifecycle

```text
HTTP Request
     |
     ▼
  Routes
     |
     ▼
Controller
     |
     ▼
  Service
     |
     ▼
Repository
     |
     ▼
Prisma / PostgreSQL
     |
     ▼
 HTTP Response
```

### 7.3 Layer Responsibilities

| Layer      | Responsibility                                              |
| ---------- | ----------------------------------------------------------- |
| Routes     | Defines HTTP methods, paths, and middleware                 |
| Controller | Handles HTTP requests and maps service results to responses |
| Service    | Contains business logic and enforces domain rules           |
| Repository | Encapsulates database queries and persistence               |
| Validation | Validates incoming request payloads using Zod               |
| Types      | Defines domain types and API-facing data structures         |
| Index      | Exposes the domain's public interfaces                      |

#### Service Responsibilities

- Creating production orders.
- Validating business rules.
- Updating order status.
- Checking valid status transitions.
- Coordinating domain operations.

Domain rules should remain independent of Express request/response objects where practical.

#### Repository Responsibilities

Encapsulates database queries and persistence operations.

This allows the database implementation to be changed without significantly affecting business logic.

### 7.4 Validation Rules

Examples:

- Product name must not be empty.
- Quantity must be a positive integer.
- Due date must be valid.
- Status must belong to the supported enum.

---

## 8. Domain Separation and Communication

Each domain is responsible for its own business logic and data access.

For example, if the platform expands to include Inventory Management, Product Management, and Machine Management, each domain will have its own dedicated folder.

Domains should communicate through clearly defined interfaces rather than directly accessing another domain's internal repositories or database models.

For the current modular monolith, communication can happen through application-level service interfaces.

If domains are later extracted into separate services, these interfaces can be replaced by REST APIs or asynchronous messaging.

This reduces coupling and makes future service extraction easier.

---

## 9. Database Design

### 9.1 ProductionOrder Entity

| Field         | Type          | Description                     |
| ------------- | ------------- | ------------------------------- |
| `id`          | String / UUID | Internal primary key            |
| `orderNumber` | String        | Human-readable unique number    |
| `productName` | String        | Required product name           |
| `quantity`    | Integer       | Production quantity             |
| `status`      | Enum          | PENDING, IN_PROGRESS, COMPLETED |
| `dueDate`     | DateTime      | Expected completion date        |
| `createdAt`   | DateTime      | Creation timestamp              |
| `updatedAt`   | DateTime      | Last update timestamp           |

The internal database ID and human-readable order number serve different purposes.

Use the internal ID for API resource identity and the order number for display.

### 9.2 Status Lifecycle

```text
PENDING
   |
   ▼
IN_PROGRESS
   |
   ▼
COMPLETED
```

Supported transitions:

| Current Status | Next Status | Allowed |
| -------------- | ----------- | ------- |
| PENDING        | IN_PROGRESS | Yes     |
| IN_PROGRESS    | COMPLETED   | Yes     |
| PENDING        | COMPLETED   | No      |
| COMPLETED      | IN_PROGRESS | No      |

Unsupported transitions should be rejected with a validation error.

If reopening or cancellation is required in the future, those transitions should be introduced deliberately.

### 9.3 Database Optimization

Current database behavior includes indexes for frequently queried fields and paginated list queries.

Potential improvements include:

- Additional workload-specific indexes.
- Query-plan review and query optimization.
- Connection pooling.
- Database read replicas or partitioning only when measured workload requirements justify them.

---

## 10. REST API Contract

**Base URL:** `/api`

### 10.1 API Endpoints

| Method | Endpoint      | Purpose                    |
| ------ | ------------- | -------------------------- |
| GET    | `/orders`     | Retrieve production orders |
| POST   | `/orders`     | Create a production order  |
| GET    | `/orders/:id` | Retrieve one order         |
| PUT    | `/orders/:id` | Edit an eligible order     |
| PATCH  | `/orders/:id` | Advance an order status    |
| DELETE | `/orders/:id` | Delete a pending order     |
| GET    | `/health`     | Check API availability     |

### 10.2 GET /api/orders

Returns the production order list with pagination, optional status filtering, optional search by order number or product name, and an order summary.

Query parameters:

- `search`
- `status`
- `page`
- `pageSize`

Future list improvements can include additional database indexes and sorting options if workload measurements justify them.

### 10.3 POST /api/orders

Example request:

```json
{
  "productName": "Industrial Pump",
  "quantity": 120,
  "dueDate": "2026-12-20"
}
```

The server generates:

- Internal ID.
- Order number.
- Initial status.
- Creation timestamp.
- Update timestamp.

The initial status is `PENDING`.

### 10.4 PATCH /api/orders/:id

Example request:

```json
{
  "status": "IN_PROGRESS"
}
```

Only supported fields should be accepted.

The backend validates that the order exists and that the requested status transition is allowed.

### 10.5 Response Convention

#### Success Response

```json
{
  "success": true,
  "data": {},
  "message": "Order created successfully"
}
```

#### Error Response

```json
{
  "success": false,
  "message": "Quantity must be a positive integer",
  "code": "VALIDATION_ERROR"
}
```

### 10.6 HTTP Status Codes

| Status | Code                                    | Meaning                                     |
| ------ | --------------------------------------- | ------------------------------------------- |
| 200    | Success codes vary                      | Successful read, update, or delete          |
| 201    | Success response                        | Resource created                            |
| 400    | `VALIDATION_ERROR`                      | Invalid input or status transition          |
| 401    | `UNAUTHENTICATED`                       | Missing or invalid authentication           |
| 403    | `FORBIDDEN`                             | Invalid CSRF token or Origin                |
| 404    | `NOT_FOUND`                             | Resource not found                          |
| 409    | `CONFLICT`                              | Operation violates edit/delete/status rules |
| 413    | `PAYLOAD_TOO_LARGE`                     | Request body exceeds 100 KB                 |
| 429    | `RATE_LIMITED` or `RATE_LIMIT_EXCEEDED` | Authentication or API limit exceeded        |
| 500    | `INTERNAL_ERROR`                        | Unexpected server error                     |

Avoid returning stack traces or internal database details to clients.

---

## 11. Validation and Error Handling

All untrusted input must be validated on the backend, even when equivalent frontend validation exists.

### Validation Rules

| Field        | Validation                                              |
| ------------ | ------------------------------------------------------- |
| Product Name | Required, trimmed, and within a sensible maximum length |
| Quantity     | Positive integer                                        |
| Due Date     | Valid date in the accepted API format                   |
| Status       | One of the supported enum values                        |
| Resource ID  | Valid format and existing resource                      |

Use centralized error-handling middleware.

Expected validation errors, not-found errors, and unexpected internal errors should be distinguishable.

---

## 12. Testing Strategy

Testing prioritizes backend business behavior and API contracts.

**Testing Tools:**

- Vitest
- Supertest
- Vue Test Utils

### 12.1 Unit Testing

Test isolated business rules, including:

- Creating a valid production order.
- Rejecting zero or negative quantities.
- Rejecting invalid due dates.
- Validating production order status transitions.

### 12.2 API Integration Testing

Test HTTP behavior, including:

- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/:id`
- Updating a nonexistent order returns 404.
- Unsupported status transitions return an appropriate error.

### 12.3 Frontend Testing

Vue Test Utils can be used to test:

- Dashboard rendering.
- Order list rendering.
- Form validation.
- User interactions.
- Loading and error states.

Use an isolated test database or test setup so automated tests do not modify development data.

---

## 13. Security and Operational Basics

For this prototype:

- Keep secrets and environment-specific values out of source control.
- Commit `.env.example`, not `.env`.
- Restrict CORS to the configured frontend origin during deployment.
- Validate all request bodies and route parameters with Zod strict schemas.
- Never trust client-supplied IDs, order numbers, status, timestamps, or ownership fields.
- Use Prisma ORM operations instead of constructing SQL from user input.
- Enforce a `100kb` JSON request limit and return a safe `PAYLOAD_TOO_LARGE` response.
- Use Helmet security headers and centralized server error handling.
- Apply a global API limiter plus a stricter authentication limiter.
- Avoid exposing stack traces, secrets, SQL, or database paths in API responses.

Authentication uses JWTs in HttpOnly cookies and protected backend order routes. State-changing requests also require double-submit CSRF headers/cookies and matching frontend origin validation. Authorization and role-based access are not required for this shared-dashboard assessment.

Production order numbers are allocated transactionally from a persisted singleton sequence. Status updates use conditional writes so concurrent requests cannot bypass the `PENDING → IN_PROGRESS → COMPLETED` transition rule.

Authorization and role-based access are not required for this shared-dashboard assessment. Authorization must remain enforced on the backend rather than only in the frontend.

---

## 14. Scalability Strategy

The prototype should remain a Modular Monolith.

As the application grows, the following strategies can improve performance and scalability.

### 14.1 Stateless Backend

The backend should avoid storing important application state in server memory.

Persistent data should be stored in the database.

This allows multiple backend instances to process requests consistently.

### 14.2 Horizontal Scaling

Multiple backend instances can be deployed behind a load balancer.

Incoming requests are distributed across available instances.

This allows the system to handle increasing traffic without scaling every part of the application independently.

### 14.3 Database Optimization

Current PostgreSQL performance features include indexes and paginated list queries. Potential improvements include:

- Additional workload-specific indexes.
- Connection pooling and query-plan review.
- Read replicas if measured read demand requires them.
- Database replication or partitioning only when data volume justifies the operational cost.

### 14.4 Caching

Redis can be introduced to cache frequently accessed data and reduce repeated database queries.

Caching should be introduced based on actual performance bottlenecks, with an explicit invalidation strategy.

### 14.5 Containerization

Docker can package the backend application and its dependencies into containers.

This provides consistent environments across development, testing, and production.

### 14.6 Asynchronous Processing

A message broker such as RabbitMQ or Apache Kafka can be introduced for long-running workflows, notifications, and integrations.

For example, a future `ProductionOrderCreated` event could trigger:

- Inventory availability checks.
- Planner notifications.
- Downstream production workflow creation.

Inventory reservation would require its own transaction and concurrency safeguards.

---

## 15. Future Microservices Architecture

As the ERP/MES platform expands, the current Modular Monolith can gradually evolve into a Microservices Architecture.

For example, Production Order Management can be extracted into an independent Production Order Service.

### 15.1 Proposed Architecture

```text
                    FRONTEND
                        |
                        ▼
                   API GATEWAY
                        |
        +---------------+---------------+
        |               |               |
        ▼               ▼               ▼
 Production         Inventory        Product
 Order Service      Service          Service
        |               |               |
        ▼               ▼               ▼
  Order Database  Inventory DB     Product DB
```

Each service would have:

- Its own API endpoints.
- Its own business logic.
- Its own database ownership.
- Independent deployment.
- Independent scaling configuration.

Services can communicate through REST APIs or asynchronous messaging.

### 15.2 Migration Strategy

The migration can be performed gradually:

1. Identify clear business boundaries between domains.
2. Extract the Production Order domain into an independent application.
3. Move its routes, controllers, services, repositories, validation, and related domain logic.
4. Establish API communication between independent services.
5. Give the extracted service ownership of its database.
6. Configure independent deployment using Docker.
7. Introduce service discovery, monitoring, and message queues when required.

This approach minimizes unnecessary complexity and avoids rewriting the entire system.

The existing domain structure makes extraction easier because related business logic is already grouped together.

---

## 16. Architecture Design Decisions and Trade-offs

The Domain-Based Modular Monolith architecture was selected because the initial application has a relatively small scope and focuses on Production Order Management.

Grouping related files within the same domain folder provides high cohesion and makes the codebase easier to navigate and maintain.

Separating controllers, services, repositories, routes, and validation logic maintains clear responsibilities within each domain.

### Benefits

- Faster initial development.
- Easier local development and debugging.
- Simpler deployment.
- Lower operational complexity.
- Clear business boundaries.
- Easier unit testing.
- A migration path toward microservices.

Microservices are considered a future architectural option rather than an initial implementation requirement.

This avoids premature complexity while preserving flexibility to scale individual business capabilities independently.

---

## 17. Assumptions and Trade-offs

| Area             | Assumption / Decision                                                        |
| ---------------- | ---------------------------------------------------------------------------- |
| Production Order | Represents a request to manufacture one product type and quantity            |
| Product          | Product name is stored as text for this prototype                            |
| Quantity         | Integer                                                                      |
| Due Date         | Treated as a calendar date supplied by the user                              |
| Timezone         | Should be explicitly handled if operational timestamps span multiple regions |
| Status           | Three statuses: PENDING, IN_PROGRESS, COMPLETED                              |
| Workflow         | No cancellation or reopening                                                 |
| Database         | PostgreSQL for durable deployment and concurrent access                      |
| Architecture     | Modular Monolith rather than Microservices                                   |
| Priority         | Clarity, correctness, and demonstrable engineering practices                 |

---

## 18. Business Value

Production orders provide a structured view of what needs to be manufactured, in what quantity, and by when.

A centralized and up-to-date dashboard reduces manual status checking and repetitive coordination between manufacturing managers and operational teams.

As part of a broader ERP/MES platform, this capability provides reliable operational data for downstream automation workflows.

It supports SuDu AI's goal of automating **80% of routine operations** by making production information structured, visible, and accessible to other business processes.

> The prototype itself does not claim to automate 80% of operations. Instead, it demonstrates one foundational workflow that can contribute to that broader objective.

---

## 19. Conclusion

The proposed architecture provides a maintainable foundation for the SuDu AI Production Order Dashboard.

By adopting a Domain-Based Modular Monolith, the application can deliver the required functionality efficiently while maintaining clear separation of concerns.

The architecture supports future scalability through stateless backend services, database optimization, caching, containerization, and horizontal scaling.

As the ERP/MES platform grows, individual business domains can be extracted into independent microservices based on actual business and scalability requirements.

This approach balances development efficiency, architectural quality, and long-term flexibility.

---

**Project:** SuDu AI Production Order Dashboard
**Architecture:** Domain-Based Modular Monolith
**Frontend:** Vue 3 + TypeScript
**Backend:** Node.js + Express + TypeScript
**Database:** PostgreSQL + Prisma
**Documentation:** System Architecture
