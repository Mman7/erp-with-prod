# UI Design Brief --- SuDu AI Production Order Dashboard

> **Purpose of this document:** Give this file to an AI coding agent as
> the design and frontend implementation brief. Build the actual user
> interface described below. Do not merely summarize this document or
> create a static mockup.

## 1. Product Context

Design a polished **Production Order Management Dashboard** for SuDu AI,
an AI-driven ERP/MES platform.

This assessment prototype focuses on one workflow: monitoring production
orders, creating an order, and moving it through its production
lifecycle.

The product should feel like a credible B2B manufacturing operations
application: professional, calm, precise, efficient, and easy to scan
during daily use.

### Primary user

An operations coordinator, production planner, or manufacturing manager
who needs to understand the current production workload and quickly
update order progress.

### Core user goals

1.  Understand the production workload at a glance.
2.  Identify pending, active, completed, and overdue orders.
3.  Find and inspect a production order.
4.  Create a production order with minimal friction.
5.  Advance an order through its supported status lifecycle.

Do not turn this into a generic admin template, marketing website,
analytics platform, or full ERP. Keep the experience centered on
production orders.

## 2. Implementation Instructions

Before coding:

1.  Inspect the existing repository, installed dependencies, routing,
    styling setup, and reusable components.
2.  Reuse the existing project conventions and component library where
    practical.
3.  Do not replace working project configuration or install duplicate
    libraries without a reason.
4.  If the repository is empty, implement the UI using the existing
    intended stack: Vue 3, TypeScript, Vite, and Tailwind CSS.
5.  Use Pinia for shared order state.
6.  Keep API calls in a dedicated service layer; do not call `fetch`
    directly from presentation components.
7.  Build reusable components for repeated UI patterns, but do not
    over-abstract simple elements.
8.  Implement a functional interface, not just a visual screenshot.
    Buttons, forms, filters, dialogs, and status actions must work.
9.  Use realistic mock data only if the backend is not available yet.
    Keep mock data behind a service/repository boundary so it can be
    replaced by the real API without rewriting the UI.
10. Do not invent additional backend capabilities. The current required
    API supports listing, creating, and updating order status.

## 3. Visual Direction

### Overall direction: Modern Industrial SaaS

Create a clean, premium enterprise dashboard with a subtle
manufacturing/operations identity.

The interface should communicate: - Operational clarity - Reliability -
Precision - Efficiency - Control over ongoing work

Avoid: - Generic dashboard templates with too many cards - Excessive
gradients or colorful backgrounds - Glassmorphism - Heavy drop shadows -
Decorative charts that do not support a real task - Huge empty hero
sections - Excessive pills, tags, labels, and icons - Emoji as interface
icons - Overly rounded, playful consumer-app styling - Dense,
spreadsheet-like visual clutter

### Color system

Use a restrained neutral foundation with a clear blue primary accent.

  Token            Color       Usage
  ---------------- ----------- -----------------------------------
  App background   `#F7F8FA`   Main application canvas
  Surface          `#FFFFFF`   Panels, table, dialogs
  Primary text     `#172033`   Titles and important values
  Secondary text   `#667085`   Supporting information
  Muted text       `#98A2B3`   Hints and low-emphasis metadata
  Border           `#E6E9EF`   Dividers and component outlines
  Primary          `#315EFB`   Main action, links, focus accents
  Primary hover    `#254BDA`   Hover state
  Pending          `#D99018`   Pending status
  In progress      `#3478D4`   In-progress status
  Completed        `#21956A`   Completed status
  Danger           `#D64545`   Errors and destructive actions

Status colors must always be paired with readable text. Never rely on
color alone.

Use subtle tinted status backgrounds with sufficiently contrasting text.
Keep the rest of the interface neutral.

### Typography

-   Use a modern sans-serif such as Inter or the system sans-serif
    stack.
-   Use strong hierarchy, not oversized typography.
-   Page title: approximately 24--28px, semibold.
-   Section headings: approximately 15--18px, semibold.
-   Body and table text: approximately 13--14px.
-   Supporting labels: approximately 12--13px.
-   Use tabular numerals for quantities and metrics where possible.
-   Maintain readable line-height and avoid tiny low-contrast text.

### Shape and elevation

-   Use consistent, restrained corner radii (roughly 8--12px).
-   Prefer thin borders over shadows.
-   Use subtle shadows only for overlays such as dialogs and dropdowns.
-   Buttons and inputs should have clear hover, focus, active, and
    disabled states.
