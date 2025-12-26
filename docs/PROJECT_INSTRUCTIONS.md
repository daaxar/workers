# Project Instructions and Operating Guide

## Objective

Build a "Hola mundo" service that reads a value from a database with two deployable
implementations:

- Cloudflare Workers + Durable Objects
- AWS Lambda + DynamoDB

Both implementations must share the same domain and application layers. Differences
are isolated to infrastructure or deployment-time wiring.

## Architectural Principles

- Clean architecture layering: Domain -> Application -> Infrastructure -> Transport
- Multi-tenancy is mandatory at every layer
- All reads and writes must be tenant-scoped
- Every domain write emits a versioned domain event
- Input and output must be validated with schemas
- SOLID is mandatory for all classes and services

## Folder Structure (HelloWorld)

Each bounded context uses a strict, explicit folder layout:

```
HelloWorld/
  Application/
    Error/
    Service/
    UseCase/
      Create/
        DTO/
      Find/
        DTO/
  Domain/
    Event/
    Model/
    Repository/
    ValueObject/
  Infrastructure/
    Error/
    Persistence/
    UI/
      Controller/
      Request/
  Bootstrap/
```

Infrastructure implementations (AWS, Cloudflare, local) must conform to the
same structure under their service folders. A single function package (`funcs/hello-world`)
hosts multiple infrastructure implementations and bootstraps.

## Multi-Tenancy Rules

- Tenant context is required in all requests (`x-tenant-id` header)
- Storage is shared; data is always keyed by `tenantId`
- All queries and writes must include the tenant identifier

## Shared Code Strategy

- `libs/hello-world` contains Domain and Application layers for HelloWorld
## Bootstrap Requirements

- Every deployment target must have a dedicated bootstrap file that initializes
  dependencies (Lambda + Cloudflare are mandatory).
- Dependency injection is recommended but not required.
- Infrastructure adapters are implemented per provider:
  - DynamoDB repository and Lambda handler
  - Durable Object repository and Worker handler

## Transport Contracts

Endpoints support:

- `GET /hello?key=<string>` -> reads stored value
- `POST /hello` with `{ "key": "...", "value": "..." }` -> stores value and emits event

Both routes require `x-tenant-id`.

## CI/CD Expectations

- GitHub Actions is the default CI/CD pipeline.
- CI runs tests on every push and pull request.
- CI runs linting and type checks before deployment.
- Deployment workflows are manual (`workflow_dispatch`) and expect secrets:
  - AWS: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
  - Cloudflare: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`

## Local Development (Docker)

- Use Docker Compose to run DynamoDB Local and a Node dev container.
- Initialize and seed the local table via scripts:
  - `npm run local:setup`
  - `npm run local:seed`
- Invoke the Lambda handler locally:
  - `npm run local:get`
  - `npm run local:set`

## Team Processes

- Branch naming: `feature/<scope>`, `fix/<scope>`, `chore/<scope>`
- Commits: small, focused, and descriptive
- Pull requests require:
  - Clear summary and scope
  - Test coverage notes
  - Linked issue or requirement
- Automatic tooling:
  - ESLint for TypeScript (`npm run lint`)
  - Type checks (`npm run typecheck`)
- Reviews must verify:
  - Tenant scoping
  - Schema validation
  - Event emission on writes
  - Tests for edge and error cases

## Quality Gates

- All tests must pass
- Output schemas must validate
- No cross-tenant access is allowed
- Any missing required deliverable blocks release
