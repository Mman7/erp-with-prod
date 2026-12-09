Act as a Senior TypeScript Architect and Software Engineer.

Your task is to audit the entire monorepo and improve the codebase to follow modern TypeScript engineering standards, with a strong emphasis on readability, simplicity, type safety, maintainability, and separation of concerns.

Do not focus only on making ESLint pass. The objective is to make the code genuinely better for experienced developers and future contributors.
Follow these principles throughout the project:
- Readability over cleverness.
- Simplicity over unnecessary abstraction.
- Explicitness over implicit behavior.
- Composition over excessive inheritance.
- Strong typing over unsafe type assertions.
- Small, focused functions over large functions.
- Clear responsibilities over tightly coupled code.
- Consistent conventions over individual coding preferences.
- Maintainable solutions over premature optimization.
Code should be understandable without requiring developers to mentally execute complicated expressions.
Inspect all TypeScript files and improve the following:
- Avoid any entirely.
- Avoid unnecessary type assertions.
- Avoid non-null assertions (!).
- Avoid unsafe type casting.
- Avoid @ts-ignore.
- Use unknown when the type is genuinely unknown.
- Narrow types before accessing properties.
- Prefer discriminated unions for state-dependent data.
- Use explicit types for public APIs and important interfaces.
- Avoid unnecessary generic parameters.
- Avoid overly complicated conditional and mapped types.
- Ensure external input is validated at runtime.
- Prefer type over interface consistently.
- Use descriptive and meaningful type names.
- Avoid duplicate type definitions.
- Avoid unnecessarily broad types.
- Avoid repeating complex types; extract reusable types when justified.
- Keep domain types separate from transport and persistence types where appropriate.
- Give exported functions explicit return types.
- Use meaningful parameter names.
- Avoid functions with too many parameters.
- Avoid functions with multiple unrelated responsibilities.
- Keep functions focused on one logical task.
- Avoid unnecessary async/await.
- Handle errors explicitly.
Inspect the entire project for:
- Nested ternary operators.
- Deeply nested conditional expressions.
- Complicated boolean expressions.
- Unnecessary optional chaining.
- Unnecessary nullish coalescing.
- Implicit type coercion.
- Multiple assignments in one expression.
- Overly compressed object construction.
- Unnecessary one-line functions.
- Complex inline callbacks.
Prefer extracting meaningful variables and helper functions when doing so improves understanding.

Do not blindly extract every expression into a variable.
- Avoid vague names such as data, result, item, value, temp, and obj when a more descriptive name is appropriate.
- Use meaningful function and variable names.
- Use consistent naming conventions.
- Avoid abbreviations unless they are widely understood.
- Ensure boolean variables communicate true/false meaning.
- Ensure functions communicate their actions.
Use these as general guidelines:
- Cognitive complexity: preferably 10 or below.
- Cyclomatic complexity: preferably 10 or below.
- Maximum nesting depth: 3.
- Maximum function parameters: 4.
- Prefer functions below 50 lines.
- Treat functions exceeding 100 lines as requiring review.
- Avoid unnecessary nested callbacks.
These are guidelines, not reasons to create artificial abstractions.
Review the architecture across the entire monorepo.
Inspect:
- Routes.
- Controllers.
- Services.
- Repositories.
- Database access.
- Validation schemas.
- Middleware.
- Error handling.
- Authentication and authorization.
- Domain boundaries.
Enforce the intended dependency direction:

Routes → Controllers → Services → Repositories → Database.

Responsibilities:
- Routes: HTTP endpoint definitions and middleware composition.
- Controllers: HTTP request and response handling.
- Services: business logic and orchestration.
- Repositories: data access and persistence.
- Validation: validating untrusted external input.
Controllers should not contain business logic or database queries.

Services should not depend on HTTP request or response objects.

Repositories should not contain business logic.

Avoid unnecessary abstractions and excessive dependency injection.
Inspect:
- Vue components.
- Composables.
- Stores.
- API clients.
- Form handling.
- Validation.
- Routing.
- Shared utilities.
- Type definitions.
Responsibilities:
- Components should focus on presentation and user interaction.
- Composables should encapsulate reusable reactive logic.
- Stores should manage shared application state.
- API clients should centralize HTTP communication.
- Validation should be reusable where appropriate.
- Business logic should not be unnecessarily duplicated across components.
Avoid unnecessarily large Vue components.

Use Composition API patterns consistently.

Avoid excessive watchers when computed properties or direct reactive derivation are more appropriate.

Avoid unnecessary component abstractions.
Review error handling throughout the project.
- Avoid swallowing exceptions.
- Avoid empty catch blocks.
- Avoid generic errors when more meaningful errors are possible.
- Use consistent error handling conventions.
- Avoid exposing internal implementation details to API clients.
- Ensure asynchronous operations are handled correctly.
- Avoid floating promises.
- Avoid unsafe error type assumptions.
- Prefer centralized error handling where appropriate.
Identify:
- Duplicated business logic.
- Repeated validation.
- Repeated API response structures.
- Repeated utility functions.
- Repeated conditional logic.
- Duplicate type definitions.
- Similar components that could reasonably share implementation.
Extract shared code only when it improves maintainability.

