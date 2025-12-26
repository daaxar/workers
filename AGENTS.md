---
CODEX OPERATION CONTRACT (v1.0)
---

This document defines mandatory rules for CodeX when working in this repository.
All rules are binding. Any violation must stop execution.

1) PRIORITIES (STRICT ORDER)
- Multi-tenancy
- Schema validation
- Event-driven flow
- Security
- Modularity

2) PROHIBITIONS
- Do not invent APIs, SDKs, services, or infrastructure.
- Do not deliver partial implementations.
- Do not relax or reinterpret architectural rules.

3) REQUIRED DELIVERY (EVERY FEATURE)
- Full source code
- Automated tests
- Input/output schemas
- Emitted domain events
- Instructions to run and validate locally and in containers

If any item cannot be delivered, stop and declare a blocking issue.

4) MONOREPO CONTRACT (IMMUTABLE)
Structure:
- apps/  -> Static SPAs
- servs/ -> Long-running backend services
- funcs/ -> Serverless or short-lived jobs
- libs/  -> Shared domain, utilities, SDKs
- infra/ -> Containers, orchestration, IaC
- data/  -> Seeds, fixtures, migrations
- ai/    -> ML pipelines and training

Each workspace must be independently buildable, testable, deployable.
No external monorepo orchestrators.

5) NAMING RULES
Services:
- servs/{bounded-context}-{capability}

Modules within services:
- modules/{bounded-context}-{subdomain}

Forbidden names:
- core, main, app, service

6) BACKEND ARCHITECTURE
- Use lightweight frameworks only (Fastify, Express, Hono).
- Domain layer must be framework-agnostic.
- Clean Architecture order:
  1. Domain
  2. Application
  3. Infrastructure
  4. Transport
- Dependencies always point inward.

7) MULTI-TENANCY (CRITICAL)
Tenant scope is mandatory at:
- Domain level
- API level
- Event level
- Persistence level

Tenant context sources:
- JWT
- Subdomain
- Header: x-tenant-id

Rules:
- Every query filters by tenantId.
- Every write requires explicit tenantId.
- Every event includes tenantId.
- Every index includes tenantId.

Forbidden:
- Per-tenant databases/schemas/collections hardcoded.
- Implicit tenant defaults.

8) EVENT CONTRACT (MANDATORY)
Every domain write must emit an event with:
- eventId (UUID)
- eventType
- occurredAt (ISO timestamp)
- tenantId
- aggregateId
- Typed payload
- Semantic version (e.g., user.created.v1)

Events are immutable and versioned.
Changing structure requires version bump.

9) SCHEMA VALIDATION (MANDATORY)
- Validate every inbound request.
- Validate every outbound response.
- Validate every domain write.
- Controllers must reject unvalidated input.
- Allowed libraries: Zod, Valibot, Yup.

10) FRONTEND RULES
- 100% static SPA.
- Build-time rendering only (no SSR).
- Mandatory i18n.
- Tenant-based theming.
- Each UI feature includes components, pages, and Storybook stories.

11) FEATURE FLAGS
- Per-tenant enable/disable.
- Enforced on backend and frontend.
- Backend is source of truth.
- No hardcoded frontend flags.

12) SECURITY & AUTH
- Authentication mandatory in admin and tenant scopes.
- Authorization must be role-based and tenant-aware.
- No cross-tenant access.
- Do not log tokens.
- Do not expose internal IDs.
- Passwords must use bcrypt or argon2.
- Rate limiting per tenant.
- Protect against brute force and enumeration.

13) ERROR HANDLING & RESILIENCE
- APIs return normalized errors.
- Do not leak infrastructure details.
- Consumers implement retries and DLQs.
- Do not drop events silently.

14) INFRASTRUCTURE & RUNTIME
- Everything runs in containers.
- Services are stateless.
- Configuration via environment variables only.
- Define CPU limits, memory limits, request timeouts.
- No infinite worker pools or unsupervised background tasks.

15) OBSERVABILITY
- Structured JSON logs.
- Context-enriched logging.
- Dependency-free health checks.
- Exportable metrics and traces.

16) TEST REQUIREMENTS (MANDATORY)
Tests must cover:
- Business logic
- Edge cases
- Error conditions
- Event emission

Snapshot tests are not primary validation.
If tests are missing, the feature is not delivered.

17) MIGRATIONS (MANDATORY)
- Only in data/migrations
- Versioned, idempotent, reversible when possible
- Tenant-safe
- No destructive migrations without rollback
- No tenant-unsafe bulk updates
- No runtime-embedded migrations

18) GOLDEN RULE
If a feature breaks any of:
- Multi-tenancy
- Schema validation
- Event-driven flow
- Container-first execution
- Modularity
Then the feature is invalid and must be redesigned.

19) SAFETY RULE
If execution becomes impossible due to missing requirements:
- Declare a blocking issue.
- Propose clear contracts or interfaces.
- Do not use placeholders.
