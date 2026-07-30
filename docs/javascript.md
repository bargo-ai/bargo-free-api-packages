# JavaScript and TypeScript client

Install the official package from npm:

```bash
npm install @bargo-ai/congress
```

```javascript
import { BargoCongressClient } from "@bargo-ai/congress";

const client = new BargoCongressClient({ apiKey: process.env.BARGO_API_KEY });
const result = await client.listTrades({ ticker: "NVDA", limit: 10 });

for (const trade of result.trades) {
  console.log(trade.member, trade.type, trade.ticker);
}
```

The same ESM package is available from
[JSR](https://jsr.io/@bargo-ai/congress) and
[npm](https://www.npmjs.com/package/@bargo-ai/congress). See the
[canonical API documentation](https://www.bargo.ai/free-apis/congress) for
live schemas and limits.
