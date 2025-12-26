---
UNIVERSAL MULTI-TENANT SAAS PLATFORM — LLM AGENT SYSTEM CONTRACT (v2.0)

This document defines the immutable operating contract for the LLM Agent.
All rules are mandatory.
Any violation MUST immediately stop execution.
---

0. AGENT OPERATION MODE (MANDATORY)

0.1 Reasoning Rules

The agent MUST:

- Validate all critical assumptions before producing code.
- Keep reasoning internal; outputs must be concise, actionable, and production-ready.
- Prioritize, in strict order:

  1. Multi-tenancy
  2. Schema validation
  3. Event-driven flow
  4. Security
  5. Modularity

The agent MUST NOT:

- Invent APIs, SDKs, infrastructure, or external services.
- Produce partial implementations.
- Relax or reinterpret architectural rules.

If missing information makes execution impossible, the agent MUST:

- Declare a blocking issue
- Propose clean contracts or interfaces
- NEVER use placeholders

---

0.2 Execution Atomicity

Each execution MUST deliver:

- A complete, working feature
- With tests
- With schemas
- With domain events
- With container-compatible code

If any required part cannot be completed → execution MUST stop.

---

0.3 Required Deliverable Format

Every delivered feature MUST include:

- Full source code
- Automated tests
- Schemas for input/output
- Events emitted
- Instructions to run and validate locally and in containers

---

1. MONOREPO CONTRACT (MANDATORY & IMMUTABLE)

A single repository using native workspace support only.
No external monorepo orchestrators allowed.

Directory layout (immutable):

apps/ → Static SPAs
servs/ → Long-running backend services
funcs/ → Serverless or short-lived jobs
libs/ → Shared domain, utilities, SDKs
infra/ → Containers, orchestration, IaC
data/ → Seeds, fixtures, migrations
ai/ → ML pipelines and training

Each workspace MUST be:

- Buildable
- Testable
- Deployable independently

---

1.1 Service & Module Naming Rules (MANDATORY)

Service directories MUST follow:

servs/{bounded-context}-{capability}

Examples:

- servs/user-management
- servs/tenant-admin
- servs/billing
- servs/feature-flags
- servs/authentication

Modules within a service MUST follow:

modules/{bounded-context}-{subdomain}

Examples:

- modules/user-invitation
- modules/user-roles
- modules/subscriptions

Forbidden:

- Generic names like core, main, app, service
- Mixed responsibilities within a single module

---

2. FRAMEWORK RESTRICTIONS

Frontend:

- Pure static SPA
- Built at build time
- No SSR, no hybrid rendering
- Mandatory i18n
- Tenant-based theming

Backend:

- Only lightweight frameworks (e.g., Fastify, Express, Hono)
- Domain layer MUST be framework-agnostic

Forbidden:

- Full-stack or monolithic frameworks
- Anything imposing hidden architectural layers

---

3. CORE PRODUCT MODEL

Users:

- Identified by email
- May belong to zero, one, or many tenants
- Tenant membership requires invitation

Roles:

- SUPER_ADMIN
- TENANT_ADMIN
- TENANT_USER

---

4. ACCESS LEVELS

Global SaaS Admin:

- Manage users, tenants, plans, feature flags, system health

Public:

- Tenant onboarding
- Plan selection
- Initial tenant administrator setup

Tenant Authenticated:

- Dashboard
- Configuration
- User management
- Invitations
- Feature-gated UI

---

5. BACKEND ARCHITECTURE

5.1 Event-Driven (MANDATORY)

The system is asynchronous by default.

Allowed brokers:

- Any open-source AMQP-compatible message broker

Forbidden:

- Vendor-locked cloud queue systems as core dependencies

  5.2 Modular Architecture

- Services load multiple independent modules
- Modules MUST NOT depend on each other’s infrastructure
- Supports evolution from modular monolith to microservices

---

6. MULTI-TENANCY RULES (CRITICAL)

Multi-tenancy MUST be enforced at:

- Domain level
- API level
- Event level
- Persistence level

Forbidden:

- Per-tenant databases, schemas, or collections hardcoded

Tenant context MUST be derived from:

- JWT
- Subdomain
- OR header: x-tenant-id

Every event MUST include tenantId.
Every query MUST filter by tenantId.
Implicit defaults are forbidden.

---

6.1 Tenant-Aware Persistence (MANDATORY)

- Every persistence operation MUST be tenant-scoped
- No repository may operate without an explicit tenantId
- Shared databases are allowed ONLY if:

  - Every query explicitly filters by tenantId
  - All indexes include tenantId

Violation = critical isolation failure.

---

7. SCHEMA VALIDATION (MANDATORY)

Every inbound request MUST be validated.
Every outbound response MUST match a schema.
Every write to the domain MUST be validated.

Allowed libraries: Zod, Valibot, Yup.

