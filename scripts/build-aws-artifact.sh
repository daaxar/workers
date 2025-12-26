#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(pwd)"
OUTPUT_DIR="$ROOT_DIR/dist/aws-hello-world"
ZIP_PATH="$ROOT_DIR/dist/aws-hello-world.zip"

mkdir -p "$OUTPUT_DIR"

./node_modules/.bin/esbuild \
  "$ROOT_DIR/funcs/aws-hello-world/src/handler.ts" \
  --bundle \
  --platform=node \
  --target=node20 \
  --format=cjs \
  --outfile="$OUTPUT_DIR/handler.js"

(cd "$OUTPUT_DIR" && zip -r "$ZIP_PATH" .)

echo "Created Lambda artifact at $ZIP_PATH"
