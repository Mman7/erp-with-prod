# Frontend Setup & Implementation Prompt

## Project: SuDu AI — Production Order Dashboard

Act as a senior frontend engineer. Your task is to set up and implement a complete, functional Production Order Dashboard for an AI-driven ERP/MES application.

Do not build a generic admin template. Build a practical production management interface that feels like a real internal business application.

## 1. Technology Stack

Use:

- Vue 3
- TypeScript
- Vite
- Tailwind CSS
- shadcn-vue
- Pinia
- Vue Router (only if routing is needed)
- Lucide Vue Next for icons
- Axios or native Fetch API
- Zod for frontend form validation where appropriate

Use Composition API and `<script setup lang="ts">`.

Do not use React, JSX, or React-specific libraries.

## 2. Initial Setup

First inspect the existing repository.

Before making changes:

1. Understand the current project structure.
2. Check existing dependencies and configurations.
3. Reuse existing setup wherever possible.
4. Do not overwrite working configurations unnecessarily.

If the frontend does not exist, initialize Vue 3 + TypeScript + Vite.

Configure:

- Tailwind CSS
- shadcn-vue
- TypeScript strict mode
- ESLint
- Prettier
- Path aliases (`@/`)
- Environment variables

Use the built-in frontend fallback `VITE_API_BASE_URL=http://localhost:3300/api`. A frontend `.env.example` file is not currently required.

Add useful scripts:

- `dev`
- `build`
- `preview`
- `lint`
- `typecheck`

Ensure the project can run and build successfully.

## 3. Design Direction

Build a clean, restrained production management interface.

The interface should feel like a real manufacturing operations tool rather than an AI-generated dashboard template.

### Visual Style

- Light theme
- Neutral backgrounds
- Clear typography hierarchy
- Compact and functional layout
- Subtle borders and shadows
- Consistent spacing
- Restrained use of colors
- Avoid excessive rounded cards and gradients
- Avoid unnecessary decorative elements

Suggested colors:

- Background: #F7F8FA
- Surface: #FFFFFF
- Primary text: #182230
- Secondary text: #667085
- Border: #E4E7EC
- Primary: #315EFB
- Pending: #B7791F
- In Progress: #2864B4
- Completed: #16805D
- Error: #C93636

Use these as design starting points, not rigid restrictions.

## 4. Application Layout

Create a responsive application layout.

### Sidebar

Include:

- SuDu AI branding
- Production Orders navigation item

Do not add fake navigation items or pages.

### Main Content

Page title:

Production Orders

Description:

Manage and track orders moving through production.

### Summary Section

Display four dynamic metrics:

- Total Orders
- Pending
- In Progress
- Completed

All values must be calculated from actual API data.

Do not hardcode dashboard numbers.

## 5. Production Orders Table

Create a functional order table.

Columns:

| Column   | Description                 |
| -------- | --------------------------- |
| Order ID | Human-readable order number |
| Product  | Product name                |
| Quantity | Production quantity         |
| Status   | Current order status        |
| Due Date | Expected completion date    |
| Actions  | Available status transition |

Requirements:

- Fetch orders from the backend.
- Display loading state.
- Display empty state.
- Display API error state.
- Format dates consistently.
- Use status badges with distinct but restrained colors.
- Support updating order status.
- Refresh the relevant data after successful mutations.

Status transitions:

PENDING → IN_PROGRESS → COMPLETED

Only show valid next actions.

Prevent users from completing an order that is still pending.

## 6. Create Production Order

Implement a Create Order dialog using shadcn-vue Dialog components.

Fields:

- Product Name
- Quantity
- Due Date

Validation:

- Product name is required.
- Quantity must be a positive integer.
- Due date must be a valid date.
- Show clear validation messages.
- Prevent duplicate submissions while the request is processing.

On successful creation:

- Close the dialog.
- Reset the form.
- Refresh the order list.
- Update dashboard metrics.
- Show a success notification.

On failure, display a useful error message.

## 7. API Integration

Base URL:

`import.meta.env.VITE_API_BASE_URL`

Endpoints:

- `GET /api/auth/csrf`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/:id`
- `PATCH /api/orders/:id`
- `DELETE /api/orders/:id`
- `GET /api/health`

Configure Axios for credentialed requests. Fetch `/api/auth/csrf` and send `X-CSRF-Token` on POST, PUT, PATCH, and DELETE. Do not store JWTs in browser storage.

Create a dedicated API layer.

Suggested structure:

src/
components/
layout/
orders/
ui/
composables/
services/
api-client.ts
order.service.ts
stores/
order.store.ts
types/
order.types.ts
views/
ProductionOrdersView.vue
lib/

Do not put API requests directly inside UI components.

Use Pinia for shared order state where appropriate.

## 8. Shared Data Contract

Order:

- id: string
- orderNumber: string
- productName: string
- quantity: number
- status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'
- dueDate: string
- createdAt: string
- updatedAt: string

Create order request:

{
"productName": "Steel Frame",
"quantity": 100,
"dueDate": "2026-12-20"
}

Update status request:

{
"status": "IN_PROGRESS"
}

Success response:

{
"success": true,
"data": {},
"message": "Operation successful"
}

Error response:

{
"success": false,
"message": "Something went wrong",
"code": "VALIDATION_ERROR"
}

Handle HTTP errors and unexpected responses gracefully.

## 9. Responsive Design

Desktop:

- Sidebar and main content displayed side by side.
- Table uses available screen width.

Tablet:

- Reduce spacing and adapt the layout.

Mobile:

- Sidebar should collapse or become a mobile navigation.
- Table must remain usable.
- Avoid horizontal overflow where possible.
- Forms should fit the screen.

## 10. Accessibility

- Use semantic HTML.
- Provide labels for form fields.
- Support keyboard navigation.
- Ensure visible focus states.
- Do not rely on color alone to communicate order status.
- Use accessible dialog behavior.

## 11. Engineering Requirements

- Use TypeScript strict mode.
- Avoid `any`.
- Avoid unnecessary abstractions.
- Keep components focused and reusable.
- Separate API logic, state management, and UI.
- Avoid duplicated business logic.
- Handle loading, error, and empty states.
- Do not hardcode API data.
- Do not introduce unnecessary dependencies.

Use shadcn-vue components where appropriate:

- Button
- Input
- Label
- Dialog
- Badge
- Select
- Skeleton
- Separator
- Sonner

Customize components to match the application's visual direction.

## 12. Definition of Done

The frontend is complete when:

1. The application starts successfully.
2. The production orders page displays real backend data.
3. Users can create production orders.
4. Users can update valid order statuses.
5. Dashboard metrics update correctly.
6. Loading, empty, and error states work.
7. Responsive layouts work.
8. ESLint passes.
9. TypeScript typecheck passes.
10. Production build succeeds.

## 13. Final Report

After implementation, provide:

- Setup completed
- Dependencies installed
- Files created or modified
- Features implemented
- API endpoints integrated
- Commands to run the frontend
- Lint, typecheck, and build results
- Known issues or incomplete work

Do not claim something works unless you have tested it.

Prioritize a complete, working application over unnecessary visual complexity.