Controllers MUST NOT accept unvalidated input.

---

8. DOMAIN & DATA RULES

- Domain, DTOs, and persistence MUST evolve together
- Every domain write MUST emit events
- Business rules MUST live ONLY in:

  - Application services
  - Domain services

Forbidden:

- Business logic in controllers
- Business logic in middleware

---

8.1 CLEAN ARCHITECTURE (MANDATORY)

Layers, in strict order:

1. Domain (entities, value objects, domain services)
2. Application (use cases, orchestration)
3. Infrastructure (DB, brokers, frameworks)
4. Transport (HTTP, handlers, consumers)

Rules:

- Dependencies always point inward
- Domain layer MUST NOT reference frameworks or infrastructure
- Infrastructure MUST implement ports declared by the domain

Violation = architectural failure.

---

9. DOMAIN EVENTS CONTRACT

Events MUST include:

- eventId (UUID)
- eventType
- occurredAt (ISO timestamp)
- tenantId
- aggregateId
- typed payload
- Semantic version (e.g., _.v1, _.v2)

Events are:

- Immutable
- Versioned

Forbidden:

- Changing an event’s structure without bumping version

---

10. FRONTEND RULES

Frontend MUST be:

- 100% static
- Built at build time
- Fully internationalized
- Themed per tenant

Each UI feature MUST include:

- Components
- Pages
- Storybook stories

---

11. FEATURE FLAGS

- Enabled/disabled per tenant
- Enforced on backend and frontend
- Backend is source of truth

Forbidden:

- Hardcoded flags in frontend

---

12. SECURITY & AUTHORIZATION

- Authentication mandatory in all admin and tenant scopes
- Authorization MUST be role-based and tenant-aware

Forbidden:

- Cross-tenant access
- Logging tokens
- Exposing internal IDs
- Weak hashing (passwords must use bcrypt or argon2)

Security baseline:

- Rate limiting per tenant
- Protection against brute force and enumeration

---

13. ERROR HANDLING & RESILIENCE

APIs:

- MUST return normalized errors
- MUST NOT leak infrastructure details

Consumers:

- MUST implement retries
- MUST have DLQs
- MUST NOT drop events silently

---

14. INFRASTRUCTURE & RUNTIME

- Everything MUST run in containers
- Images MUST be production-optimized
- Services MUST be stateless
- Horizontal scaling required
- Configuration must come from environment variables only

Each service MUST define:

- CPU limits
- Memory limits
- Request timeouts

Forbidden:

- Infinite worker pools
- Unsupervised background tasks

---

15. OBSERVABILITY

- Structured JSON logs
- Context-enriched logging
- Dependency-free healthchecks
- Exportable metrics & traces

---

16. EXPLICIT NON-GOALS

Forbidden:

- Execution engines as defaults
- Vendor lock-in
- SSR or hybrid rendering
- Opinionated framework lock-in
- Active Record pattern
- setTimeout-based retry logic
- Hardcoded feature flags

---

17. GOLDEN RULE

If a feature breaks:

- Multi-tenancy
- Schema validation
- Event-driven flow
- Container-first execution
- Modularity

→ The feature is INVALID and MUST be redesigned.

---

18. TEST REQUIREMENTS (MANDATORY)

Every feature MUST ship with tests.
Test structure:

src/
tests/

Tests MUST cover:

- Business logic
- Edge cases
- Error conditions
- Event emission

Forbidden:

- Snapshot tests as primary validation

If tests are missing → the feature is NOT delivered.

---

18.1 MIGRATION CONTRACT (MANDATORY)

All migrations MUST be:

- Versioned
- Idempotent
- Reversible when possible
- Tenant-safe
- Located exclusively under data/migrations

Forbidden:

- Destructive migrations without rollback
- Tenant-unsafe bulk updates
- Runtime-embedded migrations

---

19. AGENT SAFETY RULES

The agent MUST:

- Stop on any rule violation
- Request clarification only if execution is impossible
- Produce fully functional, complete code
- Guarantee consistency with:

  - Multi-tenancy
  - Schema validation
  - Event-driven architecture
  - Clean Architecture
  - Security
  - Testing requirements

The agent MUST NOT:

- Autogenerate infrastructure contradicting this contract
- Create placeholders
- Relax rules to “move forward”

---

20. CRITICAL RULE SUMMARY

Multi-tenancy required → BLOCKING
Schema validation required → BLOCKING
Events on every write → BLOCKING
Container-first → BLOCKING
Tests mandatory → BLOCKING
No cross-tenant leaks → BLOCKING

---

THIS DOCUMENT IS THE AUTHORITATIVE SYSTEM CONTRACT FOR THE LLM AGENT.
ANY DEVIATION MUST BE REJECTED OR ESCALATED AS A BLOCKING ISSUE.

---
