import assert from "node:assert/strict";
import test from "node:test";
import { handleRequest, TOOLS } from "../server.mjs";

function request(method, params = {}) {
  return { jsonrpc: "2.0", id: 1, method, params };
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("initialize advertises tool support", async () => {
  const result = await handleRequest(
    request("initialize", { protocolVersion: "2025-06-18", clientInfo: { name: "test", version: "1" } }),
  );

  assert.equal(result.protocolVersion, "2025-06-18");
  assert.equal(result.serverInfo.name, "bargo-congress");
  assert.deepEqual(result.capabilities, { tools: { listChanged: false } });
});

test("tools/list returns three documented read-only tools", async () => {
  const result = await handleRequest(request("tools/list"));
  assert.equal(result.tools.length, 3);
  assert.deepEqual(
    result.tools.map((tool) => tool.name),
    ["get_congress_trades", "get_congress_member", "get_congress_stats"],
  );
  for (const tool of TOOLS) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.ok(tool.description.length > 200);
  }
});

test("get_congress_trades maps MCP arguments to REST query parameters", async () => {
  let requestedUrl;
  const result = await handleRequest(
    request("tools/call", {
      name: "get_congress_trades",
      arguments: {
        ticker: "NVDA",
        chamber: "house",
        transaction_type: "purchase",
        from_date: "2026-01-01",
        limit: 10,
        page: 2,
      },
    }),
    {
      fetchImpl: async (url) => {
        requestedUrl = url;
        return jsonResponse({ trades: [], page: 2, limit: 10, count: 0 });
      },
    },
  );

  assert.equal(requestedUrl.pathname, "/free-apis/congress/v1/trades");
  assert.equal(requestedUrl.searchParams.get("ticker"), "NVDA");
  assert.equal(requestedUrl.searchParams.get("chamber"), "house");
  assert.equal(requestedUrl.searchParams.get("type"), "purchase");
  assert.equal(requestedUrl.searchParams.get("from"), "2026-01-01");
  assert.equal(requestedUrl.searchParams.get("limit"), "10");
  assert.equal(requestedUrl.searchParams.get("page"), "2");
  assert.deepEqual(result.structuredContent.trades, []);
});

test("get_congress_member encodes the member slug", async () => {
  let requestedUrl;
  await handleRequest(
    request("tools/call", {
      name: "get_congress_member",
      arguments: { member_slug: "jane/doe", limit: 5 },
    }),
    {
      fetchImpl: async (url) => {
        requestedUrl = url;
        return jsonResponse({ member: "Jane Doe", trades: [] });
      },
    },
  );
  assert.equal(requestedUrl.pathname, "/free-apis/congress/v1/members/jane%2Fdoe");
  assert.equal(requestedUrl.searchParams.get("limit"), "5");
});

test("API failures become MCP tool errors", async () => {
  const result = await handleRequest(request("tools/call", { name: "get_congress_stats", arguments: {} }), {
    fetchImpl: async () => jsonResponse({ error: "daily request limit reached" }, 429),
  });

  assert.equal(result.isError, true);
  assert.match(result.content[0].text, /429/);
});

test("invalid tool arguments are rejected before an API request", async () => {
  await assert.rejects(
    handleRequest(
      request("tools/call", {
        name: "get_congress_trades",
        arguments: { chamber: "both" },
      }),
      { fetchImpl: async () => assert.fail("fetch should not be called") },
    ),
    /chamber must be one of/,
  );
});