-   Avoid rounding every element into a pill. Reserve pill shapes mainly
    for status badges.

## 4. Application Shell

Build a desktop-first dashboard that also adapts well to tablet and
mobile.

### Sidebar

Use a compact left sidebar on desktop, approximately 220--240px wide.

Contents: - SuDu AI wordmark or a simple text-based brand treatment. - A
small workspace label such as `MANUFACTURING`. - Navigation item:
**Overview**. - Navigation item: **Production Orders** (active). -
Optional disabled/"Coming soon" navigation entries only if they do not
distract or imply implemented functionality. - Bottom area for a simple
user profile placeholder or workspace information.

The current assessment only implements Production Orders. Do not build
nonfunctional pages for Inventory, Machines, Analytics, or Settings. If
secondary navigation is included for product context, clearly mark it as
unavailable and do not make it appear functional.

On mobile, collapse the sidebar into a compact top bar with a menu
control or use a simple top navigation. Do not let the sidebar consume
most of the viewport.

### Main content area

-   Use a light neutral page background.
-   Keep a consistent horizontal content gutter.
-   Set a comfortable maximum content width while allowing the order
    table to use available space.
-   Align page title, primary action, summary, and order list to a
    consistent grid.
-   Avoid excessive nested containers.

## 5. Dashboard Page

### Page header

At the top of the main content:

**Eyebrow (optional):** `OPERATIONS`

**Title:** `Production Orders`

**Description:**
`Track production progress and manage your manufacturing workload.`

**Primary action:** `Create Order`

Place the title and description on the left and the primary action on
the right on desktop. Stack them cleanly on narrow screens.

The primary action must be visually prominent without being oversized.

### Summary metrics

Display four compact summary cards:

1.  **Total Orders**
2.  **Pending**
3.  **In Progress**
4.  **Completed**

Each card should contain: - A small, restrained label. - A prominent
numeric value. - A small relevant icon only if it improves scanning. -
Optional concise supporting text, but do not add fake percentage changes
or invented trends.

The numbers must be calculated from the actual order collection in the
store. Do not hardcode them.

Keep cards visually quiet: white surface, subtle border, consistent
height, and limited decoration. On desktop show four columns; on tablet
two columns; on mobile one or two columns depending on available width.

Do not add charts unless real data and a clear user need justify them.

## 6. Production Orders Section

Below the summary, create the main orders workspace.

### Section heading

-   Title: `All Production Orders`
-   Supporting count: e.g. `12 orders` (must be derived from the
    displayed dataset)
-   Optional compact search input.
-   Optional status filter.

Search and filter are useful enhancements, but do not let them delay the
required CRUD workflow. If implemented, they must actually filter the
displayed data.

### Table design

Use a clean, well-spaced table with subtle row dividers.

Required columns:

  Column     Content
  ---------- -------------------------------------------------
  Order ID   Human-readable order number, e.g. `PO-000124`
  Product    Product name
  Quantity   Integer, right-aligned
  Status     Text status badge and allowed next action
  Due Date   Consistent formatted date
  Action     Contextual status action or compact action menu

Visual guidance: - Table header uses muted, medium-weight text. - Rows
have comfortable vertical padding. - Order ID can use medium weight or a
slightly monospaced treatment. - Product name is the primary text in
each row. - Quantity should align consistently. - Dates should be easy
to scan. - Use a subtle row hover state. - Avoid vertical borders
between every column. - Do not use excessive icons in every cell.

If space is constrained on tablet, allow horizontal scrolling with a
visible affordance. On mobile, use either a horizontally scrollable
table or a compact order-card layout. Preserve every required field and
action.

### Example order data for visual development

Use this only as mock content if no API data is available:

  Order ID    Product                    Quantity Status        Due Date
  ----------- ------------------------ ---------- ------------- ------------
  PO-000124   Industrial Water Pump           120 In Progress   2026-12-12
  PO-000125   Stainless Steel Valve           300 Pending       2026-12-14
  PO-000126   Control Panel Assembly           45 Completed     2026-12-08
  PO-000127   Hydraulic Connector             800 In Progress   2026-12-10
  PO-000128   Motor Housing                   160 Pending       2026-12-18
  PO-000129   Pressure Sensor Unit             75 Pending       2026-12-20

Do not present these example records as real production data. Replace
them with API results when the backend is connected.

