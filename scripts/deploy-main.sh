#!/usr/bin/env bash
set -eu

cd "${WORK_DIRECTORY:?WORK_DIRECTORY is required}"
: "${GHCR_USERNAME:?GHCR_USERNAME is required}"
: "${GHCR_PAT:?GHCR_PAT is required}"

compose() {
  sudo -n docker compose --env-file .env -f compose.prod.yml "$@"
}

printf '%s' "${GHCR_PAT:?GHCR_PAT is required}" \
  | sudo -n docker login ghcr.io --username "${GHCR_USERNAME:?GHCR_USERNAME is required}" --password-stdin

compose pull dc-exhibition-fe
compose up -d --no-build --pull never dc-exhibition-fe
