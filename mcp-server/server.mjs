const API_BASE_URL = "https://www.bargo.ai/free-apis/congress/v1";
const SERVER_VERSION = "1.0.0";
const DEFAULT_PROTOCOL_VERSION = "2024-11-05";
const SUPPORTED_PROTOCOL_VERSIONS = new Set([
  "2024-11-05",
  "2025-03-26",
  "2025-06-18",
]);

const DATA_LIMITATION =
  "The dataset covers recent activity (currently the last three months). STOCK Act disclosures may be filed roughly 45 days after a transaction, so results are not real-time and are not investment advice.";

export const TOOLS = [
  {
    name: "get_congress_trades",
    title: "Search congressional stock trade disclosures",
    description:
      "Search normalized U.S. House and Senate STOCK Act securities transaction disclosures. Use this tool to find recent trades by ticker, partial member name, chamber, transaction type, or inclusive transaction-date range. Results include the member, security, disclosed value range, transaction and disclosure dates, and source filing portal. " +
      DATA_LIMITATION,
    inputSchema: {
      type: "object",
      properties: {
        ticker: {
          type: "string",
          minLength: 1,
          maxLength: 16,
          description: "Exact stock ticker symbol, matched case-insensitively (for example, NVDA).",
        },
        member: {
          type: "string",
          minLength: 2,
          maxLength: 80,
          description: "Case-insensitive partial member-name match (for example, Pelosi).",
        },
        chamber: {
          type: "string",
          enum: ["house", "senate"],
          description: "Limit results to the U.S. House or Senate.",
        },
        transaction_type: {
          type: "string",
          enum: ["purchase", "sale", "exchange"],
          description: "Limit results to the normalized transaction classification.",
        },
        from_date: {
          type: "string",
          format: "date",
          description: "Earliest transaction date to include, formatted YYYY-MM-DD.",
        },
        to_date: {
          type: "string",
          format: "date",
          description: "Latest transaction date to include, formatted YYYY-MM-DD.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 250,
          default: 25,
          description: "Maximum disclosures to return on this page. Keyless access may enforce a lower maximum.",
        },
        page: {
          type: "integer",
          minimum: 0,
          default: 0,
          description: "Zero-based result page. Prefer narrow filters before requesting later pages.",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      title: "Search congressional stock trade disclosures",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  {
    name: "get_congress_member",
    title: "Get a Congress member's disclosed trades",
    description:
      "Get one member of Congress by stable member slug, including chamber and state, aggregate activity statistics, and recent securities transaction disclosures. Use a member_slug returned by get_congress_trades. Reported amounts are ranges rather than exact trade values. " +
      DATA_LIMITATION,
    inputSchema: {
      type: "object",
      properties: {
        member_slug: {
          type: "string",
          minLength: 2,
          maxLength: 80,
          description: "Stable lowercase member slug returned by the trades API (for example, nancy-pelosi).",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 250,
          default: 25,
          description: "Maximum recent disclosures to include. Keyless access may enforce a lower maximum.",
        },
      },
      required: ["member_slug"],
      additionalProperties: false,
    },
    annotations: {
      title: "Get a Congress member's disclosed trades",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
  {
    name: "get_congress_stats",
    title: "Get congressional disclosure dataset statistics",
    description:
      "Inspect the Bargo Congress Trades dataset's aggregate totals and freshness. Returns counts of trades, members, tickers, purchases, and sales; the latest transaction and disclosure dates; and the most-traded tickers over the last 90 days. Use this before analysis when dataset recency matters. " +
      DATA_LIMITATION,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: {
      title: "Get congressional disclosure dataset statistics",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
];

class RpcError extends Error {
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.data = data;
  }
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertObject(value, label) {
  if (!isObject(value)) {
    throw new RpcError(-32602, `${label} must be an object`);
  }
}

function validateKnownArguments(args, allowed) {
  for (const name of Object.keys(args)) {
    if (!allowed.has(name)) {
      throw new RpcError(-32602, `Unknown argument: ${name}`);
    }
  }
}

function optionalString(args, name, { min = 1, max = 80, values } = {}) {
  const value = args[name];
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.length < min || value.length > max) {
    throw new RpcError(-32602, `${name} must be a string between ${min} and ${max} characters`);
  }
  if (values && !values.includes(value)) {
    throw new RpcError(-32602, `${name} must be one of: ${values.join(", ")}`);
  }
  return value;
}

function optionalInteger(args, name, { min, max, fallback }) {
  const value = args[name] ?? fallback;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RpcError(-32602, `${name} must be an integer between ${min} and ${max}`);
  }
  return value;
}

function optionalDate(args, name) {
  const value = optionalString(args, name, { min: 10, max: 10 });
  if (value !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RpcError(-32602, `${name} must use YYYY-MM-DD format`);
  }
  return value;
}

function createUrl(path, query = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) url.searchParams.set(name, String(value));
  }
  return url;
}

async function requestApi(path, query, fetchImpl) {
  const headers = {
    Accept: "application/json",
    "User-Agent": `bargo-congress-mcp/${SERVER_VERSION}`,
  };
  if (process.env.BARGO_API_KEY) headers["X-Api-Key"] = process.env.BARGO_API_KEY;

  let response;
  try {
    response = await fetchImpl(createUrl(path, query), {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    throw new Error(`Bargo API request failed: ${error.message}`);
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || `HTTP ${response.status}` };
  }

  if (!response.ok) {
    const detail = typeof data.error === "string" ? data.error : `HTTP ${response.status}`;
    throw new Error(`Bargo API returned ${response.status}: ${detail}`);
  }
  return data;
}

async function callTool(name, args, fetchImpl) {
  assertObject(args, "Tool arguments");

  if (name === "get_congress_trades") {
    validateKnownArguments(
      args,
      new Set(["ticker", "member", "chamber", "transaction_type", "from_date", "to_date", "limit", "page"]),
    );
    const data = await requestApi(
      "/trades",
      {
        ticker: optionalString(args, "ticker", { max: 16 }),
        member: optionalString(args, "member", { min: 2, max: 80 }),
        chamber: optionalString(args, "chamber", { values: ["house", "senate"] }),
        type: optionalString(args, "transaction_type", { values: ["purchase", "sale", "exchange"] }),
        from: optionalDate(args, "from_date"),
        to: optionalDate(args, "to_date"),
        limit: optionalInteger(args, "limit", { min: 1, max: 250, fallback: 25 }),
        page: optionalInteger(args, "page", { min: 0, max: 10_000, fallback: 0 }),
      },
      fetchImpl,
    );
    return data;
  }

  if (name === "get_congress_member") {
    validateKnownArguments(args, new Set(["member_slug", "limit"]));
    const memberSlug = optionalString(args, "member_slug", { min: 2, max: 80 });
    if (!memberSlug) throw new RpcError(-32602, "member_slug is required");
    return requestApi(
      `/members/${encodeURIComponent(memberSlug)}`,
      { limit: optionalInteger(args, "limit", { min: 1, max: 250, fallback: 25 }) },
      fetchImpl,
    );
  }

  if (name === "get_congress_stats") {
    validateKnownArguments(args, new Set());
    return requestApi("/stats", {}, fetchImpl);
  }

  throw new RpcError(-32602, `Unknown tool: ${name}`);
}

function toolResult(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function toolError(error) {
  return {
    content: [{ type: "text", text: error.message }],
    isError: true,
  };
}

export async function handleRequest(request, { fetchImpl = globalThis.fetch } = {}) {
  assertObject(request, "Request");
  if (request.jsonrpc !== "2.0") throw new RpcError(-32600, "jsonrpc must be 2.0");

  switch (request.method) {
    case "initialize": {
      assertObject(request.params ?? {}, "initialize params");
      const requested = request.params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.has(requested)
        ? requested
        : DEFAULT_PROTOCOL_VERSION;
      return {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "bargo-congress", version: SERVER_VERSION },
        instructions:
          "Use these read-only tools to research recent normalized U.S. congressional securities transaction disclosures. Cite the filing portal when practical and treat disclosed amounts as ranges. Disclosures can lag transactions by roughly 45 days; the data is informational and not investment advice.",
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      assertObject(request.params, "tools/call params");
      if (typeof request.params.name !== "string") {
        throw new RpcError(-32602, "tools/call params.name must be a string");
      }
      try {
        const data = await callTool(request.params.name, request.params.arguments ?? {}, fetchImpl);
        return toolResult(data);
      } catch (error) {
        if (error instanceof RpcError) throw error;
        return toolError(error);
      }
    }
    case "notifications/initialized":
    case "notifications/cancelled":
      return undefined;
    default:
      throw new RpcError(-32601, `Method not found: ${request.method}`);
  }
}

export function errorResponse(id, error) {
  const rpcError = error instanceof RpcError ? error : new RpcError(-32603, error.message || "Internal error");
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: {
      code: rpcError.code,
      message: rpcError.message,
      ...(rpcError.data === undefined ? {} : { data: rpcError.data }),
    },
  };
}