## 7. Status System and Workflow

The supported statuses are:

-   `PENDING` → Display label: **Pending**
-   `IN_PROGRESS` → Display label: **In Progress**
-   `COMPLETED` → Display label: **Completed**

The normal workflow is:

`Pending → In Progress → Completed`

### Status presentation

-   Pending: subtle amber badge.
-   In Progress: subtle blue badge.
-   Completed: subtle green badge.

Each badge must include its text label.

### Status interaction

-   A Pending order should offer an action such as `Start Order`.
-   An In Progress order should offer an action such as
    `Mark Completed`.
-   A Completed order should not offer another status transition in this
    prototype.
-   Do not allow arbitrary status selection if the backend only supports
    forward transitions.
-   Ask for confirmation only if the action is consequential enough to
    justify the extra step; avoid unnecessary confirmation dialogs for
    routine updates.
-   Show a per-row loading state while an update is in progress.
-   Prevent duplicate submissions.
-   If the API rejects the update, preserve the previous status and
    display a clear error.

The backend is authoritative. Frontend logic is for user experience, not
a replacement for server-side transition validation.

## 8. Create Production Order Dialog

Clicking **Create Order** opens a focused modal dialog.

### Dialog layout

Title: `Create Production Order`

Description: `Add a new order to your production schedule.`

Fields:

1.  **Product Name**
    -   Text input.
    -   Placeholder: `e.g. Industrial Water Pump`.
    -   Required.
    -   Trim leading/trailing whitespace.
2.  **Quantity**
    -   Numeric input.
    -   Placeholder: `Enter quantity`.
    -   Required.
    -   Must be a positive integer.
    -   Do not accept zero, negative numbers, decimals, or non-numeric
        values.
3.  **Due Date**
    -   Date input.
    -   Required.
    -   Must contain a valid date.
    -   Use a consistent date format.

Actions: - Secondary: `Cancel` - Primary: `Create Order`

### Dialog behavior

1.  Open the dialog from the page action.
2.  Move keyboard focus into the dialog.
3.  Validate fields and show inline messages.
4.  Disable the submit button while the request is being sent.
5.  Prevent duplicate submissions.
6.  On success, close the dialog, refresh or update the order list,
    update summary metrics, and show success feedback.
7.  On failure, keep the dialog open and display a useful error message.
8.  Reset the form when appropriate.

The backend generates the order ID, order number, initial status, and
timestamps. Do not ask the user to enter these values.

## 9. Required UI States

Design these states as part of the real implementation, not as
afterthoughts.

### Initial loading

-   Show a restrained skeleton or progress indicator.
-   Avoid flashing an empty state before the first request completes.

### Loaded

-   Display summary metrics and the order list.

### Empty state

Title: `No production orders yet`

Description:
`Create your first production order to start tracking manufacturing progress.`

Action: `Create Order`

### Search/filter no-results state

If filters return no matches, say so clearly and provide a way to clear
the filter.

### API error state

-   Explain that orders could not be loaded.
-   Provide a `Try Again` action.
-   Do not expose raw stack traces or internal error details.

### Form validation state

-   Display messages next to the relevant fields.
-   Preserve valid user-entered values.
-   Make the error easy to identify without relying on color alone.

### Mutation state

-   Show a loading state on the specific button or row being updated.
-   Keep unrelated rows interactive where safe.

### Success feedback

Use a small toast or inline status message. Keep it concise and
non-blocking.

## 10. Responsive Requirements

### Large desktop

-   Sidebar remains visible.
-   Header and create action share one row.
-   Four metric cards share one row.
-   Table uses the available content width.

### Tablet

-   Sidebar may become narrower or collapsible.
-   Metrics wrap into two columns.
-   Table remains readable and can scroll horizontally.

### Mobile

-   Use a compact top navigation.
-   Stack the page title and create action.
-   Metrics use a compact two-column grid or one column if necessary.
-   Use a mobile-friendly order-card layout or horizontally scrollable
    table.
-   Ensure actions are reachable without hover.
-   Dialog should fit within the viewport and scroll internally if
    needed.
-   Avoid horizontal page overflow.

Do not simply shrink the desktop layout. Reorganize the content for
smaller screens.

## 11. Accessibility and Interaction Quality

Meet these requirements:

