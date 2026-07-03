import { BargoCongressClient } from "../index.js";

const client = new BargoCongressClient({
  apiKey: process.env.BARGO_API_KEY,
});

const data = await client.tickerTrades("NVDA", { limit: 2 });
console.log(JSON.stringify(data, null, 2));