Do not create abstractions just to eliminate a few lines of duplication.
Review the existing ESLint configuration.

Ensure:
- Rules are correctly scoped.
- Type-aware rules only run where TypeScript type information is available.
- Vue parser configuration is correct.
- JavaScript, TypeScript, and Vue configurations do not conflict.
- Test files have appropriate overrides.
- Generated files and build artifacts are ignored.
- Existing architectural import restrictions remain enforced.
Do not disable rules just to make lint pass.

Do not add arbitrary stylistic restrictions that make code unnecessarily verbose.

Ensure the configuration is compatible with the installed ESLint, TypeScript, Vue parser, and plugin versions.
Inspect:
- Unit tests.
- Integration tests.
- API tests.
- Component tests.
- Mocking strategies.
- Test coverage.
- Edge cases.
- Error scenarios.
Improve tests where necessary.

Do not change application behavior simply to make tests pass.

Do not remove tests because they expose implementation problems.
Identify meaningful issues involving:
- Unnecessary database queries.
- N+1 query patterns.
- Unnecessary reactive computations.
- Memory leaks.
- Unhandled asynchronous operations.
- Unsafe input handling.
- Missing authorization checks.
- Sensitive information exposure.
- Insecure error responses.
- Inappropriate trust in client-provided data.
Do not sacrifice readability for speculative performance optimizations.
When modifying code:
1. Understand the existing implementation first.
2. Understand its callers and dependencies.
3. Preserve existing functionality.
4. Preserve API contracts unless a change is explicitly justified.
5. Avoid unnecessary changes to public interfaces.
6. Prefer small, focused refactoring steps.
7. Avoid introducing unnecessary dependencies.
8. Do not rewrite entire modules without a clear reason.
9. Do not create abstractions that make simple code harder to understand.
10. Run relevant tests and validation after changes.
Do not perform mass automated transformations without reviewing the results.
Work through the repository systematically.

Phase 1: Discovery
- Inspect the monorepo structure.
- Inspect package.json files.
- Inspect TypeScript configurations.
- Inspect ESLint configuration.
- Identify frontend, backend, shared packages, scripts, and tests.
- Understand existing architecture.
Phase 2: Audit
- Identify readability issues.
- Identify type safety problems.
- Identify architectural violations.
- Identify duplicated logic.
- Identify unnecessarily complex functions.
- Identify inconsistent conventions.
- Identify potential runtime errors.
Phase 3: Prioritization

Classify findings:
- Critical: Security, correctness, data integrity, and runtime failures.
- High: Architectural violations and unsafe typing.
- Medium: Readability, maintainability, and duplication.
- Low: Minor stylistic inconsistencies.
Phase 4: Refactoring
- Fix critical and high-priority issues first.
- Refactor medium-priority issues.
- Address low-priority issues where worthwhile.
- Keep changes focused and reviewable.
Phase 5: Verification

Run the relevant commands:
- ESLint.
- TypeScript type checking.
- Unit tests.
- Integration tests.
- Build verification.
Use the actual scripts defined in the project.

Do not claim success when a command fails.
- Do not change business requirements.
- Do not remove existing features.
- Do not weaken TypeScript strictness.
- Do not introduce any to bypass typing problems.
- Do not disable ESLint rules to hide issues.
- Do not modify generated files.
- Do not modify database migrations unnecessarily.
- Do not change API contracts without justification.
- Do not refactor code merely to satisfy personal stylistic preferences.
- Do not make unrelated changes.
- Preserve the existing project architecture unless there is a compelling reason to improve it.
When finished, provide:
1. Overall codebase quality assessment.
2. Most significant problems discovered.
3. Files and modules refactored.
4. Type safety improvements.
5. Readability improvements.
6. Architectural improvements.
7. ESLint configuration improvements.
8. Security and reliability findings.
9. Tests and commands executed.
10. Remaining issues that require attention.
For each significant change, explain:
- What was wrong.
- Why it was problematic.
- What was changed.
- Why the new implementation is better.
The resulting codebase should demonstrate the following characteristics:
- A developer can understand a function without mentally decoding it.
- Variables and functions communicate their purpose.
- Components have clear responsibilities.
- Business logic is separated from infrastructure.
- Types accurately represent runtime data.
- Errors are handled predictably.
- Duplication is controlled.
- Abstractions are justified.
- Code is consistent across the monorepo.
- New developers can understand the project without excessive explanation.
The goal is not the fewest lines of code.

The goal is the clearest, safest, simplest, and most maintainable implementation possible.