-   Use semantic page landmarks and a logical heading hierarchy.
-   Use semantic table markup for tabular presentation.
-   Every input has a visible label.
-   Every button has a clear accessible name.
-   All interactive controls are keyboard reachable.
-   Provide a clearly visible focus ring.
-   Use correct dialog semantics and accessible naming.
-   Keep focus inside the modal while it is open and restore focus when
    it closes.
-   Support Escape to close the dialog when safe.
-   Associate validation messages with their inputs.
-   Announce success/error feedback through an appropriate live region.
-   Never use color as the only status indicator.
-   Maintain adequate text and control contrast.
-   Do not rely on hover-only interactions.
-   Respect reduced-motion preferences.

## 12. Motion and Micro-interactions

Keep motion subtle and functional.

Allowed: - Short hover/focus transitions. - Subtle dialog fade/scale
transition. - Small loading indicators. - Brief toast entrance/exit. -
Subtle row hover background.

Avoid: - Large page entrance animations. - Parallax. - Animated counters
that delay access to values. - Excessive bouncing or spring effects. -
Motion that makes a business dashboard feel like a promotional website.

Use short transitions and respect `prefers-reduced-motion`.

## 13. Suggested Component Structure

Adapt this to the existing codebase rather than forcing an exact
structure:

``` text
src/
├── components/
│   ├── layout/
│   │   ├── AppSidebar.vue
│   │   └── DashboardHeader.vue
│   ├── dashboard/
│   │   └── OrderSummary.vue
│   ├── orders/
│   │   ├── OrdersToolbar.vue
│   │   ├── OrdersTable.vue
│   │   ├── OrderTableRow.vue
│   │   ├── OrderStatusBadge.vue
│   │   └── CreateOrderDialog.vue
│   └── ui/
│       ├── BaseButton.vue
│       ├── BaseInput.vue
│       ├── BaseDialog.vue
│       ├── LoadingState.vue
│       └── EmptyState.vue
├── views/
│   └── ProductionOrdersView.vue
├── stores/
│   └── order.store.ts
├── services/
│   └── order.service.ts
├── composables/
├── types/
└── main.ts
```

### Component responsibilities

-   `ProductionOrdersView`: page composition and coordination.
-   `OrderSummary`: derives and displays summary metrics.
-   `OrdersToolbar`: search and status filter, if implemented.
-   `OrdersTable`: renders the list and table-level states.
-   `OrderTableRow`: renders one order and its permitted action.
-   `OrderStatusBadge`: consistent status presentation.
-   `CreateOrderDialog`: form state and user input.
-   `order.store`: shared order collection and async actions.
-   `order.service`: HTTP communication and response handling.

Keep business rules out of presentational components. Avoid duplicating
status transition rules in multiple components.

## 14. Functional Acceptance Criteria

The implementation is complete only when:

-   [ ] The page has a coherent application shell and clear Production
    Orders page header.
-   [ ] Summary metrics are calculated from current order data.
-   [ ] Orders display ID, product name, quantity, status, and due date.
-   [ ] Create Order opens a working dialog.
-   [ ] Product name, quantity, and due date are validated.
-   [ ] A valid order can be submitted to the API.
-   [ ] New orders appear in the list and summary metrics update.
-   [ ] Pending orders can be moved to In Progress.
-   [ ] In Progress orders can be moved to Completed.
-   [ ] Completed orders do not expose unsupported transitions.
-   [ ] Loading, empty, error, and success states work.
-   [ ] Search/filter controls work if they are included.
-   [ ] Layout is usable on desktop, tablet, and mobile.
-   [ ] Keyboard navigation and visible focus states work.
-   [ ] No important action is decorative or nonfunctional.
-   [ ] No fake charts, fake trends, or invented backend features are
    shown.

## 15. Final Instructions to the AI Coding Agent

Build the interface in the existing repository and make the result feel
production-ready within the assessment scope.

Prioritize in this order:

1.  Correct information hierarchy and clean visual design.
2.  Complete create and status-update workflows.
3.  Accurate loading, empty, validation, and error states.
4.  Responsive behavior.
5.  Accessibility and keyboard interaction.
6.  Reusable, maintainable Vue components.

Do not spend time implementing features outside this brief. Do not build
a complete ERP. Do not add AI features or fake analytics. Do not change
the backend API contract without explaining why and updating the
corresponding documentation.

When finished, report: - What UI was implemented. - Which files were
created or changed. - Which interactions are functional. - Any
assumptions or missing backend integration. - How to run the frontend
locally.
