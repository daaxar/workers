#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
PROJECT="${1:-${DEPLOY_PROJECT:-}}"

if [[ -z "$PROJECT" ]]; then
  echo "Usage: $0 <project-key>" >&2
  exit 1
fi

node \
  -r ts-node/register/transpile-only \
  -r tsconfig-paths/register \
  "$ROOT_DIR/scripts/deploy/build-aws-artifact.ts" \
  --project "$PROJECT"
