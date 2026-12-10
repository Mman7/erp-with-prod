# Monorepo Refactoring Guidelines

Use these guidelines for focused code and documentation improvements in this pnpm monorepo.

## Priority

1. Security, correctness, data integrity, and runtime failures.
2. Architectural violations and unsafe typing.
3. Readability, maintainability, and controlled duplication.
4. Stylistic consistency that does not require artificial abstractions.

## TypeScript

- Use strict TypeScript and do not introduce explicit `any`.
- Avoid unnecessary assertions, non-null assertions, and `@ts-ignore`.
- Narrow unknown values before access.
- Use discriminated unions for state-dependent data.
- Give exported functions explicit return types.
- Keep public types separate from transport types where justified.
- Extract reusable types only when duplication is meaningful.
- Use meaningful names and keep functions below 50 lines when practical.
- Review functions over 100 lines instead of automatically extracting every block.

## Architecture

Backend dependencies should follow:

```text
Routes -> Controllers -> Services -> Repositories -> Prisma
```

- Routes compose middleware and endpoints.
- Controllers handle HTTP request and response mapping.
- Services implement business rules and orchestration.
- Repositories encapsulate persistence.
- Validation middleware validates external input before services run.
- Controllers must not contain business rules or Prisma queries.
- Services must not depend on Express request or response objects.
- Repositories must not contain HTTP or domain policy logic.

Frontend responsibilities should remain separated:

- Components handle presentation and user interaction.
- Composables encapsulate reusable Vue behavior.
- Pinia stores manage shared application state.
- API modules centralize HTTP communication and response handling.
- Validation remains reusable where appropriate.

## Readability

- Prefer direct code over clever expressions.
- Avoid nested ternaries and deeply nested conditionals.
- Avoid unnecessary optional chaining and nullish coalescing.
- Extract meaningful variables or helpers rather than compressing logic.
- Keep callback nesting shallow.
- Avoid broad catch blocks and swallowed exceptions.
- Handle asynchronous operations without floating promises.

## Security and Reliability

- Validate external bodies, parameters, and queries at runtime.
- Never pass untrusted objects directly to Prisma create/update operations.
- Never concatenate untrusted input into SQL.
- Protect state-changing authenticated requests with CSRF and origin checks.
- Keep secrets out of source control and API responses.
- Return safe centralized errors and log operational details server-side.
- Verify test databases are isolated from development and production databases.

## Refactoring Process

1. Inspect the implementation and its callers.
2. Preserve existing functionality and API contracts.
3. Make small, reviewable changes.
4. Prefer clear abstractions over speculative generalization.
5. Run focused tests, then lint, typecheck, and build checks.
6. Do not disable rules or weaken strictness to make checks pass.

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
pnpm test:frontend:e2e
```

Report command failures rather than claiming success.
