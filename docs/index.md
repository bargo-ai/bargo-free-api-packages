# Bargo Congress API clients

Bargo provides lightweight, first-party Python and JavaScript/TypeScript
clients for the [Bargo Congress Trades API](https://www.bargo.ai/free-apis/congress).
The API exposes normalized U.S. House and Senate STOCK Act disclosures through
REST and a focused remote MCP server.

## Install a client

### Python

```bash
pip install bargo-congress
```

### JavaScript and TypeScript

```bash
npm install @bargo-ai/congress
```

The clients work without a key at the anonymous limit. A free API key raises
the quota; create one from the [Bargo API dashboard](https://www.bargo.ai/free-apis/dash).

## What the API covers

- Recent House and Senate securities transactions
- Filters for ticker, member, chamber, transaction type, and date
- Member histories and aggregate trading statistics
- A Streamable HTTP MCP endpoint with three narrowly scoped tools

See the [canonical API documentation](https://www.bargo.ai/free-apis/congress)
for live limits, endpoint schemas, attribution requirements, and terms.
