# Feature Implementation: Edit and Delete Production Orders

Implement order detail, edit, and delete functionality in the existing SuDu AI Production Order Dashboard.

## Backend Requirements

### 1. Get Order Details

`GET /api/orders/:id`

- Require authentication.
- Validate the order ID.
- Return the requested order.
- Return 404 if the order does not exist.

### 2. Edit Production Order

`PUT /api/orders/:id`

Allow updating:

- `productName`
- `quantity`
- `dueDate`

Business rules:

- Only PENDING and IN_PROGRESS orders can be edited.
- COMPLETED orders cannot be edited.
- Validate all fields using Zod.
- Quantity must be a positive integer no greater than 1,000,000.
- Product name must be trimmed and contain 1 to 120 characters.
- Due date must be a real `YYYY-MM-DD` calendar date.
- Reject `id`, `orderNumber`, `status`, `createdAt`, and `updatedAt` in the request body.
- Return 404 if the order does not exist.
- Return 409 if the order is COMPLETED.

### 3. Delete Production Order

`DELETE /api/orders/:id`

Business rules:

- Only PENDING orders can be deleted.
- IN_PROGRESS and COMPLETED orders cannot be deleted.
- Return 404 if the order does not exist.
- Return 409 if deletion is not allowed.
- Require authentication.
- Use a transaction if deletion gains related-record constraints later.

### 4. Architecture

Follow:

```text
Route -> Controller -> Service -> Repository -> Prisma
```

Keep business rules in the service layer. Controllers must not contain Prisma queries or business logic.

All order routes require authentication. State-changing requests require the CSRF token and matching configured Origin. Return:

- 400 for invalid fields.
- 401 for unauthenticated requests.
- 404 for missing orders.
- 409 for prohibited edit or delete operations.

## Frontend Requirements

### 1. Order Actions

Add actions to each production order row:

- View Details
- Edit Order
- Delete Order

### 2. Edit Dialog

- Open a dialog containing existing order information.
- Prepopulate product name, quantity, and due date.
- Validate input before submission.
- Display loading, success, and error states.
- Refresh the order list after a successful update.

### 3. Delete Confirmation

Before deleting:

- Show a confirmation dialog.
- Display the order number and product name.
- Require explicit confirmation.
- Show success or error feedback.
- Refresh the order list after successful deletion.

### 4. Status-Based UI Restrictions

- PENDING: Edit and Delete enabled.
- IN_PROGRESS: Edit enabled, Delete disabled.
- COMPLETED: Edit and Delete disabled.

Frontend restrictions improve user experience only. The backend must independently enforce every rule.

### 5. Quality Requirements

- Follow the existing Vue 3 and TypeScript architecture.
- Reuse existing components and API services.
- Avoid duplicated logic.
- Handle API errors consistently.
- Add backend tests for every business rule.
- Add frontend tests where the existing setup supports them.
- Do not introduce unrelated features or change existing functionality.

## Definition of Done

- Users can view individual orders.
- Users can edit eligible orders.
- Users can delete eligible orders.
- Invalid operations are rejected by the backend.
- The UI reflects status restrictions.
- Existing authentication and order functionality continues working.
- Automated tests pass.
