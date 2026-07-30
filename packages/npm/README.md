# @bargo-ai/congress

Official JavaScript client for the Bargo Congress Trades API.

API docs: https://www.bargo.ai/free-apis/congress

## Install

```bash
npm install @bargo-ai/congress
```

## Usage

```js
import { BargoCongressClient } from "@bargo-ai/congress";

const client = new BargoCongressClient({
  apiKey: process.env.BARGO_API_KEY, // optional
});

const nvda = await client.tickerTrades("NVDA", { limit: 2 });
console.log(nvda.trades);
```

Keyless usage also works:

```js
import { createClient } from "@bargo-ai/congress";

const client = createClient();
const stats = await client.stats();
console.log(stats);
```

## Methods

- `client.health()`
- `client.stats()`
- `client.members({ limit })`
- `client.member(slug, { limit })`
- `client.trades({ ticker, member, chamber, type, from, to, limit, page })`
- `client.tickerTrades(ticker, { from, to, limit, page })`

Aliases are also available: `getTrades`, `getTickerTrades`, `getMembers`, `getMember`, `getStats`, and `getHealth`.

## Limits

- Keyless: 30 requests/day and 100 rows/day per IP
- Free API key: 100 requests/day and 1,000 rows/day
- Page size: up to 100 rows keyless, up to 250 rows with a key

Quotas are reported per response in the `X-RateLimit-*` headers. Treat those as
authoritative.

## Attribution

If you display Bargo Congress API data publicly, include visible attribution linking to Bargo.

