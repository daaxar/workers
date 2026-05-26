# Hello World Template (Multi-Provider)

This repository provides a TypeScript "Hola mundo" implementation with a shared
domain/application layer and a single function package with two bootstraps:

- Cloudflare Workers + Durable Objects
- AWS Lambda + DynamoDB

## Quick Start

1) Review `AGENTS.md` for mandatory operating rules.
2) Read `docs/PROJECT_INSTRUCTIONS.md` for architecture and process details.
3) Install dependencies and run tests.

## Repository Layout

- `apps/`  Client applications (web, mobile, terminal, etc.)
- `servs/` Dockerized services, commonly run on AWS Fargate
- `funcs/` Serverless or short-lived jobs (e.g., AWS Lambda)
- `libs/`  Shared domain, utilities, SDKs
- `pkgs/`  Publishable libraries for use outside the monorepo
- `infra/` Containers, orchestration, IaC
- `data/`  Seeds, fixtures, migrations
- `ai/`    ML pipelines and training

## Conventions (Required)

- Keep modules small and single-purpose.
- Use explicit tenant scoping in all layers.
- Validate all input and output with schemas.
- Emit domain events on every write.
- Prefer clean architecture layering.
- Follow SOLID principles for all classes and services.

## Domain Structure (HelloWorld)

The HelloWorld bounded context follows a strict layered structure:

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

Bootstraps live in `funcs/hello-world/src/HelloWorld/Infrastructure/Bootstrap`:
- `LambdaBootstrap.ts` initializes DynamoDB + event bus and returns a handler.
- `CloudflareBootstrap.ts` initializes Durable Object storage + event bus.

## Development Workflow

- Add new features with tests and schema validation.
- Document changes in `docs/PROJECT_INSTRUCTIONS.md` when the contract evolves.
- Keep services buildable, testable, and deployable independently.

## Install

```sh
npm install
```

## Testing

```sh
npm test
```

## Linting

```sh
npm run lint
```

## Local Development (Docker)

```sh
docker compose up -d
docker compose run --rm dev npm install
docker compose run --rm dev npm run local:setup
docker compose run --rm dev npm run local:seed
```

Local DynamoDB runs on `localhost:8000`. Use `x-tenant-id` when invoking endpoints.

To invoke the AWS handler locally (no HTTP server required):

```sh
npm run local:get
npm run local:set
```

## AWS Lambda via CDK

- Deploy contract: `funcs/*/.deploy.json`
- AWS deploy uses CDK with convention-based defaults
- Build artifact:

```sh
npm install
./scripts/build-aws-artifact.sh hello-world
```

Deploy automatically from `main` or `develop` when exactly one deployable
workspace changes, or run `Deploy AWS` manually with a `project` input.

## Cloudflare Workers + Durable Objects

- Config: `funcs/hello-world/wrangler.toml`
- Deploy:

```sh
cd funcs/hello-world
npx wrangler deploy
```

## CI/CD

- CI: `.github/workflows/ci.yml`
- CD: `.github/workflows/deploy-aws.yml`, `.github/workflows/deploy-cloudflare.yml`
- Deployable workspaces live in `funcs/*` and must define `.deploy.json`
- Branch to environment mapping:
  - `main` → `production`
  - `develop` → `staging`
  - any other branch → `preview`
- Deployment triggers: push to `main` or `develop` when exactly one deployable
  function changes (manual runs also supported)

### `.deploy.json`

Minimal contract:

```json
{
  "name": "hello-world"
}
```

Optional fields:

- `handler`
- `runtime`
- `memory`
- `timeout`
- `architecture`
- `publish`
- `providers`

## Environment Variables

- `HELLO_TABLE_NAME`: DynamoDB table name
- `DYNAMO_ENDPOINT`: DynamoDB endpoint override (local)
- `TENANT_ID`: Seed tenant id for local scripts
- `HELLO_KEY`: Seed key for local scripts
- `HELLO_VALUE`: Seed value for local scripts

## API Contract

All requests require `x-tenant-id`.

- `GET /hello?key=<key>`
- `POST /hello` with JSON body `{ "key": "...", "value": "..." }`

## Team Process

See `docs/PROJECT_INSTRUCTIONS.md` for branching, reviews, and quality gates.

## License

Add license details or a reference to the license file here.
