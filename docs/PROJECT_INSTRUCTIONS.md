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

## Sequence Diagrams

### AWS Lambda + DynamoDB (GET/POST)

```mermaid
sequenceDiagram
  participant Client
  participant APIGW as API Gateway
  participant Lambda
  participant Service as HelloWorldService
  participant Repo as DynamoHelloRepository
  participant DDB as DynamoDB
  participant Bus as ConsoleEventBus

  Client->>APIGW: GET /hello?key=...
  APIGW->>Lambda: Invoke handler
  Lambda->>Service: getHello(tenantId, key)
  Service->>Repo: getByKey(tenantId, key)
  Repo->>DDB: GetItem(tenantId, key)
  DDB-->>Repo: Item
  Repo-->>Service: HelloValue
  Service-->>Lambda: Response DTO
  Lambda-->>APIGW: 200 OK
  APIGW-->>Client: Response

  Client->>APIGW: POST /hello {key, value}
  APIGW->>Lambda: Invoke handler
  Lambda->>Service: setHello(tenantId, key, value)
  Service->>Repo: setValue(tenantId, key, value)
  Repo->>DDB: PutItem(tenantId, key, value)
  DDB-->>Repo: OK
  Service->>Bus: publish(HelloValueSetEvent)
  Bus-->>Service: OK
  Service-->>Lambda: Response DTO
  Lambda-->>APIGW: 200 OK
  APIGW-->>Client: Response
```

Explanation:

- API Gateway triggers Lambda which validates input/output schemas and enforces tenant scoping.
- Writes emit a domain event after persistence.

### Cloudflare Workers + Durable Objects (GET/POST)

```mermaid
sequenceDiagram
  participant Client
  participant Worker
  participant DO as Durable Object
  participant Service as HelloWorldService
  participant Repo as DurableObjectHelloRepository
  participant Storage as DO Storage
  participant Bus as ConsoleEventBus

  Client->>Worker: GET /hello?key=...
  Worker->>DO: fetch(request)
  DO->>Service: getHello(tenantId, key)
  Service->>Repo: getByKey(tenantId, key)
  Repo->>Storage: get(tenantId::key)
  Storage-->>Repo: value
  Repo-->>Service: HelloValue
  Service-->>DO: Response DTO
  DO-->>Worker: 200 OK
  Worker-->>Client: Response

  Client->>Worker: POST /hello {key, value}
  Worker->>DO: fetch(request)
  DO->>Service: setHello(tenantId, key, value)
  Service->>Repo: setValue(tenantId, key, value)
  Repo->>Storage: put(tenantId::key, value)
  Storage-->>Repo: OK
  Service->>Bus: publish(HelloValueSetEvent)
  Bus-->>Service: OK
  Service-->>DO: Response DTO
  DO-->>Worker: 200 OK
  Worker-->>Client: Response
```

Explanation:

- The Worker routes requests to a Durable Object instance for storage.
- Domain events are emitted after writes, keeping flow consistent with Lambda.

## CI/CD Expectations

- GitHub Actions is the default CI/CD pipeline.
- CI runs tests on every push and pull request.
- CI runs linting, type checks, tests, and workspace builds before deployment.
- Deployable workspaces must live under `funcs/` and define `.deploy.json`.
- Deployment workflows infer deploy settings from `.deploy.json`, project files,
  CI environment variables, and branch naming.
- Deployment workflows trigger on push to `main` and `develop` when exactly one
  deployable function changes.
- Manual runs (`workflow_dispatch`) are also supported with a `project` input.
- Branch to environment mapping:
  - `main` → `production`
  - `develop` → `staging`
  - any other branch → `preview`
- Required secrets:
  - AWS: `AWS_ROLE_TO_ASSUME`
  - Cloudflare: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`

## Local Development (Docker)

- Use Docker Compose to run DynamoDB Local and a Node dev container.
- Initialize and seed the local table via scripts:
  - `npm run local:setup`
  - `npm run local:seed`
- Invoke the Lambda handler locally:
  - `npm run local:get`
  - `npm run local:set`

## Deployment From Scratch

### AWS Lambda via CDK

Prerequisites:

- AWS account bootstrapped for CDK and a role that GitHub Actions can assume
- GitHub Secret:
  - `AWS_ROLE_TO_ASSUME`

Steps:

1. Add `.deploy.json` to the deployable function under `funcs/`.
2. Ensure the function exposes an AWS entrypoint by convention (`src/handler.ts`)
   or declares `handler` explicitly.
3. Push to `main` or `develop` with changes in exactly one deployable function.
4. Alternatively, run `Deploy AWS` manually with the `project` input.

Outputs:

- CDK outputs the Lambda function name and function URL.

### Cloudflare Workers + Durable Objects

Prerequisites:

- Cloudflare account with Workers and Durable Objects enabled
- GitHub Secrets:
  - `CLOUDFLARE_API_TOKEN`
  - `CLOUDFLARE_ACCOUNT_ID`

Steps:

1. Ensure `wrangler.toml` is configured (name, bindings).
2. Add `.deploy.json` to the deployable function under `funcs/`.
3. Push to `main` or `develop` with changes in exactly one deployable function.
4. Alternatively, run `Deploy Cloudflare` manually with the `project` input.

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
