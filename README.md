# Project Template

This repository is a base template for future developments. It is intended to be
adapted per project while keeping a consistent structure, documentation style,
and operational expectations.

## Quick Start

1) Review `AGENTS.md` for mandatory operating rules.
2) Define the scope, domain, and boundaries for the service or app.
3) Implement features with tests, schemas, and events as required.

## Repository Layout

- `apps/`  Client applications (web, mobile, terminal, etc.)
- `servs/` Dockerized services, commonly run on AWS Fargate
- `funcs/` Serverless or short-lived jobs (e.g., AWS Lambda)
- `libs/`  Shared domain, utilities, SDKs
- `pkgs/`  Publishable libraries for use outside the monorepo
- `infra/` Containers, orchestration, IaC
- `data/`  Seeds, fixtures, migrations
- `ai/`    ML pipelines and training

## Conventions

- Keep modules small and single-purpose.
- Use explicit tenant scoping in all layers.
- Validate all input and output with schemas.
- Emit domain events on every write.
- Prefer clean architecture layering.

## Development Workflow

- Add new features with tests and schema validation.
- Document changes in this README when needed.
- Keep services buildable, testable, and deployable independently.

## Testing

Describe how to run tests for each workspace here.
Example:

```sh
cd servs/example-service
npm test
```

## Environment

Describe required environment variables and defaults here.

## Deployment

Describe container build and run steps here.

## License

Add license details or a reference to the license file here.
