# Bargo Congress MCP server

This directory contains Bargo's dependency-free local MCP server for recent,
normalized U.S. House and Senate STOCK Act transaction disclosures. It speaks
MCP over stdio and calls the public Bargo Congress Trades REST API.

## Run locally

Node.js 20 or newer is required. No package installation or build step is
needed.

```bash
node mcp-server/index.mjs
```

Keyless API access works automatically. Set `BARGO_API_KEY` to use a free API
key and its higher quota:

```json
{
  "mcpServers": {
    "bargo-congress": {
      "command": "node",
      "args": ["/absolute/path/to/bargo-free-api-packages/mcp-server/index.mjs"],
      "env": {
        "BARGO_API_KEY": "YOUR_FREE_API_KEY"
      }
    }
  }
}
```

The server exposes three read-only tools:

- `get_congress_trades` searches disclosures using ticker, member, chamber,
  transaction type, transaction-date range, and pagination filters.
- `get_congress_member` returns a member profile, aggregates, and disclosures
  using the stable member slug returned by the trades API.
- `get_congress_stats` reports dataset totals, freshness dates, and the most
  traded tickers over the last 90 days.

Run the tests with:

```bash
npm test --prefix mcp-server
```

The dataset covers recent activity and filings may lag transactions by roughly
45 days. It is an independent, unofficial view of STOCK Act disclosures, not a
real-time trading feed or investment advice.
