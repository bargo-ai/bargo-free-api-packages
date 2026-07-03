import assert from "node:assert/strict";
import test from "node:test";
import { BargoCongressClient, BargoCongressError, createClient } from "../index.js";

function jsonResponse(body, init = {}) {
  return new Response(JSON.stringify(body), {
    status: init.status || 200,
    headers: { "content-type": "application/json" },
  });
}

test("createClient returns a BargoCongressClient", () => {
  assert.ok(createClient({ fetch: async () => jsonResponse({ ok: true }) }) instanceof BargoCongressClient);
});

test("tickerTrades builds ticker endpoint, query params, and auth header", async () => {
  const calls = [];
  const client = new BargoCongressClient({
    apiKey: "test-key",
    fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      return jsonResponse({ trades: [], page: 0, limit: 2, count: 0 });
    },
  });

  await client.tickerTrades("nvda", { limit: 2, page: 1, from: "2026-01-01", to: "2026-06-30" });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://www.bargo.ai/free-apis/congress/v1/trades/NVDA?limit=2&page=1&from=2026-01-01&to=2026-06-30");
  assert.equal(calls[0].init.headers.Authorization, "Bearer test-key");
  assert.equal(calls[0].init.headers.Accept, "application/json");
});

test("trades without ticker builds global trades endpoint", async () => {
  let requested = "";
  const client = new BargoCongressClient({
    fetch: async (url) => {
      requested = String(url);
      return jsonResponse({ trades: [], page: 0, limit: 10, count: 0 });
    },
  });

  await client.trades({ member: "sheldon-whitehouse", chamber: "senate", limit: 10 });

  assert.equal(requested, "https://www.bargo.ai/free-apis/congress/v1/trades?limit=10&member=sheldon-whitehouse&chamber=senate");
});

test("members and member endpoints are available", async () => {
  const requested = [];
  const client = new BargoCongressClient({
    fetch: async (url) => {
      requested.push(String(url));
      return jsonResponse({ ok: true });
    },
  });

  await client.members({ limit: 5 });
  await client.member("sheldon-whitehouse", { limit: 3 });

  assert.deepEqual(requested, [
    "https://www.bargo.ai/free-apis/congress/v1/members?limit=5",
    "https://www.bargo.ai/free-apis/congress/v1/members/sheldon-whitehouse?limit=3",
  ]);
});

test("API errors throw BargoCongressError with status and body", async () => {
  const client = new BargoCongressClient({
    fetch: async () => jsonResponse({ error: "Invalid request" }, { status: 400 }),
  });

  await assert.rejects(
    () => client.stats(),
    (err) => {
      assert.ok(err instanceof BargoCongressError);
      assert.equal(err.status, 400);
      assert.deepEqual(err.body, { error: "Invalid request" });
      assert.equal(err.message, "Invalid request");
      return true;
    },
  );
});

test("required ticker and slug validation", async () => {
  const client = new BargoCongressClient({ fetch: async () => jsonResponse({ ok: true }) });
  assert.throws(() => client.tickerTrades(""), /ticker is required/);
  assert.throws(() => client.member(""), /slug is required/);
});

