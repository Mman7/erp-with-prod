# Frontend Feature Implementation Prompt

## Scope

Implement or extend the Production Orders dashboard using the existing Vue 3, TypeScript, Vite, Pinia, Vue Router, Tailwind CSS, and shadcn-vue stack.

Do not turn this dashboard into a generic admin template or add unrelated ERP pages.

## Existing API Contract

The frontend communicates through `/api` over credentialed Axios requests.

Authentication:

- `GET /auth/csrf`
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`

Production orders:

- `GET /orders`
- `POST /orders`
- `GET /orders/:id`
- `PUT /orders/:id`
- `PATCH /orders/:id`
- `DELETE /orders/:id`

All order routes and logout/current-user routes require authentication.

## Authentication Integration

- Set Axios `withCredentials: true`.
- Fetch a CSRF token from `/api/auth/csrf` before state-changing requests.
- Send `X-CSRF-Token` on POST, PUT, PATCH, and DELETE.
- Retry an invalid-CSRF operation once after refreshing the token.
- Handle missing or expired sessions by returning users to the sign-in experience.
- Do not store JWTs in local storage or JavaScript application state.

## Order Features

Implement:

- Responsive production order table.
- Loading, empty, error, and saving states.
- Search by order number or product name.
- Status filtering and pagination.
- Create dialog for product name, quantity, and due date.
- Order detail view.
- Edit dialog for PENDING and IN_PROGRESS orders.
- Delete confirmation for PENDING orders only.
- Status action PENDING -> IN_PROGRESS -> COMPLETED.

## Status and Edit Rules

- PENDING: edit and delete enabled; next action starts production.
- IN_PROGRESS: edit enabled; delete disabled; next action completes production.
- COMPLETED: edit and delete disabled; no status action.

These restrictions improve UX, but backend validation remains authoritative.

## Validation

- Product name trimmed, non-empty, maximum 120 characters.
- Quantity positive integer, maximum 1,000,000.
- Due date valid `YYYY-MM-DD` calendar date.
- Strictly handle unexpected API response shapes.
- Prevent duplicate submissions while mutations are in progress.

## State and Architecture

- Keep API calls in API/service modules.
- Use Pinia for shared order and authentication state where appropriate.
- Keep components focused on presentation and interaction.
- Reuse existing UI components and naming conventions.
- Do not duplicate business rules across many components; expose status eligibility through shared typed helpers if justified.

## Data Contract

Production order fields:

- `id`
- `orderNumber`
- `productName`
- `quantity`
- `status`
- `dueDate`
- `createdAt`
- `updatedAt`

Success responses may include `success`, `data`, `message`, `pagination`, and `summary`. Errors use `success: false`, `message`, and `code`.

## UX and Accessibility

- Use semantic table/dialog/form markup.
- Provide visible labels and accessible focus management.
- Never communicate status by color alone.
- Preserve keyboard navigation and visible focus states.
- Keep dialogs and tables usable on mobile without incoherent overflow.
- Use a confirmation dialog before deleting.
- Refresh list state after successful create/edit/delete/status operations.

## Verification

Run the relevant commands:

```bash
pnpm --filter @sudu-ai/frontend test
pnpm --filter @sudu-ai/frontend typecheck
pnpm --filter @sudu-ai/frontend lint
pnpm --filter @sudu-ai/frontend build
pnpm test:frontend:e2e
```

Do not claim an interaction works without testing it.
