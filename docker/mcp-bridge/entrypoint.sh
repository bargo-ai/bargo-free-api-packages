#!/bin/sh
set -eu

if [ -z "${BARGO_API_KEY:-}" ]; then
  echo "BARGO_API_KEY is required. Get a free key at https://www.bargo.ai/free-apis/dash" >&2
  exit 64
fi

exec mcp-remote \
  "${BARGO_MCP_URL}" \
  --transport http-only \
  --header 'X-Api-Key:${BARGO_API_KEY}' \
  --silent
