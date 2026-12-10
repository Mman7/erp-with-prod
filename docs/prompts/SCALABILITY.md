# Scalability Considerations

The application uses a domain-based modular monolith to keep the initial deployment simple while preserving clear module boundaries.

## Current Design

- Route -> Controller -> Service -> Repository -> Prisma dependency direction
- PostgreSQL persistence through Prisma migrations
- Transactional, concurrency-safe order-number allocation
- Conditional status updates
- Search, status filtering, and pagination for order lists
- Database indexes for common order fields
- JWT authentication and reusable authentication middleware
- Stateless API instances with no application-session memory
- Environment-based configuration and centralized error handling
- In-process rate limiting

## Future Improvements

Introduce improvements only when workload or operational requirements justify them:

- Add workload-specific PostgreSQL indexes and review query plans.
- Use a managed PostgreSQL service and connection pooling.
- Replace the in-process limiter with a shared store or API gateway.
- Deploy multiple stateless instances behind a load balancer.
- Use Redis caching with explicit invalidation when repeated reads create measurable database pressure.
- Add background processing for notifications or expensive integrations.
- Add centralized logging, metrics, tracing, and alerting.
- Extract individual domains into services only after clear scaling or team ownership requirements exist.

Docker, Redis, RabbitMQ, Kafka, Kubernetes, and microservices are future options, not current dependencies.

## Strategy

Keep the modular monolith until maintainability, latency, scale, or deployment independence requires a change. Base infrastructure decisions on measured workload data rather than anticipated complexity.
