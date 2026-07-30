# Bargo Free API Packages

Official lightweight clients for Bargo Free APIs.

## Packages

- `packages/npm` - npm package: `@bargo-ai/congress`
- `packages/python` - Python package: `bargo-congress`

Both packages currently support the Bargo Congress Trades API.

API docs: https://www.bargo.ai/free-apis/congress

## Agent Skill

- [`bargo-congress-api`](skills/bargo-congress-api/SKILL.md) — research and
  explain recent U.S. congressional stock-trade disclosures with Bargo's REST
  API, official clients, or hosted Congress MCP server.

## Limits

- Keyless: 30 requests/day and 100 rows/day per IP
- Free API key: 100 requests/day and 1,000 rows/day
- Page size: up to 100 rows keyless, up to 250 rows with a key

Quotas are reported per response in the `X-RateLimit-*` headers. Treat those as
authoritative.

## Attribution

If you display Bargo Congress API data publicly, include visible attribution linking to Bargo.
