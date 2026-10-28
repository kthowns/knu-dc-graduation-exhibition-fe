#!/usr/bin/env bash
set -eu

cd "${WORK_DIRECTORY:?WORK_DIRECTORY is required}"
: "${GHCR_USERNAME:?GHCR_USERNAME is required}"
: "${GHCR_PAT:?GHCR_PAT is required}"

printf '%s' "$GHCR_PAT" | docker login ghcr.io --username "$GHCR_USERNAME" --password-stdin

docker compose --env-file .env -f compose.prod.yml pull frontend
docker compose --env-file .env -f compose.prod.yml up -d --no-build --pull never frontend
